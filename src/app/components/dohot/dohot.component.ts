import { Component, OnInit, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormBuilder } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-dohot',
  templateUrl: './dohot.component.html',
  styleUrls: ['./dohot.component.css']
})
export class DohotComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _router:Router) { }

  public Loading = false
  public Status
  public AllProducts
  public Date = new Date()
  public Admin
  history=history

  isB2B = location.href.includes('b2b')

  isB2BL = false;
  isB2BLM = false;

  client = null

  ngOnInit(): void {

    if (this.isB2B){
      const ls = localStorage.getItem('AllClients')

      if (ls){
        this.client = JSON.parse(decompress(ls))[0]
      }
    }

    if (this._ss.isMovingToDohot)this._ss.isMovingToDohot = false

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

    if (this.Admin && this.Admin.includes('b2b')){
      if (!this.isB2B){
        this._router.navigate(['dohot-b2b'],{replaceUrl:true})
      }

      this.isB2BL = this.Admin === 'b2bL'
      this.isB2BLM = this.Admin === 'b2bLM'
    }



    if (localStorage.getItem('AgentId') === null) {
      this.router.navigate(['clients'])
    }

    this._ss.SaveTeudotDohot = null

    window.scrollTo(0, 0);

    if (localStorage.getItem('AllProducts') === null) {
      this.Loading = true
      setTimeout(() => {
        this.Status = "...מוריד נתונים"

        this._ss.GetAllProducts().subscribe({next:
          res => {


            if (res === 'ConnectionError' || res === 'RequestError'){
              alert('ישנה תקלת תקשורת, אנא נסו שנית  מאוחר יותר')
              this.router.navigate(['home'],{replaceUrl:true})
            }

            this.AllProducts = res
            this.AllProducts = this.AllProducts.recordset

            localStorage.setItem('AllProducts', compress(JSON.stringify(this.AllProducts)));
            localStorage.setItem("lastupdate", JSON.stringify(this.Date.toISOString()))
            this.Status = "...מבצע שמירה מקומית"
            setTimeout(() => {
              this.Loading = false

            }, 4000);

          },error:()=>{
            alert('ישנה תקלת תקשורת, אנא נסו שנית  מאוחר יותר')
            this.router.navigate(['home'],{replaceUrl:true})
          }

        })
      }, 500);
    }

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  handleNavigation(route:''|'branches'|'dashboard' = '') {

    if (route){
      if (route === 'branches'){
        this._router.navigate(['branches-lookup'])
        return
      }
      if (route === 'dashboard'){
        this._router.navigate(['mobilitydashbord-B2B-autolux'])
        return
      }
    }
    if (!this.client){
      alert('ישנה בעיה בקבלת נתוני לקוח, אנא נסה שנית מאוחר יותר')
      return
    }

      this._ss.OneClientInfo = this.client
  		this._ss.AutoMoveHovot = 1;

      this._router.navigate(['client-card'])

  }

  public MoveToClients() {
    this.router.navigate(['clients'])
  }

  public BackToHome() {

    if (this._ss.FromProductsToDohot === true) {
      this.router.navigate(['products'])
    } else {
      this.router.navigate(['home'])

    }

  }
  //------------------------------->
  public MoveToDohotTeudot() {
    this.router.navigate(['dohot-teudot'])
  }
  //------------------------------->
  public MoveToDohotMotzarim() {
    this.router.navigate(['dohot-motzarim'])
  }
  //------------------------------->
  public MoveToDohotLekohot() {

    this.router.navigate(['dohot-lekohot'])

  }

  public MoveToDohotBizoim() {

    this.router.navigate(['dohot-bizoim'])

  }

  public MoveToDohotDinamicAgent() {
    this.router.navigate(['dohot-dinamic-agent'])
  }



  public MoveToAdmin() {
    this.router.navigate(['admin'])
  }
  //------------------------------->
  //------------------------------->
  //------------------------------->
  //------------------------------->
  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;
  showHideFilterPopup(value): void {
    this.showFilterPopup = value;
  }

  searchFocus(value): void {
    this.searchActive = value;
  }

}
