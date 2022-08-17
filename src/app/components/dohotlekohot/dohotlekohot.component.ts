import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-dohotlekohot',
  templateUrl: './dohotlekohot.component.html',
  styleUrls: ['./dohotlekohot.component.css']
})
export class DohotlekohotComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }


  ngOnInit(): void {

    window.scrollTo(0, 0);

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    this._ss.OneClientInfo = null
    this._ss.OneClientInfoDebt = null
    this._ss.DocTypeName = null
    this._ss.DocType = null
    this._ss.AllOrdersDetailsClient = null
    this._ss.SpecPriceSs = null
    this._ss.VCust = null
    this._ss.BackFromClientCard = false
    this._ss.FromProductsToDohot = false
    this._ss.MivzaA = null
    this._ss.HearaNewOrder1 = ""
    this._ss.HearaNewOrder2 = ""
    this._ss.HearaNewOrder3 = ""
    this._ss.HearaNewOrder4 = ""
    this._ss.HearotHeadForTeuda = null

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public MoveToClients() {
    this.router.navigate(['clients'])
  }

  public BackToHome() {
    this.router.navigate(['home'])
  }

  public BackToDohot() {

    this.router.navigate(['dohot'])

  }

  public MoveToDohotLekohotHovot() {

    this.router.navigate(['dohotlekohothovot'])
  }
  //------------------------------->
  public MoveToDohotLekohotHovotYearMonth() {

    this.router.navigate(['dohotlekohotbydate'])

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
