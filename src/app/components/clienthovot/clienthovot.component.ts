import { Component, OnInit,OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import {  FormBuilder } from '@angular/forms';
import { OneClientInfoDebt } from 'src/app/Interfaces/one-client-info-debt';
import { Subject, takeUntil } from 'rxjs';
import { decompress } from 'lz-string';

interface OCIDWithRowNum extends OneClientInfoDebt{
  rownum?:number
}

@Component({
  selector: 'app-clienthovot',
  templateUrl: './clienthovot.component.html',
  styleUrls: ['./clienthovot.component.scss']
})
export class ClienthovotComponent implements OnInit,OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  form = this._fb.group({
    CreateMonth: [null],
    DueMonth: [null],

  })

  public showPopup = false
  public OneClientInfo = this._ss.OneClientInfo
  public OneClientInfoDebt:OCIDWithRowNum[] = this._ss.OneClientInfoDebt
  public DebtArray = []
  public TotalSumDebtChecked = 0
  public Loading1 = false
  public windowWidth

  public LoadingHov = false

  longestTeudaNum = 0

  Months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]

  destroy$ = new Subject<void>()

  document = document

  history = history

  AllHovotHeaders


  ngOnInit(): void {

    window.scrollTo(0, 0);

    this.windowWidth = window.innerWidth;

    if (this._ss.OneClientInfo === null) {
      this.router.navigate(['clients'])
    }

    console.log({oneClientInfo:this._ss.OneClientInfo,OneClientInfoDebt:this._ss.OneClientInfoDebt});

    if (!this._ss.OneClientInfoDebt?.length){


      const hovot = localStorage.getItem('AllHovotHeaders')

      if (hovot) {
        console.log('getting from localstorage');
        this.AllHovotHeaders = decompress(localStorage.getItem('AllHovotHeaders'))
        this.AllHovotHeaders = JSON.parse(this.AllHovotHeaders)

      this._ss.OneClientInfoDebt = []

      for (let x = 0; x < this.AllHovotHeaders.length; x++) {
        if (this.AllHovotHeaders[x].DebtCustCode === this.OneClientInfo.ClientId && this.AllHovotHeaders[x].Company === this.OneClientInfo.company) {

          this._ss.OneClientInfoDebt.push(this.AllHovotHeaders[x])

        }
      }}

      this.OneClientInfoDebt = this._ss.OneClientInfoDebt
    }



    this._ss.AutoMoveHovot = 0

    for (let x = 0; x < this._ss.OneClientInfoDebt.length; x++) {
      this.TotalSumDebtChecked += this._ss.OneClientInfoDebt[x].DebtDocOpenToPay
      this._ss.OneClientInfoDebt[x].rownum = x + 1
    }

    // Adjust column width by longest num
    this.longestTeudaNum = Math.max(...this.OneClientInfoDebt.map(debt => debt.DebtDocNum.length))

    this.form.controls['DueMonth'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe((val:string|null) => {
      if ( val ){
        this.form.controls['CreateMonth'].reset()
        // for (const debt of this.DebtArray){
        //   document.getElementById('hov' + debt.DebtDocNum).style.color = "black"
        // }

        document.querySelectorAll('input[type="checkbox"]').forEach((chkbx:HTMLInputElement)=>{chkbx.checked = false;chkbx.indeterminate = true})

        this.DebtArray = []


        this.OneClientInfoDebt = this._ss.OneClientInfoDebt.filter(debt => new Date(debt.DebtDocToPayDate).getMonth() === +val)

        this.TotalSumDebtChecked = this.OneClientInfoDebt.reduce((prev,curr)=>prev+curr.DebtDocOpenToPay,0)
      }})

    this.form.controls['CreateMonth'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe((val:string|null) => {
      if ( val ){
        this.form.controls['DueMonth'].reset()

        // for (const debt of this.DebtArray){
        //   document.getElementById('hov' + debt.DebtDocNum).style.color = "black"
        // }

        document.querySelectorAll('input[type="checkbox"]').forEach((chkbx:HTMLInputElement)=>{chkbx.checked = false;chkbx.indeterminate = true})

        this.DebtArray = []

        this.OneClientInfoDebt = this._ss.OneClientInfoDebt.filter(debt => new Date(debt.DebtDocCreateDate).getMonth() === +val)

        this.TotalSumDebtChecked = this.OneClientInfoDebt.reduce((prev,curr)=>prev+curr.DebtDocOpenToPay,0)
      }})



  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()

  }


  public BackToClientCard() {

    this.router.navigate(['clientcard'])

  }

  checkAll(){
    document.querySelectorAll('input[type="checkbox"]').forEach((chkbx:HTMLInputElement)=>{chkbx.indeterminate = false;chkbx.checked = true})

    this.TotalSumDebtChecked = this.OneClientInfoDebt.reduce((prev,curr)=>prev+curr.DebtDocOpenToPay,0)
    this.DebtArray = this.OneClientInfoDebt.map((debt,i)=>({ DebtDocNum: (+i+1), DebtDocOpenToPay: debt.DebtDocOpenToPay }))



  }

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

  public AllDebt() {

    this.OneClientInfoDebt = this._ss.OneClientInfoDebt

    this.TotalSumDebtChecked = this.OneClientInfoDebt.reduce((prev,curr)=>prev+curr.DebtDocOpenToPay,0)

    this.DebtArray = []

    this.form.reset()
    document.querySelectorAll('input[type="checkbox"]').forEach((chkbx:HTMLInputElement)=>{chkbx.checked = false;chkbx.indeterminate = true})


  }
  //==========================================================================================================================================================>

  public DebtChecked(DebtDocNum, DebtDocOpenToPay) {

    // console.log({DebtDocNum, DebtDocOpenToPay,arr:this.DebtArray});

    document.querySelectorAll('input[type="checkbox"]:indeterminate').forEach((chkbx:HTMLInputElement)=>chkbx.indeterminate = false)

    let data = this.DebtArray.find(ob => ob.DebtDocNum === DebtDocNum);

    if (data !== undefined) {

      this.DebtArray.splice(this.DebtArray.indexOf(this.DebtArray.find(ob => ob.DebtDocNum === DebtDocNum)), 1);

      // console.log(this.DebtArray.indexOf(this.DebtArray.find(ob => ob.DebtDocNum === DebtDocNum)));

      this.TotalSumDebtChecked = 0
      for (let x = 0; x < this.DebtArray.length; x++) {
        this.TotalSumDebtChecked += this.DebtArray[x].DebtDocOpenToPay
      }

    } else {
      this.TotalSumDebtChecked = 0

      this.DebtArray.push({ DebtDocNum, DebtDocOpenToPay })
      for (let x = 0; x < this.DebtArray.length; x++) {
        this.TotalSumDebtChecked += this.DebtArray[x].DebtDocOpenToPay
      }
    }

  }


  createPdfInServer() {
    const returnWithCurrency = (number) => Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(number)

    const {AgentId,} = this.OneClientInfoDebt[0],
    {PTN,Address,ClientId,Client_Name, CustCity, Phone} = this.OneClientInfo



    const body = {
      PTN, Client_Name, ClientId, AgentId,TotalSumDebtChecked:returnWithCurrency(this.TotalSumDebtChecked), Address, CustCity, Phone,
      debtArray: this.OneClientInfoDebt.map(debt => ({
        DebtDocNum: debt.DebtDocNum,
        DebtDocOpenToPay: returnWithCurrency(debt.DebtDocOpenToPay),
        DebtDocCreateDate:debt.DebtDocCreateDate,
        DebtDocToPayDate:debt.DebtDocToPayDate,
        DebtRemark:debt.DebtRemark
      }))
    }
    this._ss.createPDFInIndex(body,'hovot').subscribe((res: any) => {
      if (!res.err) { alert('קובץ PDF נוצר בהצלחה!') }
      else { alert('קרתה תקלה, אנא נסה שנית מאוחר יותר...') }
    },
      err => {
        alert('קרתה תקלה, אנא נסה שנית מאוחר יותר...')
      })
  }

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
