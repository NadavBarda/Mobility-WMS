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

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  public Loading = false
  public Status
  public AllProducts
  public Date = new Date()
  public Admin
  history=history

  ngOnInit(): void {

    if (this._ss.isMovingToDohot)this._ss.isMovingToDohot = false

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if (localStorage.getItem('AgentId') === null) {
      this.router.navigate(['clients'])
    }

    this._ss.SaveTeudotDohot = null

    window.scrollTo(0, 0);

    if (localStorage.getItem('AllProducts') === null) {
      this.Loading = true
      setTimeout(() => {
        this.Status = "...מוריד נתונים"

        this._ss.GetAllProducts().subscribe(
          res => {
            this.AllProducts = res
            this.AllProducts = this.AllProducts.recordset

            localStorage.setItem('AllProducts', compress(JSON.stringify(this.AllProducts)));
            localStorage.setItem("lastupdate", JSON.stringify(this.Date.toISOString()))
            this.Status = "...מבצע שמירה מקומית"
            setTimeout(() => {
              this.Loading = false

            }, 4000);

          }
        )
      }, 500);
    }

    if (localStorage.getItem("Admin") !== null) {

      this.Admin = localStorage.getItem("Admin")

    }

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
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
    this.router.navigate(['dohotteudot'])
  }
  //------------------------------->
  public MoveToDohotMotzarim() {
    this.router.navigate(['dohotmotzarim'])
  }
  //------------------------------->
  public MoveToDohotLekohot() {

    this.router.navigate(['dohotlekohot'])

  }

  public MoveToDohotBizoim() {

    this.router.navigate(['dohotbizoim'])

  }

  public MoveToDohotDinamicAgent() {
    this.router.navigate(['dohotdinamicagent'])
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


  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerRelative = false;

  showHideMenu(value: boolean): void {
    this.burgerMenu = value;

    if (value) {
      this.headerRelative = value;
      this.burgerMenuNoScroll = value;
    } else {
      setTimeout(() => {
        this.headerRelative = value;
        this.burgerMenuNoScroll = value;
      }, 1000);
    }
  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
}
