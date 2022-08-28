import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-clienthovot',
  templateUrl: './clienthovot.component.html',
  styleUrls: ['./clienthovot.component.css']
})
export class ClienthovotComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  public showPopup = false
  public OneClientInfo = this._ss.OneClientInfo
  public OneClientInfoDebt = this._ss.OneClientInfoDebt
  public DebtArray = []
  public TotalSumDebtChecked = 0
  public Loading1 = false
  public windowWidth

  public LoadingHov = false
  // public Admin

  longestTeudaNum = 0


  ngOnInit(): void {

    window.scrollTo(0, 0);

    // if (localStorage.getItem("Admin") !== null) {
    //   this.Admin = localStorage.getItem("Admin")
    // }

    this.windowWidth = window.innerWidth;

    if (this._ss.OneClientInfo === null) {
      this.router.navigate(['clients'])
    }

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
      Date: ["", Validators.required],

    }
    )

    this._ss.AutoMoveHovot = 0

    for (let x = 0; x < this._ss.OneClientInfoDebt.length; x++) {
      this._ss.OneClientInfoDebt[x].rownum = x + 1
    }

    this.longestTeudaNum = Math.max(...this.OneClientInfoDebt.map(debt=>debt.DebtDocNum.length))

    // if(this._ss.OneClientInfoDebt === null){
    //   this.Loading1 = true
    // this._ss.GetOneClientInfoDebt(this.OneClientInfo.ClientId).subscribe(
    //   res=>{

    //     this._ss.OneClientInfoDebt= res
    //     this._ss.OneClientInfoDebt = this._ss.OneClientInfoDebt.recordset
    //     this.OneClientInfoDebt = this._ss.OneClientInfoDebt
    //     this.Loading1 = false
    //   },err=>{alert("ישנה תקלה בשרת");
    //   this.router.navigate(['clientcard'])
    //     }
    //   )
    // }

  }


  //==========================================================================================================================================================>

  public BackToClientCard() {

    this.router.navigate(['clientcard'])

  }

  //==========================================================================================================================================================>
  public ChosenTeuda = null

  public MoveToHovEach(DocNum, i) {

    this._ss.currentlyChosenDebt = this._ss.OneClientInfoDebt[i]

    this.LoadingHov = true

    window.scrollTo(0, 0);
    this.ChosenTeuda = DocNum
    this.Loading1 = true

    this._ss.SeeOneHovTeudaService(this.OneClientInfo.ClientId, DocNum).subscribe(
      res => {

        this._ss.EachClientEachHov = res
        this._ss.EachClientEachHov = this._ss.EachClientEachHov.recordset

        this.router.navigate(['clienthovoteach'])

      }, err => {
        alert("ישנה תקלה בשרת");
        this.router.navigate(['clientcard'])
      }
    )
  }
  //==========================================================================================================================================================>
  public ClosePopUpSend() {

    this.showPopup = false

  }

  public SendToEmailAsk() {

    this.showPopup = true

  }

  public DateChange() {

    this.DebtArray = []

    this.OneClientInfoDebt = []

    this.TotalSumDebtChecked = 0


    setTimeout(() => {

      for (let x = 0; x < this._ss.OneClientInfoDebt.length; x++) {
        if (this.form.controls['Date'].value === this._ss.OneClientInfoDebt[x].DebtDocCreateDate.toString().slice(0, 10)) {
          this.OneClientInfoDebt.push(this._ss.OneClientInfoDebt[x])

        }

      }

    }, 100);


  }

  public AllDebt() {

    this.OneClientInfoDebt = this._ss.OneClientInfoDebt

  }
  //==========================================================================================================================================================>

  public DebtChecked(DebtDocNum, DebtDocOpenToPay) {

    let data = this.DebtArray.find(ob => ob.DebtDocNum === DebtDocNum);

    if (data !== undefined) {

      this.DebtArray.splice(this.DebtArray.indexOf(this.DebtArray.find(ob => ob.DebtDocNum === DebtDocNum)), 1);

      document.getElementById('hov' + DebtDocNum).style.color = "black"

      this.TotalSumDebtChecked = 0
      for (let x = 0; x < this.DebtArray.length; x++) {
        this.TotalSumDebtChecked += this.DebtArray[x].DebtDocOpenToPay
      }

    } else {
      this.TotalSumDebtChecked = 0
      document.getElementById('hov' + DebtDocNum).style.color = "#F65944"

      this.DebtArray.push({ DebtDocNum: DebtDocNum, DebtDocOpenToPay: DebtDocOpenToPay })
      for (let x = 0; x < this.DebtArray.length; x++) {
        this.TotalSumDebtChecked += this.DebtArray[x].DebtDocOpenToPay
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
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>


  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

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
    this.showRejectBlock = !this.showRejectBlock;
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

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

}
