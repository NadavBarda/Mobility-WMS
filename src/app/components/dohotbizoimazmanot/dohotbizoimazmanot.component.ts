import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-dohotbizoimazmanot',
  templateUrl: './dohotbizoimazmanot.component.html',
  styleUrls: ['./dohotbizoimazmanot.component.scss']
})
export class DohotbizoimazmanotComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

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

        for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
          this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum
        }

      }
    )

    window.scrollTo(0, 0);

    this.form = this._fb.group({
      Month: ["", Validators.required],
    })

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
      this.router.navigate(['dohotbizoim'])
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
    this.AllOrdersBitzoimPerAgent = []
    this.ArrayChecked = []
    this.TotalArrayChecked = 0
    this.TotalArray = 0

    setTimeout(() => {

      for (let x = 0; x < this.AllOrdersBitzoimPerAgentSave.length; x++) {

        if (this.AllOrdersBitzoimPerAgentSave[x].TeudaShowDate.toString().slice(3, 5) === this.form.controls['Month'].value) {

          this.AllOrdersBitzoimPerAgent.push(this.AllOrdersBitzoimPerAgentSave[x])
        }
      }

      for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
        this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum
      }

    }, 100);


  }
  //=====================================================================================================================================================================================================================================================================>
  public Loading = false
  public TeudotTableEach
  public TeudotEach
  public TeudotEachString
  public Last = false

  public seeTeuda(TeudaNum) {

    window.scrollTo(0, 0);
    this.Loading = true
    this.Main = false
    this._ss.GetTeudotFirst(TeudaNum).subscribe(
      res => {

        this.TeudotTableEach = res
        this.TeudotTableEach = this.TeudotTableEach.recordset

        setTimeout(() => {
          if (this.TeudotTableEach.length === 0) {
            this._ss.GetTeudotEach(TeudaNum).subscribe(
              res => {
                this.TeudotEach = res
                this.TeudotEach = this.TeudotEach.recordset
                this.TeudotEachString = this.TeudotEach[0].DATAString
                this.TeudotEach = JSON.parse(this.TeudotEach[0].DATAString)

                this.Each = true
                this.Loading = false
              }
            )
          } else {
            this.Last = true
            this.Loading = false
          }
        }, 200);
      }, err => { alert("שגיאת שרת") }
    )

  }

  //=====================================================================================================================================================================================================================================================================>
  showHideMenu(value: boolean): void {
    this.burgerMenu = value;

    if (value) {
      this.headerAbsolute = value;
      this.burgerMenuNoScroll = value;
    } else {
      setTimeout(() => {
        this.headerAbsolute = value;
        this.burgerMenuNoScroll = value;
      }, 1000);
    }
  }

  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }

  //=====================================================================================================================================================================================================================================================================>


}
