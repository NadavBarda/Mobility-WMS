import { Component, OnInit,OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { compress, decompress } from 'lz-string';
import { NgUpdateService } from 'src/app/services/ng-update.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit,OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _update: NgUpdateService, public _router:Router) { }

  public form = this._fb.group({
    Client_Name: ["", Validators.required],
    Product_Name: ["", Validators.required],
    Amount: ["", Validators.required],
    Arizot: ["", Validators.required],
    OrderBy: ["", Validators.required],
    OrderByProducts: ["", Validators.required],
    HearaForOrder: ["", Validators.required],
    Anaha: ["", Validators.required],
    Ahozim: ["", Validators.required],
    TotalPrecentAllOrderSum: ["", Validators.required],
    OrderType: ["", Validators.required],
    OrderTypeBack: ["", Validators.required],
    HearaForOrderProduct: ["", Validators.required],
    AspakaDateForOrder: ["", Validators.required],
    bonus: ["", Validators.required],
    MahlakotType: ["", Validators.required],
    DisCodeForm: ["", Validators.required],
    RefreshCodeForm: ["", Validators.required],
    ChangeCustNum: ["", Validators.required],
    ChangeCustNumCode: ["", Validators.required],

  }
  )

  public online
  public DocsType
  public GroupName
  public AllClients = null
  public AllClientsMatch
  public AllClientsSerach
  public ShowOptions = true

  public Date
  public DateUpdate = new Date()

  public UpdateSystem = false


  public datedate = ""
  public datetime = "לא מעודכן"

  // public version = "V612"

  public Loading = false

  public DisconnectPop = false

  public Status = "...שולח תעודות"
  public StatusTwo = null
  public HasMultipleCompanys
  public Spec

  public LoggoutPop = false
  public Admin

  public Doh = false

  public ChangeCustNum = false

  public resa
  public erra

  public CustomerInformation

  public Privacy = false

  public shouldShowMessagesInsteadOfButtons = true

  document = document



  ngOnInit(): void {

    //TODO Check if webview supports
    if (!(location && window.location?.href && window.location.href.split(':')[0] == 'http') && !this._ss.isLocalhost) this._update.checkNewVersion()

    this._ss.CompanyName = null
    this._ss.CompanyNum = null

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
        this.CustomerInformation = this._ss.CustomerInformation
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if (this._ss.CustomerInformation?.SpecificCompanyVersion === '1'){

      const root:HTMLElement = document.querySelector(':root')

      if (root){
        root.style.setProperty('--main-color', '#4040fb')
        root.style.setProperty('--main-color-alpha', '#4545ff70')
        root.style.setProperty('--secondary-color', '#fff')
      }
    }

    if (localStorage.getItem("Admin") !== null) {

      this.Admin = localStorage.getItem("Admin")

    }

    if (localStorage.getItem("res") !== null) {

      this.resa = localStorage.getItem("res")
      this.resa = JSON.parse(this.resa)

    }

    if (localStorage.getItem("err") !== null) {

      this.erra = localStorage.getItem("err")
      this.erra = JSON.parse(this.erra)

    }

    this.online = window.navigator.onLine;

    // if (this.CustomerInformation?.CustNum == '19998' || this._ss.CustomerInformation?.CustNum == '19998'){
    //   localStorage.clear()
    //   alert('חברה חסומה')
    //   location.reload()
    // }

    console.log(this._ss.CustomerInformation?.CustNum);

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')

      if (localStorage.getItem("AllClients") !== null) {

        this.AllClients = decompress(localStorage.getItem('AllClients'))
        this.AllClients = JSON.parse(this.AllClients)

      }

      this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

      if (this.HasMultipleCompanys === "2") {

        this._ss.AllClientsHold = null

      }

      window.scrollTo(0, 0);

      if (!this._ss.CustomerInformation.CustNum){
        this.router.navigate(['login'])
      }

      if (localStorage.getItem("lastupdate") !== null) {
        this.Date = localStorage.getItem("lastupdate")
        this.Date = JSON.parse(this.Date)
        this.datedate = this.Date.toString().slice(0, 10)
        this.datetime = this.Date.toString().slice(11, 20)
        if (this.Date.toString().slice(0, 10) !== this.DateUpdate.toISOString().toString().slice(0, 10)) {

          this.updateCustomerInformation()
          this.getUserInfo()

          this.ShowOptions = false
          this._ss.GetGroups().subscribe(
            res => {
              this.GroupName = res
              this.GroupName = this.GroupName.recordset

              if (this.GroupName !== null && this.GroupName !== undefined && res !== "RequestError" && res !== "ConnectionError") {
                localStorage.setItem("GroupName", JSON.stringify(this.GroupName))

                this._ss.GetAllClients().subscribe(
                  res => {

                    this.AllClients = res
                    this.AllClients = this.AllClients.recordset

                    if (this.AllClients !== null && this.AllClients !== undefined && res !== "RequestError" && res !== "ConnectionError") {
                      // localStorage.removeItem("AllProducts")
                      // localStorage.removeItem("AllDocTypesSave")
                      // localStorage.removeItem("ShirionProducts")
                      // localStorage.removeItem("AllProductsPricess")
                      // localStorage.removeItem("SpecPriceSs")
                      localStorage.setItem("Updating", "true")
                      // localStorage.removeItem("DailyOrder")
                      localStorage.removeItem("refresh")
                      localStorage.removeItem("SaveMainGroups")
                      localStorage.removeItem("AllSavedMahlakot")

                      localStorage.setItem('AllClients', compress(JSON.stringify(this.AllClients)));
                      localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
                      setTimeout(() => {
                        this.ShowOptions = true
                      }, 1000);
                    } else {

                      localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
                      alert("לא התקבלו לקוחות חדשים, ישנה תקלה בשרת")
                      setTimeout(() => {
                        this.ShowOptions = true
                      }, 1000);
                    }





                  }, err => {
                    localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
                    alert("לא התקבלו לקוחות חדשים, ישנה תקלה בשרת")

                    setTimeout(() => {
                      this.ShowOptions = true
                    }, 1000);
                  }
                )

              } else {
                localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
                alert("לא התקבלו מחלקות חדשות, ישנה תקלה בשרת");
                this.ShowOptions = true
              }


            }, err => {
              localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
              alert("לא התקבלו מחלקות חדשות, ישנה תקלה בשרת");
              this.ShowOptions = true

            }
          )


        }
      } else {

        this.updateCustomerInformation()
        this.getUserInfo()

        this.ShowOptions = false
        this._ss.GetGroups().subscribe(
          res => {
            this.GroupName = res
            this.GroupName = this.GroupName.recordset

            if (this.GroupName !== null && this.GroupName !== undefined && res !== "RequestError" && res !== "ConnectionError") {
              localStorage.setItem("GroupName", JSON.stringify(this.GroupName))


              this._ss.GetAllClients().subscribe(
                res => {

                  this.AllClients = res
                  this.AllClients = this.AllClients.recordset

                  if (this.AllClients !== null && this.AllClients !== undefined && res !== "RequestError" && res !== "ConnectionError") {
                    //  localStorage.removeItem("AllProducts")
                    //  localStorage.removeItem("AllDocTypesSave")
                    //  localStorage.removeItem("ShirionProducts")
                    //  localStorage.removeItem("AllProductsPricess")
                    //  localStorage.removeItem("SpecPriceSs")
                    localStorage.setItem("Updating", "true")
                    //  localStorage.removeItem("DailyOrder")
                    localStorage.removeItem("refresh")
                    localStorage.removeItem("SaveMainGroups")
                    localStorage.removeItem("AllSavedMahlakot")

                    localStorage.setItem('AllClients', compress(JSON.stringify(this.AllClients)));
                    localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))

                    setTimeout(() => {
                      this.ShowOptions = true
                    }, 1000);
                  } else {

                    localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
                    alert("לא התקבלו לקוחות חדשים, ישנה תקלה בשרת")
                    setTimeout(() => {
                      this.ShowOptions = true
                    }, 1000);
                  }

                }, err => {
                  localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
                  alert("לא התקבלו לקוחות חדשים, ישנה תקלה בשרת")

                  setTimeout(() => {
                    this.ShowOptions = true
                  }, 1000);
                }
              )

            } else {
              localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
              alert("לא התקבלו מחלקות חדשות, ישנה תקלה בשרת");
              this.ShowOptions = true
            }


          }, err => {
            localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
            alert("לא התקבלו מחלקות חדשות, ישנה תקלה בשרת");
            this.ShowOptions = true

          }
        )


      }

    } else {
      localStorage.clear()
      this.router.navigate(['login'])
    }


  }

  ngOnDestroy(): void {

  }

  changeAdminStatus(string:string){
    localStorage.setItem("Admin", string)
    this.Admin = string
  }

  deleteAndReload(){
    localStorage.clear()
    location.reload()
  }

  updateCustomerInformation(){
    this._ss.GetCustInfo(this._ss.CustomerInformation.CustNum).subscribe({
      next:(res:any)=>{
        console.log('got custinfo');
        const custinfo = res.recordset
        if (custinfo?.length){
          this._ss.CustomerInformation = custinfo[0]
          localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
        }
      }
    })
  }

  getUserInfo(){
    const username = localStorage.getItem('AgentId')
    const password = localStorage.getItem('Password')

    if (username && password){
      this._ss.loginService(username,password).subscribe({next:(res:any)=>{
        if (res.recordset && !res.recordset.length){
          localStorage.clear()
          location.reload()
        }
      }})
    }
  }

  handleGetAllClients(){
    this._ss.GetAllClients().subscribe({next:
      (res:any) => {


        if (res && res !== "RequestError" && res !== "ConnectionError") {

          this.AllClients = res.recordset

          //  localStorage.removeItem("AllProducts")
          //  localStorage.removeItem("AllDocTypesSave")
          //  localStorage.removeItem("ShirionProducts")
          //  localStorage.removeItem("AllProductsPricess")
          //  localStorage.removeItem("SpecPriceSs")
          localStorage.setItem("Updating", "true")
          //  localStorage.removeItem("DailyOrder")
          localStorage.removeItem("refresh")
          localStorage.removeItem("SaveMainGroups")
          localStorage.removeItem("AllSavedMahlakot")

          localStorage.setItem('AllClients', compress(JSON.stringify(this.AllClients)));
          localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))

          setTimeout(() => {
            this.ShowOptions = true
          }, 1000);
        } else {

          localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
          alert("לא התקבלו לקוחות חדשים, ישנה תקלה בשרת")
          setTimeout(() => {
            this.ShowOptions = true
          }, 1000);
        }

      },error: err => {
        localStorage.setItem("lastupdate", JSON.stringify(this.DateUpdate.toISOString()))
        alert("לא התקבלו לקוחות חדשים, ישנה תקלה בשרת")

        setTimeout(() => {
          this.ShowOptions = true
        }, 1000);
      }
    })
  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public ChangeCustNumFun() {

    const changeNumValue = this.form.controls['ChangeCustNumCode'].value
    const customCode = this._ss.CustomerInformation.CustomLogoutCode

    if (!changeNumValue || changeNumValue === '0') return


    if ( customCode !== '0' && changeNumValue === '8491' && customCode !== '8491') return

    if ( changeNumValue.toLowerCase() === (customCode || '8491')) {

        this.Loading = true

        this._ss.GetCustInfo(this.form.controls['ChangeCustNum'].value).subscribe(
        res => {

          this.Loading = false

          this._ss.CustomerInformation = res
          this._ss.CustomerInformation = this._ss.CustomerInformation.recordset

          if (this._ss.CustomerInformation.length === 0 || res == "RequestError" || res === "ConnectionError") {

            this._ss.CustomerInformation = this.CustomerInformation

            alert("קוד או מספר חברה לא תקין")

          } else {

            this._ss.CustomerInformation = this._ss.CustomerInformation[0]
            localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
            this.form.reset()
            alert("בוצע בהצלחה" + "-" + this._ss.CustomerInformation.CustNum)
          }

        }, err => {
          this.Loading = false
          alert("ישנה תקלה בשרת")
        }

        )


    } else {
      alert("קוד או מספר חברה לא תקין")
    }

  }

  //==========================================================================================================================================================>

  public DisconnectAndMoveToLogin() {

    this.DisconnectPop = true

  }

  public HelpDisconnect

  public YesDisconnect() {

    this.Loading = true

    if (this.online === true) {

      this.LoggoutPop = true

      this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
        next:res => {

        this._ss.loginServiceDisconnected(this._ss.AgentIdConnected).subscribe(
          (res:any) => {

            this.HelpDisconnect = res.recordset
            // this.HelpDisconnect = this.HelpDisconnect.recordset

            if (this.HelpDisconnect.length === 0 || this.HelpDisconnect === null || this.HelpDisconnect === undefined || this.HelpDisconnect[0].Logged === "1" || res === "RequestError" || res === "ConnectionError") {
              alert("אין אפשרות להתנתק, ישנה תקלה בשרת")
              this.Loading = false
              this.LoggoutPop = false
              this.DisconnectPop = false
            } else {

              localStorage.clear()
              setTimeout(() => {
                window.location.reload();
              }, 2500);

            }
          }
        )


      }
    ,
      error:err => {
        alert("אין אפשרות להתנתק, ישנה תקלה בשרת")
        this.Loading = false
        this.LoggoutPop = false
        this.DisconnectPop = false
      }
    })

    } else {
      this.Loading = false
      this.LoggoutPop = false
      alert("אין חיבור לרשת בכדי להתנתק")
      this.DisconnectPop = false
    }
  }

  public NoDisconnect() {
    this.DisconnectPop = false
  }


  //==========================================================================================================================================================>

  public MoveAdmin() {
    this.router.navigate(['admin'])
  }

  public DisCode = false

  public DisCodeFun() {

    if (this.numberOfTimesPressed > 6){
      localStorage.clear()
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      return
    }


    const disCodeValue = this.form.controls['DisCodeForm'].value
    const customCode = this._ss.CustomerInformation.CustomLogoutCode

    if (!disCodeValue || disCodeValue === '0') return

    if (customCode && customCode !== '0' && disCodeValue === '8491' && customCode !== '8491') return

    if (disCodeValue.toLowerCase() === customCode || disCodeValue.toLowerCase() === '8491') {

      this.Loading = true
      this.DisCode = false

    if (this.online === true) {

      this.LoggoutPop = true

      this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
        next:res => {

        this._ss.loginServiceDisconnected(this._ss.AgentIdConnected).subscribe(
          (res:any) => {

            this.HelpDisconnect = res.recordset
            // this.HelpDisconnect = this.HelpDisconnect.recordset

            if (this.HelpDisconnect.length === 0 || this.HelpDisconnect === null || this.HelpDisconnect === undefined || this.HelpDisconnect[0].Logged === "1" || res === "RequestError" || res === "ConnectionError") {
              alert("אין אפשרות להתנתק, ישנה תקלה בשרת")
              this.Loading = false
              this.LoggoutPop = false
              this.DisconnectPop = false
            } else {

              localStorage.clear()
              setTimeout(() => {
                window.location.reload();
              }, 2500);

            }
          }
        )


      }
    ,
      error:err => {
        alert("אין אפשרות להתנתק, ישנה תקלה בשרת")
        this.Loading = false
        this.LoggoutPop = false
        this.DisconnectPop = false
      }
    })

    } else {
      this.Loading = false
      this.LoggoutPop = false
      alert("אין חיבור לרשת בכדי להתנתק")
      this.DisconnectPop = false
    }

    }

  }
  //==========================================================================================================================================================>

  public RefreshCode = false

  handleOpenRefreshPopup(){
    this.RefreshCode = true

    setTimeout(() => {

      if (this._ss.isLocalhost){
        this.form.controls['RefreshCodeForm'].value === '148491'
      }

      const input = document.getElementById('refresh')

      if (input){
        input.focus()
      }
    }, 0);
  }

  public RefreshCodeFun() {

    if (this.form.controls['RefreshCodeForm'].value === '148491') {

      if (this._ss.burgerMenu)this.showHideMenu(false)


      this.Loading = true

      this.RefreshCode = false

      this._ss.GetCustInfo(this._ss.CustomerInformation.CustNum).subscribe(
        res => {

          this.Loading = false

          this._ss.CustomerInformation = res
          this._ss.CustomerInformation = this._ss.CustomerInformation.recordset

          if (this._ss.CustomerInformation.length === 0) {

          } else {
            this._ss.CustomerInformation = this._ss.CustomerInformation[0]
            localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
          }

        }, err => {
          this.Loading = false
          alert("ישנה תקלה בשרת")
        }

      )
    }
  }
  //==========================================================================================================================================================>

  public HasMultiplleCompanysPop = false
  public ShowCompanys

   MoveToClients() {

    this.ShowOptions = false

    setTimeout(async () => {

      this.online = window.navigator.onLine;

      this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

      if (this.HasMultipleCompanys === "2" && this.online === true) {

        this.HasMultiplleCompanysPop = true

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

      } else {

        if (this.HasMultipleCompanys === "2") {

          if (localStorage.getItem("ShowCompanys") !== null) {

            this.ShowCompanys = localStorage.getItem('ShowCompanys')
            this.ShowCompanys = JSON.parse(this.ShowCompanys)

            this.HasMultiplleCompanysPop = true
          }

        } else {
          this.Loading = true
          if (this._ss.CustomerInformation.RefreshClients === '1'){
            await new Promise<void>((resolve,reject)=>{
              resolve()
            })
          }
          this.router.navigate(['clients'])
        }



      }

    }, 50);

  }

  public NoChoose() {

    this.HasMultiplleCompanysPop = false

    this.ShowOptions = true

  }

  public CompanyChoosen(Company, Name) {

    this._ss.CompanyName = Name

    this._ss.CompanyNum = Company

    this.ShowOptions = true

    this._ss.AllClientsTwoCompanys = []

    for (let x = 0; x < this.AllClients.length; x++) {

      if (this.AllClients[x].company === Company) {
        this._ss.AllClientsTwoCompanys.push(this.AllClients[x])
      }

    }

    setTimeout(() => {
      //refreshclients
      this.router.navigate(['clients'])

    }, 100);

  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public MoveToDohot() {

    if (localStorage.getItem('Updating') === null) {
      this.Loading = true
      this.router.navigate(['dohot'])
    } else {
      this._ss.isMovingToDohot = true;
      this.MoveToClients()
    }


  }

  public MoveToDailyReport() {

    if (localStorage.getItem('Updating') === null) {
      this.Loading = true
      this.router.navigate(['dailyreport'])
    } else {
      this.MoveToClients()
    }



  }
  //==========================================================================================================================================================>
  public UpdateDb() {
    this.UpdateSystem = true
    if (this._ss.burgerMenu)this.showHideMenu(false)
  }

  public YesUpdate() {

    localStorage.removeItem("lastupdate")
    localStorage.setItem("ManualUpdate", "true")

    window.location.reload()
  }

  public NoUpdate() {
    this.UpdateSystem = false
  }


  numberOfTimesPressed = 0;
  handleSecretDisconnect(){
    if (this.numberOfTimesPressed < 6){
      this.numberOfTimesPressed++
    } else {
      this.DisCode = true
    }

  }


  // downloadImage(src,filename){
  //   const image = new Image();
  //   image.crossOrigin = 'Anonymous';

  //   image.onload = function(){

  //     const canvas = document.createElement('canvas'),
  //     context = canvas.getContext('2d');

  //     canvas.height = this['naturalHeight'];
  //     canvas.width = this['naturalWidth'];
  //     context.drawImage((this as HTMLImageElement), 0, 0);
  //     const dataURL = canvas.toDataURL('image/jpeg'),
  //           a = document.createElement('a')
  //     a.href = dataURL
  //     a.download = filename+'.jpg'
  //     document.body.appendChild(a)
  //     a.click()
  //     document.body.removeChild(a)
  //  };

  //  image.src = src;
  // }


  showHideMenu(value: boolean): void {
    this._ss.openMenuAndAnimateButton(document.querySelector('.hamburger-button'))

    // this._ss.burgerMenu = value;

    // if (value) {
    //   this._ss.headerRelative = value;
    //   this._ss.burgerMenuNoScroll = value;
    // } else {
    //   setTimeout(() => {
    //     this._ss.headerRelative = value;
    //     this._ss.burgerMenuNoScroll = value;
    //   }, 1000);
    // }
  }


  showLogoutPopup = false;



  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }

  //!!!!!!!!!!!!!!!!!!!
}
//!!!!!!!!!!!!!!!!!!!
