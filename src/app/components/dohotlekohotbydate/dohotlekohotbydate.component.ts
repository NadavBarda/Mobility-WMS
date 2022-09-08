
import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';
// import { read, utils, writeFile } from 'xlsx';

@Component({
  selector: 'app-dohotlekohotbydate',
  templateUrl: './dohotlekohotbydate.component.html',
  styleUrls: ['./dohotlekohotbydate.component.css']
})
export class DohotlekohotbydateComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  toogleInput = false;
  // showFilterPopup = false;
  searchActive = false;

  public form: FormGroup
  public AllClients = []
  public AllClientsSearch

  public AllProducts
  public ItemExtraOne = []

  public toogleInputNew = false

  public ShowCompanys

  public HasMultipleCompanys

  public MainAc

  public OneBack

  public First = true
  public Second = false
  public third = false
  public Loading = false

  reportSearch = null

  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

    if (this.HasMultipleCompanys === "2") {

      if (localStorage.getItem("ShowCompanys") !== null) {

        this.ShowCompanys = localStorage.getItem('ShowCompanys')
        this.ShowCompanys = JSON.parse(this.ShowCompanys)

      } else {
        this._ss.GetComppanys().subscribe(
          res => {

            this.ShowCompanys = res
            this.ShowCompanys = this.ShowCompanys.recordset
            localStorage.setItem('ShowCompanys', JSON.stringify(this.ShowCompanys))

          }
        )
      }

    }

    this._ss.ClientFromDohot = 0

    this._ss.OneClientInfoDebt = null

    window.scrollTo(0, 0);

    this.form = this._fb.group({
      ClientSearch: ["", Validators.required],
      SectionSearch: ["", Validators.required],
      Yehidot: ["", Validators.required],
      Arizot: ["", Validators.required],
      ChangePrice: ["", Validators.required],
      ChangeDiscount: ["", Validators.required],
      HearaForProduct: ["", Validators.required],
      Bonus: ["", Validators.required],
      BonusArizot: ["", Validators.required],
      Company: ["", Validators.required],

    }
    )


    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }

    if (localStorage.getItem('AllClients') !== null) {

      this.AllClientsSearch = decompress(localStorage.getItem('AllClients'))
      this.AllClientsSearch = JSON.parse(this.AllClientsSearch)

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].COD !== 0) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }

      setTimeout(() => {
        this.AllClientsSearch = this.AllClients
        this.MainAc = this.AllClients
      }, 100);

      setTimeout(() => {


        if (this._ss.OneClientInfo !== null && document.getElementById("Client" + this._ss.OneClientInfo.ClientId) !== null && document.getElementById("Client" + this._ss.OneClientInfo.ClientId) !== undefined) {
          var elmnt = document.getElementById("Client" + this._ss.OneClientInfo.ClientId);
          elmnt.scrollIntoView({ block: "center" });
        }
      }, 100);

    } else {
      this.router.navigate(['login'])
    }

  }


  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public ChangeCompany() {
    window.scrollTo(0, 0);
    this.AllClients = []
    this.AllClientsSearch = []

    for (let x = 0; x < this.MainAc.length; x++) {
      if (this.MainAc[x].company === JSON.parse(this.form.controls['Company'].value)) {
        this.AllClients.push(this.MainAc[x])
        this.AllClientsSearch.push(this.MainAc[x])
      }
    }
  }

  public BackToDohot() {

    if (this.First === true) {
      this.router.navigate(['dohotlekohot'])
    }

    if (this.Second === true) {
      this.Second = false
      this.First = true
      this.OneClientHovot = []
    }

  }

  public OneClientHovot

  public GetHovotClient(company, ClientId) {

    this.First = false
    this.Second = true

    this.Loading = true

    this._ss.HovotByMonth(company, ClientId).subscribe(

      res => {

        this.Loading = false

        this.OneClientHovot = res
        this.OneClientHovot = this.OneClientHovot.recordset

      }

    )

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public MlayOne = false
  public IdOne = false
  public NameOne = false

  public SortMlay() {

    this.IdOne = false
    this.NameOne = false

    if (this.MlayOne === false) {
      this.AllClients.sort(function (a, b) {
        return a.COD - b.COD;
      });
      this.MlayOne = true
    } else {
      this.AllClients.sort(function (a, b) {
        return b.COD - a.COD;
      });
      this.MlayOne = false
    }

  }

  public SortName() {

    this.MlayOne = false
    this.IdOne = false

    if (this.NameOne === false) {
      this.AllClients.sort(function (a, b) {
        return a.Client_Name - b.Client_Name;
      });
      this.NameOne = true
    } else {
      this.AllClients.sort(function (a, b) {
        return b.Client_Name - a.Client_Name;
      });
      this.NameOne = false
    }

  }

  public SortId() {

    this.MlayOne = false
    this.NameOne = false

    if (this.IdOne === false) {
      this.AllClients.sort(function (a, b) {
        return a.ClientId - b.ClientId;
      });
      this.IdOne = true
    } else {
      this.AllClients.sort(function (a, b) {
        return b.ClientId - a.ClientId;
      });
      this.IdOne = false
    }

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  // showHideFilterPopup(value): void {
  //   this.showFilterPopup = value;
  // }

  searchFocus(value): void {
    this.searchActive = value;
  }


  // burgerMenu = false;
  // burgerMenuNoScroll = false;
  // headerRelative = false;

  // showHideMenu(value: boolean): void {
  //   this.burgerMenu = value;

  //   if (value) {
  //     this.headerRelative = value;
  //     this.burgerMenuNoScroll = value;
  //   } else {
  //     setTimeout(() => {
  //       this.headerRelative = value;
  //       this.burgerMenuNoScroll = value;
  //     }, 1000);
  //   }
  // }


  public SearchClear() {

    this.AllClients = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      this.AllClients.push(this.AllClientsSearch[x])

    }
    this.toogleInputNew = false
    this.form.reset()

  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>


  public SearchClient() {

    window.scrollTo(0, 0);
    this.AllClients = []

    if (this.form.controls['ClientSearch'].value === "" || this.form.controls['ClientSearch'].value.length === 0) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClients.length < 100) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 1) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 1) === this.form.controls['ClientSearch'].value.toString().slice(0, 1) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 1) === this.form.controls['ClientSearch'].value.toString().slice(0, 1)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 2) === this.form.controls['ClientSearch'].value.toString().slice(0, 2) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 2) === this.form.controls['ClientSearch'].value.toString().slice(0, 2)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length > 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        for (let z = 0; z < 50; z++) {
          if (this.AllClientsSearch[x].Client_Name.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length) ||
            this.AllClientsSearch[x].ClientId.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length)
          ) {
            let data = this.AllClients.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
            if (data === undefined) {
              this.AllClients.push(this.AllClientsSearch[x])
            }

          }
        }
      }
    }

  }
  //==========================================================================================================================================================>


  // getExcelReport() {
  //   const table = document.getElementById("one-client-hovot-table");
  //   const wb = utils.table_to_book(table);

  //   writeFile(wb, "SheetJSTable.xlsx");
  // }

}
