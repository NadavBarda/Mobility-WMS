
import { Location, } from '@angular/common';
import { Component, OnInit, OnDestroy, Input, LOCALE_ID, HostListener } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import addUpArrayWithReduce from 'src/app/Helpers/addUpArrayWithReduce';
import { StoreService } from 'src/app/services/store.service';
import { ShekelsPipe } from '../../Pipes/shekels.pipe';
import { ToNormalNumberPipe } from '../../Pipes/to-normal-number.pipe';
import { Subject, takeUntil } from 'rxjs';
import { DateAdapter } from '@angular/material/core';
import { MatChip, MatChipEvent } from '@angular/material/chips';
import { Cheque, ReceiptsService } from 'src/app/services/receipts.service';
import { ReceiptArray } from 'src/app/Interfaces/new-receipt-body';
import { compress } from 'lz-string';

@Component({
  selector: 'app-new-receipt',
  templateUrl: './new-receipt.component.html',
  styleUrls: ['./new-receipt.component.scss'],
  providers: [{ provide: LOCALE_ID, useValue: 'he-IL' }],
})
export class NewReceiptComponent implements OnInit, OnDestroy {
  constructor(
    public _ss: StoreService,
    private _fb: FormBuilder,
    private _location: Location,
    private _date: DateAdapter<any, 'he-IL'>,
    public _receipt: ReceiptsService
  ) { }

  @Input() TotalSumDebtChecked: number;
  @Input() DebtArray: any[];

  refrenceNums;

  totalLeftToPay;

  receiptDocNum = new Date().getTime() + '00032' + this._ss.AgentIdConnected;

  form = this._fb.group({
    remarks: '',
    cash: ['', [Validators.min(0), Validators.max(1_000_000)]],
  });

  OneClientInfo = this._ss.OneClientInfo;

  windowWidth = innerWidth;

  shouldPadTop = this.OneClientInfo.Client_Name && this.OneClientInfo.Client_Name.length > (this.windowWidth > 768 ? 27 : 18);

  totalPaid = 0;

  mainScreen = true;

  isEdittingCheque = false;

  year = 31_104_000_000

  dates = { min: new Date(), max: new Date(new Date().getTime() + this.year * 10) }; // 10 years max

  numReqControl = () => new FormControl<number>(null, { validators: Validators.required })

  chequeForm = new FormGroup({
    bank: this.numReqControl(),
    branch: this.numReqControl(),
    accountNumber: this.numReqControl(),
    chequeNumber: this.numReqControl(),

    remark: new FormControl<string>('', { nonNullable: true }),

    dueDate: new FormControl<Date>(this.dates.min, {
      nonNullable: true,
      validators: [
        Validators.min(this.dates.min.getTime()),
        Validators.max(this.dates.max.getTime()),
      ],
    }),
    amount: new FormControl<number>(null, {
      validators: [
        Validators.required,
        Validators.min(1),
        Validators.max(1_000_000),
      ],
    }),
  });

  destroy$ = new Subject<void>();

  ngOnInit(): void {
    this._date.setLocale('he-IL');

    this.totalLeftToPay = this.DebtArray.length ? this.TotalSumDebtChecked : 0;

    this.form.controls.cash.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.renewTotals();
      });

    if (this.DebtArray.length) {
      this.refrenceNums =
        this.DebtArray.map((deb) => deb.debtObject.DebtDocNum).join(', ') + '.';
    }

    console.log({ info: this.OneClientInfo,debts:this.DebtArray });
  }

  ngOnDestroy(): void {
    document.body.classList.remove('no-scroll');

    // this._receipt.isWritingNewReceipt = true;

    this.destroy$.next();
    this.destroy$.complete();
  }

  newCheque(val: boolean) {
    this.mainScreen = val;
    if (this.isEdittingCheque) {
      this.chequeForm.reset();
      this.chequeIndex = -1
      this.isEdittingCheque = false;
    }
    // this._receipt.isWritingNewReceipt = true;

  }

  fillInputWithRest(val: 'cash' | 'amount') {
    if (val === 'cash') {
      const { cash } = this.form.controls;
      cash.setValue((+cash.value || 0) + +this.totalLeftToPay + '');
    }
    if (val === 'amount') {
      const { amount } = this.chequeForm.controls;
      amount.setValue(this.totalLeftToPay);
    }
  }

  handleBack(val: 'main' | 'cheque') {
    if (val === 'main') {
      history.back();
      return;
    }
    if (val === 'cheque') {
      this.newCheque(true);
      return;
    }
  }

  formatNumber(val: 'cash' | 'amount') {
    const { cash } = this.form.controls;
    const { amount } = this.chequeForm.controls;

    if (val === 'cash' && cash.valid) {
      cash.setValue(new ToNormalNumberPipe().transform(cash.value));
    }

    if (val === 'amount' && amount.valid) {
      amount.setValue(+new ToNormalNumberPipe().transform(amount.value));
    }
  }

  handleChequeSubmit() {

    if (this.chequeForm.valid) {

      if (this.isEdittingCheque) { this.handleExistingChequeEdit(); return; }

      const { value } = this.chequeForm
      if (
        this._receipt.chequesArray.length &&
        !!this._receipt.chequesArray.find((chq) => {
          return (
            value.accountNumber === chq.accountNumber &&
            value.bank === chq.bank &&
            value.branch === chq.branch &&
            value.chequeNumber === chq.chequeNumber)
        })) {
        alert('המחאה זו כבר קיימת ברשימה');
        return;
      }

      this._receipt.chequesArray.push(value as Required<typeof value>);

    } else {
      this.chequeForm.markAllAsTouched()
      return
    }

    this.renewTotals();

    this.chequeForm.reset();

    this.mainScreen = !this.mainScreen;
  }

  deleteCheque(i: number) {
    const decision = confirm('האם אתה בטוח שתרצה למחוק המחאה זו? הפעולה אינה הפיכה')
    if (!decision) return
    this._receipt.chequesArray.splice(i, 1);

    this.renewTotals();

    this.handleBack('cheque')
  }


  handleExistingChequeEdit() {

    // after form is valid
    const { value } = this.chequeForm
    this._receipt.chequesArray[this.chequeIndex] = value as Required<typeof value>



    this.renewTotals();
    this.newCheque(true)

  }

  renewTotals() {
    const chequesTotal = addUpArrayWithReduce(this._receipt.chequesArray, 'amount');

    this.totalLeftToPay =
      this.totalLeftToPay === 0 ? 0 : this.totalLeftToPay - chequesTotal;

    this.totalPaid = chequesTotal;

    const { cash } = this.form.controls;

    if (cash.valid) {
      this.totalPaid = +cash.value + chequesTotal;
      this.totalLeftToPay = this.DebtArray.length
        ? this.TotalSumDebtChecked - this.totalPaid
        : 0;
    }
  }

  chequeIndex = -1

  chipClicked(index: number) {
    this.chequeIndex = index
    const cheque = this._receipt.chequesArray[this.chequeIndex]
    this.chequeForm.setValue(cheque)


    this.isEdittingCheque = true;

    this.mainScreen = !this.mainScreen;

  }

  handleNewReceipt() {

    if (this.totalLeftToPay !== 0){

      const confirm = window.confirm('הוקש סכום שונה מסך כל החובות. האם להמשיך בהפקת הקבלה?')
      if (!confirm) return
    }

    const { cash } = this.form.controls

    let totalCash = 0

    if (cash.valid) {
      totalCash += +cash.value
    }

    const chequesTotal = addUpArrayWithReduce(this._receipt.chequesArray, 'amount');

    const DocRemark = this.form.controls.remarks.value || ""

    const receiptArray:ReceiptArray[] = []

    const body = {
      DocNum: this.receiptDocNum,
      CreateDate: this.dates.min,
      DocTotal: totalCash + chequesTotal,
      ClientID: this.OneClientInfo.ClientId,
      AgentID: this._ss.AgentIdConnected,
      receiptArray,
    }

    if (totalCash) {
      body.receiptArray.push({
        Sug: 1,
        PayRemark: "",
        DocRemark,
        CheckNum: "0",
        Bank: "0",
        Snif: "0",
        AccountNum: "0",
        PayDate:this.dates.min,
        PayTotal:totalCash,
        HeshNum: "0",
        HeshType: "0",
        HexhSUm: 0
      })
    }

    for (const chq of this._receipt.chequesArray) {
      body.receiptArray.push({
        Sug: 2,
        PayRemark: chq.remark,
        DocRemark,
        CheckNum: chq.chequeNumber+"",
        Bank: chq.bank+"",
        Snif: chq.branch+"",
        AccountNum: chq.accountNumber+"",
        PayDate:chq.dueDate,
        PayTotal:chq.amount,
        HeshNum: "0",
        HeshType: "0",
        HexhSUm: 0
      })
    }

    for (const deb of this.DebtArray) {
      body.receiptArray.push({
        Sug: 3,
        PayRemark: "",
        DocRemark,
        CheckNum: "0",
        Bank: "0",
        Snif: "0",
        AccountNum: "0",
        PayDate:this.dates.min,
        PayTotal:0,
        HeshNum: deb.debtObject.DebtDocNum+"",
        HeshType: deb.debtObject.DebtDocType+"",
        HexhSUm: deb.debtObject.DebtDocOpenToPay
      })
    }

    localStorage['receiptToSend'] = compress(JSON.stringify(body))

    this._receipt.postNewReceipt(body).subscribe({next:(res:any)=>{
      if (res.recordset.length){
        alert('added successful!')
        localStorage.removeItem('receiptToSend')
      }
    }, error:err=>{
      alert('something failed')
    }})
  }



  // @HostListener('window:beforeunload', ['$event'])
  // beforeUnloadHander() {
  //   // or directly false
  //   return false

  // }
}
