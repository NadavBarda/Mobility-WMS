import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { compress, decompress } from 'lz-string';
import { environment } from '../../../environments/environment';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup

  public showLoginForm = true;
  public showHelpForm = false;
  public showSuccessBlock = false;
  public showCallBlock = false;

  public AgentIdNotFilled = false
  public PasswordNotFilled = false
  public CompanyNotFilled = false
  public WrongPassOrName = false
  public AlreadyLogged = false

  public VerifyUser
  public online

  public Loading = false
  public ServerProblem = false

  public Privacy = false

  isLocalhost

  ngOnInit(): void {

    this.online = window.navigator.onLine;

    this.isLocalhost = !!location?.href?.includes('localhost')

    window.scrollTo(0, 0);

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')

      this.router.navigate(['home'])

    }

    this.form = this._fb.group({
      AgentId: ["", Validators.required],
      Password: ["", Validators.required],
      CustomerNumber: ["", Validators.required],

    })

  };

  //==========================================================================================================================================================>
  public KeyUpAgentId() {
    this.AgentIdNotFilled = false
    this.WrongPassOrName = false
    this.AlreadyLogged = false
    this.ServerProblem = false

    document.getElementById("agentid").style.border = null

  }

  public KeyUpPassword() {

    this.PasswordNotFilled = false
    this.WrongPassOrName = false
    this.AlreadyLogged = false
    this.ServerProblem = false

    document.getElementById("password").style.border = null
  }

  public KeyUpCustomerNumber() {

    this.CompanyNotFilled = false

    document.getElementById("customernumber").style.border = null
  }

  public Login() {

    this.AlreadyLogged = false

    if (this.form.controls['CustomerNumber'].value === "") {

      this.CompanyNotFilled = true
      document.getElementById("customernumber").style.border = " 1px solid #f65944"

    } else {

      if (this.form.controls['AgentId'].value === "" && this.form.controls['Password'].value !== "") {
        this.AgentIdNotFilled = true
        document.getElementById("agentid").style.border = " 1px solid #f65944"

      }

      if (this.form.controls['Password'].value === "" && this.form.controls['AgentId'].value !== "") {
        this.PasswordNotFilled = true
        document.getElementById("password").style.border = " 1px solid #f65944"

      }

      if (this.form.controls['Password'].value === "" && this.form.controls['AgentId'].value === "") {
        this.PasswordNotFilled = true
        this.AgentIdNotFilled = true
        document.getElementById("agentid").style.border = " 1px solid #f65944"
        document.getElementById("password").style.border = " 1px solid #f65944"
      }

      if (this.form.controls['Password'].value !== "" && this.form.controls['AgentId'].value !== "") {
        this.Loading = true

        if (this.online === true) {

          if (this.isLocalhost) this._ss.environmentApiUrl = environment.HTTPS.api_url

          this._ss.GetCustInfo(this.form.controls['CustomerNumber'].value).subscribe(
            res => {

              let overrideRes
              // if (this.form.controls['CustomerNumber'].value == '20090.3' && this.isLocalhost){
              //   overrideRes = {recordset:[{
              //     "CustNum": "20090.3",
              //     "CustName": "פוגרס test",
              //     "CustServer": "https://foiegras.mobilityltd.net:6001",
              //     "CustERP": "",
              //     "CustNotes": "",
              //     "CustNotes1": "",
              //     "CustDomain": "",
              //     "CustImageDomain": "https://foiegras.mobilityltd.net:6001/assets",
              //     "CustDashbord": "",
              //     "CustVersion": "0.0",
              //     "CustAhuzAnaha": "0",
              //     "CustSeeImages": "0",
              //     "CustSeeImageGeneral": "0",
              //     "CustShowExtraHarot": "0",
              //     "CustBlockParam3": "0",
              //     "CustSeeArizot": "0",
              //     "CustSeePrice": "0",
              //     "CustChangeCss": "0",
              //     "CustChangeCss1": "0",
              //     "CustChangeCss2": "0",
              //     "CustChangeCss3": "0",
              //     "CustChangeCss4": "0",
              //     "CustChangeCss5": "0",
              //     "CustExtra": "",
              //     "CustExtra1": "",
              //     "CustExtra2": "",
              //     "CustExtra3": "",
              //     "CustExtra4": "",
              //     "CustExtra5": "",
              //     "CustIP": "0.0.0.0",
              //     "CustChange2": "1",
              //     "CustChange3": "1",
              //     "CustChange4": "1",
              //     "CustChange5": "1",
              //     "CustChange6": "0",
              //     "CustChange7": "0",
              //     "CustChange8": "0",
              //     "CustChange9": "0",
              //     "CustChange1": "0",
              //     "SeeDeliveryOptions": 0,
              //     "EditProductName": "0",
              //     "EditTeuda": "1",
              //     "SeeProductName": "0",
              //     "SeeBarcode": "1",
              //     "SeeProductId": "1",
              //     "BlueOrRed": "0",
              //     "AnyDesk": "",
              //     "HasMobilityService": 0,
              //     "EditDate": 1,
              //     "ShowProduct": "1",
              //     "InputBarcodeNumeric": "1",
              //     "SkipRequest": "0",
              //     "OrderByInDashboard": "1",
              //     "CheckStockBeforeSend": "0",
              //     "DisplayWithVat": "0",
              //     "Submanagers": "1",
              //     "CopyRemark": "0"
              //   }]}
              // }

              this._ss.CustomerInformation = overrideRes || res
              this._ss.CustomerInformation = this._ss.CustomerInformation.recordset

              if (this._ss.CustomerInformation.length === 0 || this._ss.CustomerInformation === null) {

                alert("מספר חברה לא תקין")
                this.Loading = false

              } else {

                this._ss.CustomerInformation = this._ss.CustomerInformation[0]

                //////////////////
                //////////////////
                this._ss.loginService(this.form.controls['AgentId'].value, this.form.controls['Password'].value).subscribe(
                  res => {

                    this.VerifyUser = res
                    if (this.VerifyUser.recordset.length != 0) {

                      if (this.VerifyUser.recordset[0].Password === this.form.controls['Password'].value) {

                        this._ss.UserNameConnected = this.VerifyUser.recordset[0].UserName
                        this._ss.AgentIdConnected = this.VerifyUser.recordset[0].AgentID

                        if (this.VerifyUser.recordset[0].Logged === "1" && this._ss.CustomerInformation.CustExtra4 === '1') {

                          this.AlreadyLogged = true
                          this.Loading = false
                          
                        } else {

                          localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
                          localStorage.setItem('HasMultipleCompanys', this.VerifyUser.recordset[0].AgentExtra2)
                          localStorage.setItem('UserName', this._ss.UserNameConnected)
                          localStorage.setItem('AgentId', this._ss.AgentIdConnected)
                          localStorage.setItem('SeeTotalPrice', this.VerifyUser.recordset[0].AgentExtra1)
                          localStorage.setItem('OrderStatus', this.VerifyUser.recordset[0].AgentPhoneMobile)
                          localStorage.setItem('Admin', this.VerifyUser.recordset[0].Admin)
                          localStorage.setItem('HasMainGroup', this.VerifyUser.recordset[0].HasMainGroup)
                          localStorage.setItem('IsHistFirst', this.VerifyUser.recordset[0].IsHistFirst)
                          localStorage.setItem('hazaon', this.VerifyUser.recordset[0].hazaon)
                          localStorage.setItem('ordon', this.VerifyUser.recordset[0].ordon)
                          localStorage.setItem('reton', this.VerifyUser.recordset[0].reton)
                          localStorage.setItem('ShowProfit', this.VerifyUser.recordset[0].ShowProfit)
                          localStorage.setItem('AddProduct', this.VerifyUser.recordset[0].AddProduct)
                          localStorage.setItem('CustNum', this.VerifyUser.recordset[0].CustNum)
                          localStorage.setItem('IgnorMinPrice', this.VerifyUser.recordset[0].IgnorMinPrice)
                          localStorage.setItem('Password', this.VerifyUser.recordset[0].Password)


                          this._ss.UpdateUserLoggedConnect({ AgentID: this._ss.AgentIdConnected }).subscribe(
                            res => {

                              this.router.navigate(['home'])

                            }
                          )

                        }

                      } else {
                        this.WrongPassOrName = true
                        this.Loading = false

                      }

                    } else {
                      this.WrongPassOrName = true
                      this.Loading = false

                    }

                  }, err => {
                    this.ServerProblem = true
                    this.Loading = false
                  }
                )
                //////////////////
                //////////////////

              }

            }, err => {
              alert("תקלה בשרת")
              this.ServerProblem = true
              this.Loading = false
            }
          )

        } else {
          alert("אינך מחובר לאינטרנט, אנא בדוק את הגדרות מכשירך")
          this.Loading = false
        }
      }

    }

  };
  //==========================================================================================================================================================>
  public HelpFormOpen(): void {

    this.showHelpForm = true;
    this.showLoginForm = false;
    this.showSuccessBlock = false;
    this.showCallBlock = false;

  }

  public HelpFormClose(): void {

    this.showHelpForm = false;
    this.showLoginForm = true;
    this.showSuccessBlock = false;
    this.showCallBlock = false;

  };

  public showsuccess() {
    this.showSuccessBlock = true
  }

  showHideForm(): void {
    this.showHelpForm = !this.showHelpForm;
  }

  blockType = {
    LoginForm: 'login-form',
    HelpForm: 'help-form',
    SuccessBlock: 'success-block',
    CallBlock: 'call-block'
  };

  showHideBlock(value: string): void {
    this.showLoginForm = false;
    this.showHelpForm = false;
    this.showSuccessBlock = false;
    this.showCallBlock = false;

    switch (value) {
      case this.blockType.LoginForm:
        this.showLoginForm = true;
        break;

      case this.blockType.HelpForm:
        this.showHelpForm = true;
        break;

      case this.blockType.SuccessBlock:
        this.showSuccessBlock = true;
        break;

      case this.blockType.CallBlock:
        this.showCallBlock = true;
        break;
    }
  }


  //==========================================================================================================================================================>
  public MoveToPrivacy() {
    this.router.navigate(['privacy'])
  }

}

