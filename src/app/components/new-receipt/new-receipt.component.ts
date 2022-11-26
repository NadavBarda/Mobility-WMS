import { Location } from '@angular/common';
import { Component, OnInit, OnDestroy,Input } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import addUpArrayWithReduce from 'src/app/Helpers/addUpArrayWithReduce';
import { StoreService } from 'src/app/services/store.service';
import {ShekelsPipe} from '../../Pipes/shekels.pipe';
import {ToNormalNumberPipe} from '../../Pipes/to-normal-number.pipe';
import {Subject,takeUntil} from 'rxjs'

type Cheque = {
  bank:number;
  branch:number;
  account:number;
  chequeNumber:number;
  dueDate:Date;
  value:number;
}

@Component({
  selector: 'app-new-receipt',
  templateUrl: './new-receipt.component.html',
  styleUrls: ['./new-receipt.component.scss']
})
export class NewReceiptComponent implements OnInit, OnDestroy {

  constructor(public _ss:StoreService, private _fb:FormBuilder, private _location:Location) { }

  @Input()TotalSumDebtChecked:number
  @Input()DebtArray:any[]

  refrenceNums

  totalLeftToPay

  receiptDocNum = new Date().getTime() + '777' + this._ss.AgentIdConnected

  form = this._fb.group({
    remarks:'',
    cash:['', [Validators.min(0), Validators.max(1000000)]],
  })

  chequesArray:Cheque[] = []

  OneClientInfo = this._ss.OneClientInfo;

  windowWidth = innerWidth

  shouldPadTop = this.OneClientInfo.Client_Name && this.OneClientInfo.Client_Name.length > (this.windowWidth > 768 ? 27 : 18)

  totalPaid = 0

  mainScreen = true;

  chequeForm = this._fb.group({
    bank:'',
    branch:'',
    accountNumber:'',
    chequeNumber:'',
    dueDate:'',
    amount:'',
  })

  destroy$ = new Subject<void>()




  ngOnInit(): void {

    this.totalLeftToPay = this.DebtArray.length ? this.TotalSumDebtChecked : 0

    this.form.controls.cash.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val=>{

      const {cash} = this.form.controls
      
      if (cash.valid){
        this.totalPaid = +val + addUpArrayWithReduce(this.chequesArray, 'value')
      }

    })


    if (this.DebtArray.length){
      this.refrenceNums = this.DebtArray.map(deb=>deb.debtObject.DebtDocNum).join(', ') + '.'
    }
    console.log(this.refrenceNums);


  }

  ngOnDestroy(): void {
      document.body.classList.remove('no-scroll')

      this.destroy$.next()
      this.destroy$.complete()
  }

  newCheque(val:boolean){
    this.mainScreen = val
  }

  handleBack(val:'main'|'cheque'){
    if (val === 'main'){
      history.back()
      return
    }
    if (val === 'cheque'){
      this.newCheque(true)
      return
    }
  }

  formatNumber(){
    const {cash} = this.form.controls

    if (cash.valid){
      cash.setValue(new ToNormalNumberPipe().transform(cash.value))
    }
  }

}
