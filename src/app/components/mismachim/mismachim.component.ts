import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { Receipt } from 'src/app/Interfaces/receipt';
import { ReceiptsService } from 'src/app/services/receipts.service';

@Component({
  selector: 'app-mismachim',
  templateUrl: './mismachim.component.html',
  styleUrls: ['./mismachim.component.css']
})
export class MismachimComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private _location: Location, public _receipts:ReceiptsService) { }

  public AllMismachimClient

  history = history

  shouldShowReceiptsInstead = this._location.path().includes('receipts')

  title = this.shouldShowReceiptsInstead ? 'קבלות' : 'תעודות ללקוח'

  ngOnInit(): void {

    if (this._ss.OneClientInfo === null) {
      this.router.navigate(['clients'])
    } else {

      if (this.shouldShowReceiptsInstead) {
        console.log(this._receipts.receipts);
        return
      }


      if (this._ss.AllMismachimClient === null) {

        this._ss.GetAllTeudotAgentNewClient(this._ss.OneClientInfo.ClientId).subscribe(
          res => {

            this.AllMismachimClient = res
            this.AllMismachimClient = this.AllMismachimClient.recordset
            this._ss.AllMismachimClient = this.AllMismachimClient

          }
        )


      } else {

        this.AllMismachimClient = this._ss.AllMismachimClient
      }

    }


  }

  public BackToClientCard() {
    this.router.navigate(['client-card'])
  }

  public MoveToMismachimEach(DocDocNum) {

    this._ss.TeudaNumForMismachim = DocDocNum

    this.router.navigate(['mismachim-each'])

  }

  selectedReceipt:Receipt
  isReceiptPopupOpen = false

  handleReceiptPopupOpen(receipt:Receipt) {
    this.selectedReceipt = receipt
    this.isReceiptPopupOpen = !this.isReceiptPopupOpen
  }



}
