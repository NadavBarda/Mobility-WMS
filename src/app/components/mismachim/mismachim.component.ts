import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormBuilder, FormControl } from '@angular/forms';
import { Location } from '@angular/common';
import { Receipt } from 'src/app/Interfaces/receipt';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { MismachimDocTypes } from './Mismachim-DocTypes';
import { BehaviorSubject } from 'rxjs';
import { Mismachim } from 'src/app/Interfaces/mismachim';
import { MatSelectChange } from '@angular/material/select';

@Component({
  selector: 'app-mismachim',
  templateUrl: './mismachim.component.html',
  styleUrls: ['./mismachim.component.css']
})
export class MismachimComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private _location: Location, public _receipts:ReceiptsService) { }

  public AllMismachimClient = this._ss.AllMismachimClient
  allMismachimClient$ = new BehaviorSubject<Mismachim[]>(this.AllMismachimClient)

  history = history

  shouldShowReceiptsInstead = this._location.path().includes('receipts')

  title = this.shouldShowReceiptsInstead ? 'קבלות' : 'תעודות ללקוח'

  docTypes:MismachimDocTypes[] = []

  docTypeControl = new FormControl<MismachimDocTypes[]>([]);

  ngOnInit(): void {

    if (this._ss.OneClientInfo === null) {
      this.router.navigate(['clients'])
    } else {

      if (this.shouldShowReceiptsInstead) {
        console.log(this._receipts.receipts);
        return
      }


      if (!this.AllMismachimClient) {

        this._ss.GetAllTeudotAgentNewClient(this._ss.OneClientInfo.ClientId).subscribe(
          res => {

            this.AllMismachimClient = res
            this.AllMismachimClient = this.AllMismachimClient.recordset
            this._ss.AllMismachimClient = this.AllMismachimClient

            this.allMismachimClient$.next(this.AllMismachimClient)

            console.log(this.AllMismachimClient);

            const set = new Set()

            for (let i = 0; i < this.AllMismachimClient.length; i++) {
              const element = this.AllMismachimClient[i];

              if (!set.has(element.DocDocType)) {
                set.add(element.DocDocType)
                this.docTypes.push({DocDocType:element.DocDocType,DocTypeName:element.DocTypeName})
              }
            }

          }
        )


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


  handleSelectedDocTypesChange(ev:MatSelectChange) {
    const nextValue = ev.value.length === 0 ? this.AllMismachimClient : this.AllMismachimClient.filter(doc => ev.value.includes(doc.DocDocType))
    this.allMismachimClient$.next(nextValue)
  }
}
