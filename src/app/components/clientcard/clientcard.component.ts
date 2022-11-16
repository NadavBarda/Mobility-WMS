import { Component, OnDestroy, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { Subject, Subscription, takeUntil } from 'rxjs';

@Component({
  selector: 'app-clientcard',
  templateUrl: './clientcard.component.html',
  styleUrls: ['./clientcard.component.css']
})
export class ClientcardComponent implements OnInit,OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  public OneClientInfo = this._ss.OneClientInfo
  public ForLenghtError
  public LoadingHovot = true
  public TeudotPerClient = []
  public ChecksShow
  public Admin
  public AllHovotHeaders
  public online
  public ShowContacts = false
  addressToShow
  custExtraArray = []
  isNotPartOfPopup = location.pathname.includes('clientcard')

  hovot$:Subscription
  timeoutID:number
  hovotStatus

  receipts = []
  receiptsPopupOpen = false

  destroy$ = new Subject<void>()

  ngOnInit(): void {



    this.online = window.navigator.onLine;

    if (localStorage.getItem("Admin") !== null) {
      this.Admin = localStorage.getItem("Admin")
    }

    window.scrollTo(0, 0);

    this.form = this._fb.group({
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
    })

    console.log(this.OneClientInfo)

    if (this._ss.OneClientInfo === null) {
      this.router.navigate(['clients'])
    } else {

      this.addressToShow = this.OneClientInfo.CE5 == "AA" ? this.OneClientInfo.CE1 : `${this.OneClientInfo.Address}, ${this.OneClientInfo.CustCity}`

      this.custExtraArray = [this.OneClientInfo.CE1, this.OneClientInfo.CE2, this.OneClientInfo.CE3, this.OneClientInfo.CE4, this.OneClientInfo.CE5].filter(ce => ce)

      if (!this.isNotPartOfPopup) this.custExtraArray = []

      if (this._ss.OneClientInfoDebt === null) {

        this.timeoutID = window.setTimeout(() => {
          this.hovot$.unsubscribe()
          if (localStorage.getItem('AllHovotHeaders') !== null) {
            this.AllHovotHeaders = decompress(localStorage.getItem('AllHovotHeaders'))
            this.AllHovotHeaders = JSON.parse(this.AllHovotHeaders)

            this._ss.OneClientInfoDebt = []

            for (let x = 0; x < this.AllHovotHeaders.length; x++) {
              if (this.AllHovotHeaders[x].DebtCustCode === this.OneClientInfo.ClientId && this.AllHovotHeaders[x].Company === this.OneClientInfo.company) {

                this._ss.OneClientInfoDebt.push(this.AllHovotHeaders[x])

              }
            }

            // alert("ישנה תקלת תקשורת, לא ניתן להביא חובות");

            this.hovotStatus = "לא ניתן להביא חובות חדשים בשל תקלת תקשורת"

            // this.LoadingHovot = true

            if (this._ss.AutoMoveHovot === 1) {
              this.router.navigate(['clienthovot'])
            }
          }else {
            this.hovotStatus = "ישנה תקלת תקשורת, לא ניתן לראות חובות"
          }
          this.LoadingHovot = true
        }, 15000);

        if (localStorage.getItem('AllHovotHeaders') !== null && this.online === false) {
          clearTimeout(this.timeoutID)
          this.AllHovotHeaders = decompress(localStorage.getItem('AllHovotHeaders'))
          this.AllHovotHeaders = JSON.parse(this.AllHovotHeaders)

          this._ss.OneClientInfoDebt = []

          for (let x = 0; x < this.AllHovotHeaders.length; x++) {
            if (this.AllHovotHeaders[x].DebtCustCode === this.OneClientInfo.ClientId && this.AllHovotHeaders[x].Company === this.OneClientInfo.company) {

              this._ss.OneClientInfoDebt.push(this.AllHovotHeaders[x])

            }
          }

          this.hovotStatus = "לא ניתן להביא חובות חדשים בשל תקלת תקשורת"


          if (this._ss.AutoMoveHovot === 1) {
            this.router.navigate(['clienthovot'])
          }

        } else {

          this.LoadingHovot = false

          this.hovot$ = this._ss.GetOneClientInfoDebt(this.OneClientInfo.ClientId).pipe(takeUntil(this.destroy$)).subscribe(
            res => {
              clearTimeout(this.timeoutID)
              this._ss.OneClientInfoDebt = res
              this._ss.OneClientInfoDebt = this._ss.OneClientInfoDebt.recordset
              this.LoadingHovot = true

              if (this._ss.AutoMoveHovot === 1) {
                this.router.navigate(['clienthovot'])
              }
            }, err => {
              clearTimeout(this.timeoutID)
              if (localStorage.getItem('AllHovotHeaders') !== null) {
              clearTimeout(this.timeoutID)
                this.AllHovotHeaders = decompress(localStorage.getItem('AllHovotHeaders'))
                this.AllHovotHeaders = JSON.parse(this.AllHovotHeaders)

                this._ss.OneClientInfoDebt = []

                for (let x = 0; x < this.AllHovotHeaders.length; x++) {
                  if (this.AllHovotHeaders[x].DebtCustCode === this.OneClientInfo.ClientId && this.AllHovotHeaders[x].Company === this.OneClientInfo.company) {

                    this._ss.OneClientInfoDebt.push(this.AllHovotHeaders[x])

                  }
                }

                this.hovotStatus = "לא ניתן להביא חובות חדשים בשל תקלת תקשורת"

                if (this._ss.AutoMoveHovot === 1) {
                  this.router.navigate(['clienthovot'])
                }
              } else {
                this.hovotStatus = "ישנה תקלת תקשורת, לא ניתן לראות חובות"
              }
              this.LoadingHovot = true
              // this.router.navigate(['clients'])
            }
          )
        }

      }
      if (this._ss.CustomerInformation.CustGetInfoWhenEnter !== '1' && this.isNotPartOfPopup) {



        this._ss.getReceiptsFiltered(this.OneClientInfo.ClientId,this._ss.AgentIdConnected,this.OneClientInfo.company).pipe(takeUntil(this.destroy$)).subscribe({next:(res:any)=>{
          if (typeof res === 'string'){
            console.log('receipts error');
            console.log({res});
            return
          }

          this.receipts = this._ss.receipts = res.recordset

        }})


        if (this._ss.AllOrdersDetailsClient === null) {
          this._ss.GetAllTeudot().pipe(takeUntil(this.destroy$)).subscribe(
            res => {

              this.ForLenghtError = res
              this._ss.AllOrdersDetailsClient = this.ForLenghtError.recordset
              if (this._ss.AllOrdersDetailsClient !== null && this._ss.AllOrdersDetailsClient !== undefined && this._ss.AllOrdersDetailsClient.length !== 0) {
                for (let x = 0; x < this._ss.AllOrdersDetailsClient.length; x++) {
                  if (this._ss.AllOrdersDetailsClient[x].Client_Id === this._ss.OneClientInfo.ClientId) {
                    let data = this.TeudotPerClient.find(ob => ob.TeudaNum === this._ss.AllOrdersDetailsClient[x].TeudaNum);
                    if (data === undefined) {
                      this.TeudotPerClient.push(this._ss.AllOrdersDetailsClient[x])
                    }
                  }
                }
              }
              this._ss.TeudotPerClient = this.TeudotPerClient
            }, err => {
              // alert( "ישנה תקלה בשרת, לא התקבלו תעודות לקוח");
              // this.router.navigate(['clients'])
            }
          )
        } else {

          if (this._ss.AllOrdersDetailsClient !== null && this._ss.AllOrdersDetailsClient !== undefined && this._ss.AllOrdersDetailsClient.length !== 0) {
            for (let x = 0; x < this._ss.AllOrdersDetailsClient.length; x++) {
              if (this._ss.AllOrdersDetailsClient[x].Client_Id === this._ss.OneClientInfo.ClientId) {
                let data = this.TeudotPerClient.find(ob => ob.TeudaNum === this._ss.AllOrdersDetailsClient[x].TeudaNum);
                if (data === undefined) {
                  this.TeudotPerClient.push(this._ss.AllOrdersDetailsClient[x])
                }
              }
            }
          }
          this._ss.TeudotPerClient = this.TeudotPerClient
        }
      }
    }

  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()

    if (typeof this.timeoutID == 'number'){
      clearTimeout(this.timeoutID)
    }
  }

  //==========================================================================================================================================================>
  //NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS

  public handleBackButton() {

    this._ss.OneClientInfoDebt = null;

    history.back()

      // if (this._ss.BackFromClientCard === false) {

      //   this.router.navigate(['clients'])

      // } else {

      //   this.router.navigate(['products'])

      // }


  }

  public MoveMismachim() {
    this.router.navigate(['mismachim'])
  }

  public MoveNewBizoim() {
    this.router.navigate(['bizoimlekohotyear'])
    this._ss.ParamBitzoimClientCard = this._ss.OneClientInfo.ClientId
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public MoveToClientActiv() {

    if (this._ss.CustomerInformation.CustChange1 === '1') {
      this.router.navigate(['clientactiv2'])
    } else if (this._ss.CustomerInformation.CustChange1 === '2') {
      this.router.navigate(['clientactiv3'])
    } else {
      this.router.navigate(['clientactiv'])
    }

  }

  public MoveToReports() {

    this.router.navigate(['clientreports'])
  }

  public MoveToClientTeudot() {

    this.router.navigate(['clientteudot'])

  }

  public MoveToClientHovot() {

    this.router.navigate(['clienthovot'])

  }


  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public MoveToProductsAzmana() {

    this._ss.SpecPriceSs = null
    this._ss.MivzaA = null

    this._ss.DocTypeName = "הזמנה"
    this._ss.DocType = 11
    this._ss.DocTypeShrion = 0

    this.router.navigate(['products'])
  }

  //==========================================================================================================================================================>

  public MoveToProductsAhzara() {

    this._ss.SpecPriceSs = null
    this._ss.MivzaA = null

    this._ss.DocTypeName = "ת.החזרה"
    this._ss.DocType = 74
    this._ss.DocTypeShrion = 0

    this.router.navigate(['products'])
  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public HelpChecksShow = 0
  public GetOpenChecks() {

    if (this.HelpChecksShow === 0) {

      this._ss.GetAllOpenChecksPerClient().subscribe(
        res => {

          this.ChecksShow = res
          this.ChecksShow = this.ChecksShow.recordset
          this.HelpChecksShow = 1

        }, err => {
          alert("ישנה תקלה בשרת");
          this.router.navigate(['clients'])
        }
      )

    }

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  profileButtonTypes = {
    Refresh: 'refresh',
    Revert: 'revert',
    Shop: 'shop'
  };
  isRefreshActive = false;
  isRevertActive = false;
  isShopActive = false;
  showRejectBlock = false;
  showDebtTable = false;
  showPopup = false;
  showReports = false;
  showAttentionPopup = false;
  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerRelative = false;

  activeProfileButton(type: string): void {
    this.isRefreshActive = false;
    this.isRevertActive = false;
    this.isShopActive = false;

    switch (type) {
      case this.profileButtonTypes.Refresh:
        this.isRefreshActive = true;
        this.showReports = true;
        break;

      case this.profileButtonTypes.Revert:
        this.isRevertActive = true;
        break;

      case this.profileButtonTypes.Shop:
        this.isShopActive = true;
        break;
    }
  }

  showHideDebtTable(): void {
    this.showDebtTable = true;
  }

  showHideReject(): void {

    if (this.showRejectBlock === true) {
      this.showRejectBlock = false;
    } else {
      this.showRejectBlock = true;
      this.GetOpenChecks()
    }

  }

  showHidePopup(value: boolean): void {
    this.showPopup = value;
  }

  showHideAttentionPopup(value: boolean): void {
    this.showAttentionPopup = value;
  }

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

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

}

//==========================================================================================================================================================>
//==========================================================================================================================================================>