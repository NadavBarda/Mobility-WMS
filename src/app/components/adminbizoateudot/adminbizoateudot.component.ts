
import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { decompress } from 'lz-string';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';


@Component({
  selector: 'app-adminbizoateudot',
  templateUrl: './adminbizoateudot.component.html',
  styleUrls: ['./adminbizoateudot.component.css']
})
export class AdminbizoateudotComponent implements OnInit, OnDestroy {


  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }


  public AllClients = []

  public AllClientsSearch

  public OneTeudaAgent

  public UpdateSystem = false

  public Loading = true

  //TODO Change these to Set()
  public Doc: Map<string, string> = new Map()
  DocArr = []

  public AgentMap = new Map()
  AgentArray = []
  public FilterLoading = false

  public LoadingBack = false

  Math = window.Math

  agents: FormControl

  numOfItemsPerPage = 50
  currentPage = 1

  monthInMS = 1000 * 60 * 60 * 24 * 30

  dateSortArr = [true, false, false, false, false]

  minDate = new Date()

  agentsToGet = []

  destroy$: Subject<void> = new Subject()

  total$:BehaviorSubject<number> = new BehaviorSubject(0)

  agentControl = new FormControl<string[]>([])
  docTypeControl = new FormControl<string[]>([])

  isUndelivered = location.pathname.includes('undelivered')

   form = this._fb.group({
    ClientSearch: ["", Validators.required],
    FromDate: ["", Validators.required],
    ToDate: ["", [Validators.required, Validators.min(this.minDate.getTime())]],
    DocType: this.docTypeControl,
    Agent: this.agentControl,
    Page: this.numOfItemsPerPage
  })

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    this._ss.CompanyNumForDuplicate = null

    // this.form.controls.Agent.setValue([])
    // this.form.controls.DocType.setValue([])

    window.scrollTo(0, 0);

    this._ss.Betipul = 0
    this._ss.TeudotDetailsEach = []
    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }

    if (this._ss.CustomerInformation.Submanagers == '1') {

      if (!this._ss.agentsOfSubmanager.length) {

        this._ss.getAdminAgents().subscribe({
          next: res => {

            if (typeof res == 'string') {
              alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית')
              return
            }

            this.agentsToGet = res.recordset.map(obj => obj.Agent)
            this.agentsToGet.push(this._ss.AgentIdConnected)

            this.getAllTeudot()


          },
          error: (err) => {
            alert("שגיאת שרת")
          },
        })

      } else {
        this.agentsToGet = this._ss.agentsOfSubmanager
        this.getAllTeudot()
      }

    } else {

      this.getAllTeudot()
    }

    this.form.controls['Page'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
      this.numOfItemsPerPage = Number(val)
      this.currentPage = Math.ceil(this.AllClients.length / val) < this.currentPage ? Math.ceil(this.AllClients.length / val) : this.currentPage
    })
    this.form.controls['FromDate'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
      this.form.controls['ToDate'].reset()

      this.minDate = new Date(val)

    })

  }

  //==========================================================================================================================================================>

  async getAllTeudot() {
    if (this.isUndelivered){
      await this.getOnlyUndeliveredTeudot();
      return
    }

    if (this._ss.SaveTeudotDohot === null) {
      this._ss.GetAllTeudotAdmin(this._ss.AdminCompanyChosen, this.agentsToGet).subscribe(
        {next:(res:any) => {

          if (!res.recordset || !res.recordset.length) {
            this.Loading = false
            alert('ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר')
            history.back();
            return
          }

          this.Loading = false

          this.AllClientsSearch = res
          this.AllClientsSearch = this.AllClientsSearch.recordset
          this._ss.SaveTeudotDohot = this.AllClientsSearch



          for (let x = 0; x < this.AllClientsSearch.length; x++) {

            this.AllClientsSearch[x].ClientId = this.AllClientsSearch[x].DocCustCode
            // if (this.Doc instanceof Map)
            this.Doc.set(this.AllClientsSearch[x].DocTypeName, this.AllClientsSearch[x].DocTypeName)


            this.AgentMap.set(this.AllClientsSearch[x].AgentId, this.AllClientsSearch[x].AgentId)

            // this.total$.next(this.total$.value + this.AllClientsSearch[x].DocTotalSum)

          }

          for (const val of this.Doc.values()) {
            this.DocArr.push(val)
          }
          for (const val of this.AgentMap.values()) {
            this.AgentArray.push(val)
          }

          this.AgentArray.sort((a,b)=>a - b)

          this._ss.adminBizoaSearchArrays = {
            DocArr: this.DocArr,
            AgentArray: this.AgentArray
          }

          this.AllClients = this.AllClientsSearch

        },
        error: (err) => {
          this.Loading = false
          alert("ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר")
          history.back();
        }}
      )
    } else {
      this.Loading = false
      this.LoadingBack = true


      this.AllClients = this.AllClientsSearch = this._ss.SaveTeudotDohot


      if (this._ss.adminBizoaSearchArrays?.DocArr.length && this._ss.adminBizoaSearchArrays?.AgentArray.length) {
        this.AgentArray = this._ss.adminBizoaSearchArrays.AgentArray
        this.DocArr = this._ss.adminBizoaSearchArrays.DocArr
      } else {
        for (const client of this.AllClients) {
          this.AgentMap.set(client.AgentId, client.AgentId)
          this.Doc.set(client.DocTypeName, client.DocTypeName)
          // this.total$.next(this.total$.value + client.DocTotalSum)
        }
        for (const val of this.Doc.values()) {
          this.DocArr.push(val)
        }
        for (const val of this.AgentMap.values()) {
          this.AgentArray.push(val)
        }
      }

      this.LoadingBack = false

    }
  }

  async getOnlyUndeliveredTeudot(){
    return await new Promise<void>((resolve)=>{

      if (this._ss.SaveTeudotDohot === null) {
        this._ss.getAllTeudotUndeliveredAdmin(false,this._ss.AdminCompanyChosen, this.agentsToGet).subscribe(
        {next:(res:any) => {

          if (!res.recordset || !res.recordset.length) {
            this.Loading = false
            alert('ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר')
            history.back();
            return
          }

          this.Loading = false

          this.AllClientsSearch = res
          this.AllClientsSearch = this.AllClientsSearch.recordset
          this._ss.SaveTeudotDohot = this.AllClientsSearch



          for (let x = 0; x < this.AllClientsSearch.length; x++) {

            this.AllClientsSearch[x].ClientId = this.AllClientsSearch[x].DocCustCode
            // if (this.Doc instanceof Map)
            this.Doc.set(this.AllClientsSearch[x].DocTypeName, this.AllClientsSearch[x].DocTypeName)


            this.AgentMap.set(this.AllClientsSearch[x].AgentId, this.AllClientsSearch[x].AgentId)

            // this.total$.next(this.total$.value + this.AllClientsSearch[x].DocTotalSum)

          }

          for (const val of this.Doc.values()) {
            this.DocArr.push(val)
          }
          for (const val of this.AgentMap.values()) {
            this.AgentArray.push(val)
          }

          this.AgentArray.sort((a,b)=>a - b)

          this._ss.adminBizoaSearchArrays = {
            DocArr: this.DocArr,
            AgentArray: this.AgentArray
          }

          this.AllClients = this.AllClientsSearch

          resolve();

        },
        error: (err) => {
          this.Loading = false
          alert("ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר")
          history.back();
        }}
      )
    } else {
      this.Loading = false
      this.LoadingBack = true


      this.AllClients = this.AllClientsSearch = this._ss.SaveTeudotDohot


      if (this._ss.adminBizoaSearchArrays?.DocArr.length && this._ss.adminBizoaSearchArrays?.AgentArray.length) {
        this.AgentArray = this._ss.adminBizoaSearchArrays.AgentArray
        this.DocArr = this._ss.adminBizoaSearchArrays.DocArr
      } else {
        for (const client of this.AllClients) {
          this.AgentMap.set(client.AgentId, client.AgentId)
          this.Doc.set(client.DocTypeName, client.DocTypeName)
          // this.total$.next(this.total$.value + client.DocTotalSum)
        }
        for (const val of this.Doc.values()) {
          this.DocArr.push(val)
        }
        for (const val of this.AgentMap.values()) {
          this.AgentArray.push(val)
        }
      }

      this.LoadingBack = false
      resolve();


    }
  })
  }

  dateInvalid = false

  handleDateChange(val) {
    this.dateSortArr = this.dateSortArr.map(() => false)

    console.log(val)
    if (val == 'from') {
      this.dateInvalid = this.form.controls['FromDate'].invalid || this.form.controls['ToDate'].invalid
      console.log({ dateInvalid: this.dateInvalid, from: this.form.controls['FromDate'].invalid, to: this.form.controls['ToDate'].invalid })

    } else {

      if (!this.form.controls['FromDate'].value || new Date(this.form.controls['FromDate'].value).getTime() > new Date(this.form.controls['ToDate'].value).getTime()) {

        const msg = !this.form.controls['FromDate'].value ? "ערך 'מתאריך' אינו תקין" : "ערך 'עד תאריך' אינו יכול להיות קטן מערך 'מתאריך'"
        alert(msg)
        this.dateInvalid = true
        this.form.controls['ToDate'].reset()
      } else {
        this.dateInvalid = false
      }
    }
  }

  changeDateSort(val) {

    this.dateSortArr = this.dateSortArr.map((bool, i) => val == i)
    this.dateInvalid = false

    this.form.controls['FromDate'].reset()
    this.form.controls['ToDate'].reset()

  }

  changePage(val: string) {
    //TODO can revert Number(numofitems)||50 to just numofitems
    if ((this.currentPage > Math.floor(this.AllClients.length / (+this.numOfItemsPerPage || 50)) && val == '+') || (this.currentPage < 2 && val == '-')) {
      return
    } else {
      this.currentPage = val == '+' ? this.currentPage + 1 : this.currentPage - 1

    }
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }


  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  toogleInput = false;
  toogleInputDate = false;
  showFilterPopup = false;
  searchActive = false;
  headerAbsolute = false;
  showLogoutPopup = false;

  showHideFilterPopup(value): void {
    this.showFilterPopup = value;
  }

  searchFocus(value): void {
    this.searchActive = value;
  }

  handleAdvancedSearch() {

    this.AllClients = []
    this.FilterLoading = true
    this.currentPage = 1

    const agentArr = this.form.controls['Agent'].value
    const docArr = this.form.controls['DocType'].value
    const dateFilter = this.dateSortArr.findIndex(d => d)

    console.log({ agentArr, docArr, dateFilter })

    let searcher

    // this.total$.next(0)

    const startOfMonth = new Date()
    startOfMonth.setDate(0)
    const pastMonth = new Date()
    pastMonth.setDate(1)
    pastMonth.setMonth(new Date().getMonth() - 1 > -1 ? new Date().getMonth() - 1 : 11)

    const today = new Date()

    switch (dateFilter) {
      case 0:
        searcher = this.AllClientsSearch
        break;
      case 1:
        searcher = this.AllClientsSearch.slice(0, 20)
        break;
      case 2:
        searcher = this.AllClientsSearch.filter(client => new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() >= startOfMonth.getTime())
        break;
      case 3:
        searcher = this.AllClientsSearch.filter(client => new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() >= pastMonth.getTime() && new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() < startOfMonth.getTime())
        break;
      case 4:
        searcher = this.AllClientsSearch.filter(client => new Date(client.dtorder).getTime() > (today.getTime() - this.monthInMS) && new Date(client.dtorder).getTime() < today.getTime())
        break;

      case -1:
        searcher = this.AllClientsSearch.filter(client => new Date(client.dtorder).getTime() >= new Date(this.form.controls['FromDate'].value).getTime() && new Date(client.dtorder).getTime() <= new Date(this.form.controls['ToDate'].value).getTime())
        break;


      default:
        break;
    }

    if (agentArr.length && docArr.length) {
      for (let i = 0; i < searcher.length; i++) {
        if (agentArr.includes(searcher[i].AgentId) && docArr.includes(searcher[i].DocTypeName)) {
          this.AllClients.push(searcher[i])
          // this.total$.next(this.total$.value + searcher[i].DocTotalSum)
        }

      }
      console.log({ searcher, clients: this.AllClients })
    } else {
      for (let i = 0; i < searcher.length; i++) {
        if (!agentArr.length && !docArr.length) {
          this.AllClients.push(searcher[i])
          // this.total$.next(this.total$.value + searcher.DocTotalSum)
        } else {
          if (agentArr.includes(searcher[i].AgentId) || docArr.includes(searcher[i].DocTypeName)) {
            this.AllClients.push(searcher[i])
          // this.total$.next(this.total$.value + searcher[i].DocTotalSum)

          }

        }
      }
      // this.AllClients = this.AllClientsSearch
    }
    this.FilterLoading = false

    this.showFilterPopup = false
  }


  public HelpAllClients = []
  public AgentFilter = []


  public FromDateVarMonth = 0
  public FromDateVarDay = 0

  public ToDateVarMonth = 0
  public ToDateVarDay = 0

  public PickMonth = 0
  public PickDay = 0


  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public TeudaClicked(DocDocNum, DocDocType, Company, AgentId) {
    this.Loading = true

    this.HelpAllClients = []
    this._ss.GetOneTeudaAgentNew({DocDocNum,DocDocType}, Company, AgentId).subscribe(
      res => {

        this._ss.TeudotDetailsEach = res
        this._ss.TeudotDetailsEach = this._ss.TeudotDetailsEach.recordset

        this.router.navigate(['dohot-teudot-each'])
      }

    )
  }
  //==========================================================================================================================================================>
  public BackToDohot() {
    history.back()
  }

  //==========================================================================================================================================================>
  public SearchClear() {

    window.scrollTo(0, 0);

    const numOfItems = this.form.controls['Page'].value

    this.form.reset()
    this.form.controls['Page'].setValue(numOfItems)
    this.form.controls.Agent.setValue([])
    this.form.controls.DocType.setValue([])
    this.currentPage = 1

    this.HelpAllClients = []
    this.AllClients = []

    this.dateSortArr = this.dateSortArr.map((bool, i) => i < 1)

    let maxLoop = this.AllClientsSearch.length
    for (let x = 0; x < maxLoop; x++) {

      this.AllClients.push(this.AllClientsSearch[x])
      // this.total$.next(this.total$.value + this.AllClientsSearch[x].DocTotalSum)


    }


  }
  //==========================================================================================================================================================>
  public SearchClient() {

    window.scrollTo(0, 0);

    this.HelpAllClients = this.AllClients = []

    this.currentPage = 1

    const value = this.form.controls['ClientSearch'].value?.toLowerCase?.()

    if (!value) {
      this.AllClients = this.AllClientsSearch

    } else {

      const pattern = new RegExp(value.replace(/[\/*\+\-\?,]/g, ''), 'i')

      this.AllClients = this.AllClientsSearch.filter(client => pattern.test(client.Client_Name || "") || pattern.test(client.ClientId || ""))
    }

    // this.total$.next(0)
    // this.AllClients.forEach(client => this.total$.next(this.total$.value + client.DocTotalSum))

    this.currentPage = Math.ceil(this.AllClients.length / this.numOfItemsPerPage) < this.currentPage ? Math.ceil(this.AllClients.length / this.numOfItemsPerPage) : this.AllClients.length && !this.currentPage ? 1 : this.currentPage


  }

}

