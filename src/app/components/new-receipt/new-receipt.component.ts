import { Location } from '@angular/common';
import { Component, OnInit, OnDestroy,Input } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { StoreService } from 'src/app/services/store.service';
import {ShekelsPipe} from '../../Pipes/shekels.pipe';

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
    cash:'',
  })

  chequesArray = []

  OneClientInfo = this._ss.OneClientInfo;

  windowWidth = innerWidth

  shouldPadTop = this.OneClientInfo.Client_Name && this.OneClientInfo.Client_Name.length > (this.windowWidth > 768 ? 27 : 18)




  ngOnInit(): void {

    this.totalLeftToPay = this.TotalSumDebtChecked

    // const cashInput = this.form.controls.cash

    // cashInput.valueChanges.subscribe(val=>{
    //   val = ""+val
    //   if (val && (val).search('₪') < 0){
    //     cashInput.setValue(new ShekelsPipe().transform(val))
    //   }
    // })


    if (this.DebtArray.length){
      this.refrenceNums = this.DebtArray.map(deb=>deb.debtObject.DebtDocNum).join(', ') + '.'
    }
    console.log(this.refrenceNums);


  }

  ngOnDestroy(): void {
      document.body.classList.remove('no-scroll')
  }

  handleBack(){
    history.back()
  }



}
