import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { fromEvent, Observable, Subscription } from 'rxjs';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css']
})
export class AdminUsersComponent implements OnInit,OnDestroy {

  Agents
  Loading = true
  history=history

  constructor(public _ss:StoreService,public router: Router, public _fb:FormBuilder) { }

  public form: FormGroup
  public Teudot
  public AllTeudotReset
  public TeudotEach
  public TeudotEachString
  public Main = true
  public Each = false
  public Last = false

  public LoadingSeeTeuda = false
  public SeeTeudaLoaded = false

  public TeudotTableEach
  public LoaingConfirm = false
  public TotalArrayChecked = 0
  public TotalArray = 0
  public ArrayChecked = []
  public HasMultipleCompanys
  public SeeTrucks = '0'
  public Admin
  public LocalSaveTrucksSent = []
  public LocalSaveTrucksSentHelp

  public AgentsForAdminArray
  public FilterTeudot = []

  showLogoutPopup = false;
  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerAbsolute = false;
  today = new Date();
  windowWidth: number;
  movingOffset = { x: 0, y: 0 };
  document=document

  resizeObservable$: Observable<Event>
  resizeSubscription$: Subscription = new Subscription()

  @ViewChild('tableRight') rightSideOfTable: ElementRef<HTMLTableCellElement>



  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if (localStorage.getItem("Admin") !== null) {
      this.Admin = localStorage.getItem("Admin")

    }

    if (this.Admin !== 'true') {
      this.router.navigate(['clients'])
    } else {

      if (localStorage.getItem("CustNum") !== null) {
        this._ss.CustNum = localStorage.getItem("CustNum")
      }

      if (this._ss.CustomerInformation.CustNum === '11111' || this._ss.CustNum === '11111') {
        this.SeeTrucks = '1'
      }

      if (localStorage.getItem('LocalSaveTrucksSent') !== null) {
        this.LocalSaveTrucksSentHelp = localStorage.getItem('LocalSaveTrucksSent')
        this.LocalSaveTrucksSentHelp = JSON.parse(this.LocalSaveTrucksSentHelp)
        this.LocalSaveTrucksSent = this.LocalSaveTrucksSentHelp
      }

      this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

      this.form = this._fb.group({
        Month: ["", Validators.required],
        Day: ["", Validators.required],
        AgentChosen: ["", Validators.required],
        Status: ["", Validators.required],
        Truck: ["", [Validators.required,Validators.minLength(6)]],
        TruckAll: ["", [Validators.required,Validators.minLength(6)]],
        TeudaQuantity: [0, [Validators.required, Validators.min(0)]],
        TeudaPackQuantity: [0, [Validators.required, Validators.min(0)]],
        TeudaBonusQuantity: [0, [Validators.required, Validators.min(0)]],
        TeudaItemDiscount: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
        TeudaPrice: [0, [Validators.required, Validators.min(0)]],
      })

      this.windowWidth = window.innerWidth
      this.resizeObservable$ = fromEvent(window, 'resize')
      this.resizeSubscription$ = this.resizeObservable$.subscribe((evt: any) => {
        this.windowWidth = evt.currentTarget.innerWidth;
      })

      window.scrollTo(0, 0);

      if (this._ss.CustomerInformation?.CustNum != '10052'){

        this._ss.GetAllAgents().subscribe(
          res => {
            this.Agents = res
            this.Agents = this.Agents.recordset
            setTimeout(() => { this.rightSideOfTable.nativeElement.scrollIntoView() }, 10)
            this.Loading = false
          }
        )
      } else {


      this._ss.GetTeudotDashbord().subscribe(
        (res: any) => {

          console.log(res);
          //Respect query order in index.js
          if (this._ss.CustomerInformation?.OrderByInDashboard == '1'){
            this.Teudot = res.recordset
          } else {

            this.Teudot = res.recordset
            .sort((a,b)=>{
              if (a.TeudaDate > b.TeudaDate) {
                return -1;
              }
              if (a.TeudaDate < b.TeudaDate) {
                return 1;
              }
              return 0;
            })
        }



          for (let x = 0; x < this.Teudot.length; x++) {

            const {TeudaType} = this.Teudot[x]

            if (TeudaType === 11 || TeudaType === 170 || TeudaType === 171 || TeudaType === 172) {
              this.Teudot[x].TeudaTypeName = "הזמנה"
            }
            if (TeudaType === 74) {
              this.Teudot[x].TeudaTypeName = "ת. החזרה"
            }
            if (TeudaType === 7) {
              this.Teudot[x].TeudaTypeName = "הצעת מחיר"
            }
            if (TeudaType === 88) {
              this.Teudot[x].TeudaTypeName = "הזמנה משריון"
            }
            if (TeudaType === 17) {
              this.Teudot[x].TeudaTypeName = "הזמנת רכש"
            }

          }
          
          this.AllTeudotReset = this.Teudot

          for (let x = 0; x < this.Teudot.length; x++) {
            this.TotalArray += this.Teudot[x].TeudaTotalSum
          }

          if (this._ss.CustomerInformation.CustNum === '10052') {
            console.log(this.Teudot);

            this._ss.AgentsForAdmin().subscribe(
              res => {
                console.log(res);

                this.AgentsForAdminArray = res
                this.AgentsForAdminArray = this.AgentsForAdminArray.recordset
                for (let x = 0; x < this.Teudot.length; x++) {
                  for (let y = 0; y < this.AgentsForAdminArray.length; y++) {
                    if (this.AgentsForAdminArray[y].ag === this.Teudot[x].AgentID) {
                      this.FilterTeudot.push(this.Teudot[x].Agent)
                    }
                  }
                }
                this.Teudot = this.FilterTeudot
                this.AllTeudotReset = this.FilterTeudot
                this.TotalArray = 0
                for (let x = 0; x < this.Teudot.length; x++) {
                  this.TotalArray += this.Teudot[x].TeudaTotalSum
                }
                console.log(this.Teudot);


              }
            )
          }
        }, err => { alert("שגיאת שרת") }
      )
    }
  }


  }

  ngOnDestroy(): void {
    this.resizeSubscription$.unsubscribe()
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

}
