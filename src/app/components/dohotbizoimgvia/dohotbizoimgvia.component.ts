
import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-dohotbizoimgvia',
  templateUrl: './dohotbizoimgvia.component.html',
  styleUrls: ['./dohotbizoimgvia.component.css']
})
export class DohotbizoimgviaComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;

  public form: FormGroup
  public AllProducts
  public AllProductsSearch
  public Bizoim = []

  public BizoimCompany

  public toogleInputNew = false
  public ShowCompanys = null
  public HasMultipleCompanys
  public First = true
  public Second = false
  public Third = false

  reportSearch = null

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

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

    window.scrollTo(0, 0);

    this.form = this._fb.group({
      ClientSearch: ["", Validators.required],
      Company: ["", Validators.required],
    }
    )

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')

      this._ss.GetBizoimGvia().subscribe(
        res => {

          this.BizoimCompany = res
          this.BizoimCompany = this.BizoimCompany.recordset

          for (let x = 0; x < this.BizoimCompany.length; x++) {
            if (this.BizoimCompany[x].cm === 1) {
              this.Bizoim.push(this.BizoimCompany[x])
            }
          }


        }
      )

    } else {
      this.router.navigate(['login'])
    }

    if (localStorage.getItem('AllProducts') !== null) {

      this.AllProducts = decompress(localStorage.getItem('AllProducts'))
      this.AllProducts = JSON.parse(this.AllProducts)
      this.AllProductsSearch = this.AllProducts
    } else {
      this.router.navigate(['clients'])
    }



  }

  //=====================================================================================================================================================================================================================================================================>
  public YearCompany
  public SelectedYear
  public SeeOneYear(Year) {

    this.First = false
    this.Second = true

    this._ss.GetBizoimGviaYearSelected(Year).subscribe(
      res => {

        this.YearCompany = res
        this.YearCompany = this.YearCompany.recordset
        this.SelectedYear = this.YearCompany

      }
    )

  }

  public MonthCompany
  public SelectedMonth

  public GetByMonth(Year, Month) {

    this.Second = false
    this.Third = true

    this._ss.GetBizoimGviaYearMonthSelected(Year, Month).subscribe(
      res => {

        this.MonthCompany = res
        this.MonthCompany = this.MonthCompany.recordset

        for (let x = 0; x < this.MonthCompany.length; x++) {

          this.MonthCompany[x].Client_Name = this.MonthCompany[x].cn
          this.MonthCompany[x].ClientId = this.MonthCompany[x].cl

        }
        this.SelectedMonth = this.MonthCompany
        this.AllClientsSearch = this.MonthCompany

      }
    )

  }
  //=====================================================================================================================================================================================================================================================================>
  public BackToDohotBizoim() {

    if (this.First === true) {
      this.router.navigate(['dohotbizoim'])
    }

    if (this.Second === true) {

      this.Second = false
      this.First = true
      this.SelectedYear = []

    }

    if (this.Third === true) {

      this.Third = false
      this.Second = true
      this.SelectedMonth = []

    }

  }


  public ChangeCompany() {

    this.SelectedMonth = []

    for (let x = 0; x < this.MonthCompany.length; x++) {
      if (this.MonthCompany[x].cm === JSON.parse(this.form.controls['Company'].value)) {
        this.SelectedMonth.push(this.MonthCompany[x])

      }
    }

    this.AllClientsSearch = this.SelectedMonth
  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public SearchClear() {

    this.SelectedMonth = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      this.SelectedMonth.push(this.AllClientsSearch[x])


    }

    this.form.reset()

  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public AllClientsSearch

  public SearchClient() {

    this.SelectedMonth = []

    if (this.form.controls['ClientSearch'].value === "" || this.form.controls['ClientSearch'].value.length === 0) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        this.SelectedMonth.push(this.AllClientsSearch[x])
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 1) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 1) === this.form.controls['ClientSearch'].value.toString().slice(0, 1) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 1) === this.form.controls['ClientSearch'].value.toString().slice(0, 1)
        ) {
          this.SelectedMonth.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 2) === this.form.controls['ClientSearch'].value.toString().slice(0, 2) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 2) === this.form.controls['ClientSearch'].value.toString().slice(0, 2)
        ) {
          this.SelectedMonth.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length > 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        for (let z = 0; z < 50; z++) {
          if (this.AllClientsSearch[x].Client_Name.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length) ||
            this.AllClientsSearch[x].ClientId.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length)
          ) {
            let data = this.SelectedMonth.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
            if (data === undefined) {
              this.SelectedMonth.push(this.AllClientsSearch[x])
            }

          }
        }
      }
    }

  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
}
//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>

