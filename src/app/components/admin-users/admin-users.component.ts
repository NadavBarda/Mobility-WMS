import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { fromEvent, Observable, Subscription } from 'rxjs';
import { StoreService } from 'src/app/services/store.service';

type AgentParams = {AgentID:string,UserName:string,Password:string}


@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css']
})
export class AdminUsersComponent implements OnInit, OnDestroy {

  Agents
  Loading = true
  history = history

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public Teudot
  public AllTeudotReset

  public TeudotTableEach
  public LoaingConfirm = false
  public TotalArrayChecked = 0
  public TotalArray = 0
  public HasMultipleCompanys
  public SeeTrucks = '0'
  public Admin

  public AgentsForAdminArray
  public FilterTeudot = []

  showLogoutPopup = false;
  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerAbsolute = false;
  today = new Date();
  windowWidth: number;
  movingOffset = { x: 0, y: 0 };
  document = document

  resizeObservable$: Observable<Event>
  resizeSubscription$: Subscription = new Subscription()

  agentsToGet = []

  form = this._fb.group({
    password: ["", [Validators.required, Validators.minLength(3)]]
  })

  hasB2BAgentResponsibleColumnArrivingFromSQLTable = false

  @ViewChild('tableRight') rightSideOfTable: ElementRef<HTMLTableCellElement>
  @ViewChild('header') header: ElementRef<HTMLHeadElement>
  @ViewChild('thead') thead: ElementRef<HTMLTableRowElement>



  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if (localStorage.getItem("Admin") !== null) {
      this.Admin = localStorage.getItem("Admin")

    }

    if (this.Admin !== 'true') {
      this.router.navigate(['clients'])
    } else {

      this.canChangePassword()

      if (localStorage.getItem("CustNum") !== null) {
        this._ss.CustNum = localStorage.getItem("CustNum")
      }

      this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

      this.windowWidth = window.innerWidth
      this.resizeObservable$ = fromEvent(window, 'resize')
      this.resizeSubscription$ = this.resizeObservable$.subscribe((evt: any) => {
        this.windowWidth = evt.currentTarget.innerWidth;
      })

      window.scrollTo(0, 0);

      // if (this._ss.CustomerInformation.CustNum !== '10052') {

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

                this.getAllAgents()


              },
              error: (err) => {
                alert("שגיאת שרת")
              },
            })

          } else {
            this.agentsToGet = this._ss.agentsOfSubmanager
            this.getAllAgents()

          }

        } else {
          this.getAllAgents()
        }

      // } else {


      //   this._ss.GetTeudotDashbord().subscribe(
      //     (res: any) => {

      //       this.Teudot = res.recordset

      //       for (let x = 0; x < this.Teudot.length; x++) {

      //         const { TeudaType } = this.Teudot[x]

      //         if (TeudaType === 11 || TeudaType === 170 || TeudaType === 171 || TeudaType === 172) {
      //           this.Teudot[x].TeudaTypeName = "הזמנה"
      //         }
      //         if (TeudaType === 74) {
      //           this.Teudot[x].TeudaTypeName = "ת. החזרה"
      //         }
      //         if (TeudaType === 7) {
      //           this.Teudot[x].TeudaTypeName = "הצעת מחיר"
      //         }
      //         if (TeudaType === 88) {
      //           this.Teudot[x].TeudaTypeName = "הזמנה משריון"
      //         }
      //         if (TeudaType === 17) {
      //           this.Teudot[x].TeudaTypeName = "הזמנת רכש"
      //         }

      //       }

      //       this.AllTeudotReset = this.Teudot

      //       if (this._ss.CustomerInformation.CustNum === '10052') {
      //         console.log(this.Teudot);

      //         this._ss.AgentsForAdmin().subscribe(
      //           res => {
      //             console.log(res);

      //             this.AgentsForAdminArray = res
      //             this.AgentsForAdminArray = this.AgentsForAdminArray.recordset
      //             for (let x = 0; x < this.Teudot.length; x++) {
      //               for (let y = 0; y < this.AgentsForAdminArray.length; y++) {
      //                 if (this.AgentsForAdminArray[y].ag === this.Teudot[x].AgentID) {
      //                   this.FilterTeudot.push(this.Teudot[x].Agent)
      //                 }
      //               }
      //             }
      //             this.Teudot = this.FilterTeudot
      //             this.AllTeudotReset = this.FilterTeudot
      //             this.TotalArray = 0

      //             console.log(this.Teudot);


      //           }
      //         )
      //       }
      //     }, err => { alert("שגיאת שרת") }
      //   )
      // }
    }


  }

  ngOnDestroy(): void {
    this.resizeSubscription$.unsubscribe()
  }

  isPasswordChangeEndpointAvailable = false
  passChangePopupOpen = false


  async canChangePassword() {
    const res = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/users/change-password`, { method: "POST" })

    if (res.status === 400) {
      this.isPasswordChangeEndpointAvailable = true
    }

  }

  chosenAgentName = ''
  chosenAgentId = ''
  originalPassword = ''
  changedPassword = false

  handlePasswordChangePopupOpen({AgentID, UserName,Password}:AgentParams) {
    this.chosenAgentName = UserName
    this.chosenAgentId = AgentID
    this.originalPassword = Password

    this.passChangePopupOpen = true

  }

  handlePasswordChange() {
    const pass = this.form.controls.password.value

    if (!pass || !this.chosenAgentId) return

    const [AgentID, Password] = [this.chosenAgentId, pass]

    this._ss.changeAgentPassword({ AgentID, Password }).subscribe({
      next: (res: any) => {

        const parsedRes = JSON.parse(res)


        if (parsedRes.recordsets && parsedRes.rowsAffected[0] > 0) {
          console.log('okay');
          this.changedPassword = true
        }

      }, error: err => {
        console.log(err);
        alert('ישנה תקלת שרת, אנא נסו שנית מאוחר יותר')
      }
    })
  }

  handlePasswordChangePopupClose() {
    this.chosenAgentName = ''
    this.chosenAgentId = ''
    this.changedPassword = false
    this.passChangePopupOpen = false

  }


  sortArr = [false, false, false, false]

  sort(valueToSortBy: string, arrayToSort: string, numberInstead = false) {
    let bool
    let i

    switch (valueToSortBy) {
      case 'UserName':
        i = 0
        break;
      case 'AgentID':
        i = 1
        break;
      case 'Logged':
        i = 2
        break;
      case 'Admin':
        i = 3
        break;

      default:
        console.log('I should never return');
        return
    }
    bool = this.sortArr[i]
    this.sortArr = this.sortArr.map(_ => false)

    this.sortArr[0] = bool

    if (numberInstead) {

      if (bool) {
        this[arrayToSort].sort((a, b) => +a[valueToSortBy] - +b[valueToSortBy])
      } else {
        this[arrayToSort].sort((a, b) => +b[valueToSortBy] - +a[valueToSortBy])
      }
    }

    if (!numberInstead) {

      if (bool) {
        this[arrayToSort].sort((a, b) => new Intl.Collator('he').compare(b[valueToSortBy], a[valueToSortBy]));
      } else {
        this[arrayToSort].sort((a, b) => new Intl.Collator('he').compare(a[valueToSortBy], b[valueToSortBy]));
      }
    }

    this.sortArr[i] = !bool

  }


  AdminAgentLoggout(AgentID) {
    this.Loading = true
    this._ss.UpdateUserLogged({ AgentID: AgentID }).subscribe(
      res => {
        this.Loading = false
      }, err => { alert("שגיאת שרת") }
    )
  }

  AdminAgent(AgentID) {
    this.Loading = true
    this._ss.UpdateAdminOn({ AgentID: AgentID }).subscribe(
      res => {

        this.Loading = false
      }, err => { alert("שגיאת שרת") }
    )

  }

  AdminAgentFalse(AgentID) {
    this.Loading = true
    this._ss.UpdateAdminOff({ AgentID: AgentID }).subscribe(
      res => {

        this.Loading = false
      }, err => { alert("שגיאת שרת") }
    )

  }

  getAllAgents() {
    this._ss.GetAllAgents(this.agentsToGet).subscribe(
      (res:any) => {
        this.Agents = res.recordset

        this.hasB2BAgentResponsibleColumnArrivingFromSQLTable = this.Agents.some(agent => agent.ClientAgent)

        this.Agents.sort((a,b)=>a.AgentID - b.AgentID)
        setTimeout(() => {
          this.rightSideOfTable.nativeElement.scrollIntoView()
          const heights = [this.header.nativeElement.offsetHeight, this.thead.nativeElement.offsetHeight]

          const tbody = document.getElementById('first-table')

          if (tbody){
            tbody.style.height = `calc(100vh - ${+heights[0] + +heights[1]}px)`
          }
        }, 10)
        this.Loading = false
      }
    )
  }

}
