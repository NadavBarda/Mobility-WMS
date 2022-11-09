import { Component, OnInit, HostListener, Inject, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-dohotbizoimazmanot',
  templateUrl: './dohotbizoimazmanot.component.html',
  styleUrls: ['./dohotbizoimazmanot.component.scss']
})
export class DohotbizoimazmanotComponent implements OnInit, OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  public AllOrdersBitzoimPerAgent
  public AllOrdersBitzoimPerAgentSave
  public Each = false
  public Main = true
  public TotalArrayChecked = 0
  public TotalArray = 0
  public ArrayChecked = []

  showLogoutPopup = false;
  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerAbsolute = false;
  today = new Date();
  windowWidth: number;
  movingOffset = { x: 0, y: 0 };

  LoadingSeeTeuda = false
  SeeTeudaLoaded = false

  selectedTeudaToOpenPopup = null

  document = document

  monthsArrWithValues = [
    "ינואר",
    "פברואר",
    "מרץ",
    "אפריל",
    "מאי",
    "יוני",
    "יולי",
    "אוגוסט",
    "ספטמבר",
    "אוקטובר",
    "נובמבר",
    "דצמבר"
]

destroy$: Subject<void> = new Subject();


monthArrWithExistingMonths = new Array(12)

showFilterPopup = false

  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }

    this._ss.GetAllOrdersOneAgent().subscribe(
      res => {

        this.AllOrdersBitzoimPerAgent = res
        this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgent.recordset
        this.AllOrdersBitzoimPerAgentSave = this.AllOrdersBitzoimPerAgent

        console.log(res)

        for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
          this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum

          if (this.AllOrdersBitzoimPerAgent[x].TeudaDate){

            const monthOfOrder = new Date(this.AllOrdersBitzoimPerAgent[x].TeudaDate).getMonth()
            this.monthArrWithExistingMonths[monthOfOrder] = true
          }
        }

      }
    )

    window.scrollTo(0, 0);

    this.form = this._fb.group({
      Month: [[]],
      Search:[""]
    })

    this.form.controls['Search'].valueChanges.pipe(debounceTime(300),distinctUntilChanged(),takeUntil(this.destroy$)).subscribe(val=>{


      this.ArrayChecked = []
      this.TotalArrayChecked = 0
      this.TotalArray = 0

      this.form.controls['Month'].reset()

      if (val){

        this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(td=> new RegExp(val.toLowerCase().replace(/[\/*\+\-\?,]/g,''),'g').test((""+td.Client_Name+td.TeudaNum + td.TeudaNewNum + (td.TuedaErpDocNum || '')).toLowerCase().replace(/[\/*\+\-\?,]/g,'')))

      this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx=>(chckbx as HTMLInputElement).checked = false)


        for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
          this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum
        }
        return
      }

      this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave

      for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
        this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum
      }


      this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx=>(chckbx as HTMLInputElement).checked = false)

    })

  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
    this.document.body.classList.remove('no-scroll')
  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public BackToDohotBizoim() {

    window.scrollTo(0, 0);
    if (this.Each === true || this.Last === true) {
      this.Main = true
      this.Each = false
      this.Last = false
    } else {
      history.back()
    }

  }

  public OrderChecked(TeudaNum, TeudaTotalSum) {

    let data = this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum);

    if (data !== undefined) {

      this.ArrayChecked.splice(this.ArrayChecked.indexOf(this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum)), 1);


      this.TotalArrayChecked = 0
      for (let x = 0; x < this.ArrayChecked.length; x++) {
        this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum
      }

    } else {
      this.TotalArrayChecked = 0

      this.ArrayChecked.push({ TeudaNum: TeudaNum, TeudaTotalSum: TeudaTotalSum })
      for (let x = 0; x < this.ArrayChecked.length; x++) {
        this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum
      }
    }


  }


  //=====================================================================================================================================================================================================================================================================>
  public ChangeMonth() {

    window.scrollTo(0, 0);
    // this.AllOrdersBitzoimPerAgent = []
    this.ArrayChecked = []
    this.TotalArrayChecked = 0
    this.TotalArray = 0

    setTimeout(() => {

      console.log(this.form.controls['Month'].value)

      if (this.form.controls['Month'].value.length){


        this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(order=>this.form.controls['Month'].value.includes(new Date(order.TeudaDate).getMonth()))
      } else {
        this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave
      }
      for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
        this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum
      }
    }, 100)

  }

  SearchClear(){
    this.form.controls['Search'].reset()
  }
  //=====================================================================================================================================================================================================================================================================>
  public Loading = false
  public TeudotTableEach
  public TeudotEach
  public TeudotEachString
  public Last = false
  @ViewChild('teudotTableNames') rightSideOfTeudaProducts: ElementRef<HTMLTableCellElement>


  // public seeTeuda(TeudaNum) {

  //   window.scrollTo(0, 0);
  //   this.Loading = true
  //   this.Main = false
  //   this._ss.GetTeudotFirst(TeudaNum).subscribe(
  //     res => {

  //       this.TeudotTableEach = res
  //       this.TeudotTableEach = this.TeudotTableEach.recordset

  //       setTimeout(() => {
  //         if (this.TeudotTableEach.length === 0) {
  //           this._ss.GetTeudotEach(TeudaNum).subscribe(
  //             res => {
  //               this.TeudotEach = res
  //               this.TeudotEach = this.TeudotEach.recordset
  //               this.TeudotEachString = this.TeudotEach[0].DATAString
  //               this.TeudotEach = JSON.parse(this.TeudotEach[0].DATAString)

  //               this.Each = true
  //               this.Loading = false
  //             }
  //           )
  //         } else {
  //           this.Last = true
  //           this.Loading = false
  //         }
  //       }, 200);
  //     }, err => { alert("שגיאת שרת") }
  //   )

  // }

  public seeTeuda(TeudaNum, index) {

    console.log(this.AllOrdersBitzoimPerAgent);
    console.log(index);

    this.selectedTeudaToOpenPopup = this.AllOrdersBitzoimPerAgent[index]
    console.log(this.selectedTeudaToOpenPopup);
    this.LoadingSeeTeuda = true
    this._ss.GetTeudotFirst(TeudaNum).subscribe(
      (res: any) => {


        this.TeudotTableEach = res.recordset

        setTimeout(() => {
          if (!this.TeudotTableEach.length) {
            this._ss.GetTeudotEach(TeudaNum).subscribe(
              (res: any) => {


                this.TeudotEach = res.recordset
                this.TeudotEachString = this.TeudotEach[0].DATAString
                this.TeudotEach = JSON.parse(this.TeudotEach[0].DATAString)

                this.SeeTeudaLoaded = true
                this.LoadingSeeTeuda = false
                setTimeout(() => {

                  this.rightSideOfTeudaProducts.nativeElement.scrollIntoView()
                }, 10)

              },
              err => { alert("שגיאת שרת, אנא נסו שנית"); this.LoadingSeeTeuda = false; this.document.body.classList.remove('no-scroll') }
            )
          } else {
            this.SeeTeudaLoaded = true
            this.LoadingSeeTeuda = false
            setTimeout(() => {

              this.rightSideOfTeudaProducts.nativeElement.scrollIntoView()
            }, 10)
          }
        }, 200);
      }, err => { alert("שגיאת שרת, אנא נסו שנית"); this.LoadingSeeTeuda = false; this.document.body.classList.remove('no-scroll') }
    )

  }

  resetSort(){
    this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave
    this.form.controls['Month'].setValue([])
    this.showHideFilterPopup(false)
  }

  //=====================================================================================================================================================================================================================================================================>
  // showHideMenu(value: boolean): void {
  //   this.burgerMenu = value;

  //   if (value) {
  //     this.headerAbsolute = value;
  //     this.burgerMenuNoScroll = value;
  //   } else {
  //     setTimeout(() => {
  //       this.headerAbsolute = value;
  //       this.burgerMenuNoScroll = value;
  //     }, 1000);
  //   }
  // }


  showHideFilterPopup(val:boolean):void{
    this.showFilterPopup = val
  }

  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }

  //=====================================================================================================================================================================================================================================================================>


}
