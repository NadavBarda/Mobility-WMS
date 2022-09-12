import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';

@Component({
  selector: 'app-adminactiv',
  templateUrl: './adminactiv.component.html',
  styleUrls: ['./adminactiv.component.scss']
})
export class AdminactivComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  showActivityProducts = true;
  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerAbsolute = false;
  showLogoutPopup = false;

  public Agents
  public AllClients
  public AllClientsName
  public AllClientsSearch

  public Dates = []
  public Names = []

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

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    this.form = this._fb.group({
      Agent: ["all", Validators.required],
      Date: ["all", Validators.required],
      Name: ["all", Validators.required],
      ClientSearch: ["", Validators.required],
    }
    )

    if (this._ss.CustomerInformation.CustChange1 !== '1') {

      this._ss.GetAllReportsAdmin().subscribe(
        res => {

          this.AllClients = res
          this.AllClients = this.AllClients.recordset

          if (localStorage.getItem('AllClients') !== null) {
            this.AllClientsName = decompress(localStorage.getItem('AllClients'))
            this.AllClientsName = JSON.parse(this.AllClientsName)

            for (let x = 0; x < this.AllClientsName.length; x++) {
              for (let y = 0; y < this.AllClients.length; y++) {
                this.AllClients[y].ClientId = this.AllClients[y].ClientID
                if (this.AllClientsName[x].ClientId === this.AllClients[y].ClientID) {
                  this.AllClients[y].Client_Name = this.AllClientsName[x].Client_Name
                }
              }
            }

            this.AllClientsSearch = this.AllClients

            for (let x = 0; x < this.AllClientsSearch.length; x++) {
              let data = this.Dates.find(ob => ob.CreateDate.toString().slice(0, 10) === this.AllClientsSearch[x].CreateDate.toString().slice(0, 10));
              if (data === undefined) {
                this.Dates.push(this.AllClientsSearch[x])
              }
            }
            for (let x = 0; x < this.AllClientsSearch.length; x++) {
              let data = this.Names.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
              if (data === undefined) {
                this.Names.push(this.AllClientsSearch[x])
              }
            }

          }

          this._ss.GetAllAgents().subscribe(
            res => {

              this.Agents = res
              this.Agents = this.Agents.recordset

            }
          )
        }
      )

    } else {
      this._ss.GetAllReportsAdminnew().subscribe(
        res => {

          this.AllClients = res
          this.AllClients = this.AllClients.recordset

          if (localStorage.getItem('AllClients') !== null) {
            this.AllClientsName = decompress(localStorage.getItem('AllClients'))
            this.AllClientsName = JSON.parse(this.AllClientsName)

            for (let x = 0; x < this.AllClientsName.length; x++) {
              for (let y = 0; y < this.AllClients.length; y++) {
                this.AllClients[y].ClientId = this.AllClients[y].ClientID
                if (this.AllClientsName[x].ClientId === this.AllClients[y].ClientID) {
                  this.AllClients[y].Client_Name = this.AllClientsName[x].Client_Name
                  this.AllClients[y].ClientName = this.AllClientsName[x].Client_Name
                }
                this.AllClients[y].string = JSON.parse(this.AllClients[y].DATAString)

              }
            }

            this.AllClientsSearch = this.AllClients

            for (let x = 0; x < this.AllClientsSearch.length; x++) {
              let data = this.Dates.find(ob => ob.CreateDate.toString().slice(0, 10) === this.AllClientsSearch[x].CreateDate.toString().slice(0, 10));
              if (data === undefined) {
                this.Dates.push(this.AllClientsSearch[x])
              }
            }

            for (let x = 0; x < this.AllClientsSearch.length; x++) {
              let data = this.Names.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
              if (data === undefined) {
                this.Names.push(this.AllClientsSearch[x])
              }
            }

          }

          this._ss.GetAllAgents().subscribe(
            res => {

              this.Agents = res
              this.Agents = this.Agents.recordset

            }
          )
        }
      )
    }

  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  public BackToAdmin() {
    this.router.navigate(['admin'])
  }
  //==========================================================================================================================================================>
  public AgentReports() {

    this.AllClients = []

    if (this.form.controls['Agent'].value === 'all') {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        this.AllClients.push(this.AllClientsSearch[x])
      }

    } else {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }

    }

    this.FilterSearches()

  }
  //==========================================================================================================================================================>
  public DateReports() {

    this.AllClients = []

    if (this.form.controls['Date'].value === 'all') {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        this.AllClients.push(this.AllClientsSearch[x])
      }

    } else {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }
    }

    this.FilterSearches()

  }
  //==========================================================================================================================================================>
  public NameReports() {

    this.AllClients = []

    if (this.form.controls['Name'].value === 'all') {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        this.AllClients.push(this.AllClientsSearch[x])
      }

    } else {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }
    }

    this.FilterSearches()

  }
  //==========================================================================================================================================================>
  public FilterSearches() {

    if (this.form.controls['Agent'].value === 'all' && this.form.controls['Date'].value === 'all' && this.form.controls['Name'].value === 'all') {

      this.AllClients = []


      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        this.AllClients.push(this.AllClientsSearch[x])
      }
    }

    if (this.form.controls['Agent'].value !== 'all' && this.form.controls['Date'].value !== 'all' && this.form.controls['Name'].value !== 'all') {

      this.AllClients = []

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value && this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value && this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }
    }

    if (this.form.controls['Name'].value === 'all' && this.form.controls['Date'].value !== 'all' && this.form.controls['Agent'].value !== 'all') {

      this.AllClients = []

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value && this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }
    }

    if (this.form.controls['Date'].value === 'all' && this.form.controls['Agent'].value !== 'all' && this.form.controls['Name'].value !== 'all') {

      this.AllClients = []

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value && this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }
    }

    if (this.form.controls['Agent'].value === 'all' && this.form.controls['Date'].value !== 'all' && this.form.controls['Name'].value !== 'all') {

      this.AllClients = []

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value && this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value) {
          this.AllClients.push(this.AllClientsSearch[x])

        }
      }
    }

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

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

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public SearchClear() {

    this.AllClients = []

    this.form.reset()
    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      if (this.AllClients.length < 100) {
        this.AllClients.push(this.AllClientsSearch[x])
      }

    }

  }
  //==========================================================================================================================================================>
  public SearchClient() {

    this.AllClients = []

    window.scrollTo(0, 0);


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
    if (this.form.controls['ClientSearch'].value.length === 3) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 3) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 4) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 5) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(42, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(43, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(44, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(45, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(46, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(47, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 3) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 4) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 5) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(42, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(43, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(44, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(45, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(46, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 3) ||
          this.AllClientsSearch[x].ClientId.toString().slice(47, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 3)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 4) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 4) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 5) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(42, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(43, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(44, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(45, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(46, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 4) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 5) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(42, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(43, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(44, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(45, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 4) ||
          this.AllClientsSearch[x].ClientId.toString().slice(46, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 4)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 5) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 5) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(42, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(43, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(44, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(45, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 5) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(42, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(43, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(44, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 5) ||
          this.AllClientsSearch[x].ClientId.toString().slice(45, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 5)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 6) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(42, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(43, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(44, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 6) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(42, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(43, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 6) ||
          this.AllClientsSearch[x].ClientId.toString().slice(44, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 6)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 7) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(42, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(43, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 7) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(42, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 7) ||
          this.AllClientsSearch[x].ClientId.toString().slice(43, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 7)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }

    if (this.form.controls['ClientSearch'].value.length === 8) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(42, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 8) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 8) ||
          this.AllClientsSearch[x].ClientId.toString().slice(42, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 8)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 9) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(41, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 9) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 9) ||
          this.AllClientsSearch[x].ClientId.toString().slice(41, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 9)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 10) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(40, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 10) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 10) ||
          this.AllClientsSearch[x].ClientId.toString().slice(40, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 10)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 11) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(39, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 11) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 11) ||
          this.AllClientsSearch[x].ClientId.toString().slice(39, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 11)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 12) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].ClientId.toString().slice(38, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 12)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 13) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 13) ||
          this.AllClientsSearch[x].ClientId.toString().slice(37, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 13)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 14) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 14) ||
          this.AllClientsSearch[x].ClientId.toString().slice(36, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 14)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 15) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 15) ||
          this.AllClientsSearch[x].ClientId.toString().slice(35, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 15)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 16) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 16) ||
          this.AllClientsSearch[x].ClientId.toString().slice(34, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 16)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 17) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 17) ||
          this.AllClientsSearch[x].ClientId.toString().slice(33, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 17)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 18) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(1, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(2, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(3, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(4, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(5, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(6, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(7, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(8, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(9, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(10, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(11, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(12, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(13, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(14, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(15, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(16, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(17, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(18, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(19, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(20, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(21, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(22, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(23, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(24, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(25, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(26, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(27, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(28, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(29, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(30, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(31, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 18) ||
          this.AllClientsSearch[x].ClientId.toString().slice(32, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 18)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 19) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 12)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 20) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 12) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(1, 13) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(2, 14) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(3, 15) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(4, 16) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(5, 17) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(6, 18) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(7, 19) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(8, 20) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(9, 21) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(10, 22) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(11, 23) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(12, 24) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(13, 25) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(14, 26) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(15, 27) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(16, 28) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(17, 29) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(18, 30) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(19, 31) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(20, 32) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(21, 33) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(22, 34) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(23, 35) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(24, 36) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(25, 37) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(26, 38) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(27, 39) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(28, 40) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(29, 41) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(30, 42) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(31, 43) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(32, 44) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(33, 45) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(34, 46) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(35, 47) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(36, 48) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(37, 49) === this.form.controls['ClientSearch'].value.toString().slice(0, 12) ||
          this.AllClientsSearch[x].Client_Name.toString().slice(38, 50) === this.form.controls['ClientSearch'].value.toString().slice(0, 12)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.AllClients.length === 0) {

    }



  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
}
//==========================================================================================================================================================>
//==========================================================================================================================================================>
//==========================================================================================================================================================>
//==========================================================================================================================================================>
//==========================================================================================================================================================>
