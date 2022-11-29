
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
  ) {}

  @Input() TotalSumDebtChecked: number;
  @Input() DebtArray: any[];

  refrenceNums;

  totalLeftToPay;

  receiptDocNum = new Date().getTime() + '777' + this._ss.AgentIdConnected;

  form = this._fb.group({
    remarks: '',
    cash: ['', [Validators.min(0), Validators.max(1000000)]],
  });

  OneClientInfo = this._ss.OneClientInfo;

  windowWidth = innerWidth;

  shouldPadTop =
    this.OneClientInfo.Client_Name &&
    this.OneClientInfo.Client_Name.length > (this.windowWidth > 768 ? 27 : 18);

  totalPaid = 0;

  mainScreen = true;

  dates = {
    min: new Date(),
    max: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30 * 12 * 10),
  }; // 10 years max

  chequeForm = new FormGroup({
    bank: new FormControl<number>(null, {
      nonNullable: true,
      validators: Validators.required,
    }),
    remark: new FormControl<string>('', { nonNullable: true }),
    branch: new FormControl<number>(null, {
      nonNullable: true,
      validators: Validators.required,
    }),
    accountNumber: new FormControl<number>(null, {
      nonNullable: true,
      validators: Validators.required,
    }),
    chequeNumber: new FormControl<number>(null, {
      nonNullable: true,
      validators: Validators.required,
    }),
    dueDate: new FormControl<Date>(this.dates.min, {
      nonNullable: true,
      validators: [
        Validators.min(this.dates.min.getTime()),
        Validators.max(this.dates.max.getTime()),
      ],
    }),
    amount: new FormControl<number>(null, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(1),
        Validators.max(1000000),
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
  }

  ngOnDestroy(): void {
    document.body.classList.remove('no-scroll');

    // this._receipt.isWritingNewReceipt = true;

    this.destroy$.next();
    this.destroy$.complete();
  }

  newCheque(val: boolean) {
    this.mainScreen = val;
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

  newChequeSubmit() {
    if (this.chequeForm.valid) {
      if (
        this._receipt.chequesArray.length &&
        !!this._receipt.chequesArray.find((chq) => {
          return (
            this.chequeForm.value.accountNumber === chq.accountNumber &&
            this.chequeForm.value.bank === chq.bank &&
            this.chequeForm.value.branch === chq.branch &&
            this.chequeForm.value.chequeNumber === chq.chequeNumber
          );
        })
      ) {
        alert('המחאה זו כבר קיימת ברשימה');
        return;
      }

      this._receipt.chequesArray.push(
        this.chequeForm.value as Required<typeof this.chequeForm.value>
      );
    }

    this.renewTotals();

    this.chequeForm.reset();

    this.mainScreen = !this.mainScreen;
  }

  handleChipRemove(i: number) {
    this._receipt.chequesArray.splice(i, 1);

    this.renewTotals();
  }

  handleNewReceipt() {}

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

  chipClicked(index:number){
    const receipt = this._receipt.chequesArray[index]
    console.log(receipt);
    // this.chequeForm.setValue(this)
  }

  @HostListener('window:beforeunload', ['$event'])
    beforeUnloadHander() {
        // or directly false
        return false
        
    }
}
