import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-new-receipt',
  templateUrl: './new-receipt.component.html',
  styleUrls: ['./new-receipt.component.scss']
})
export class NewReceiptComponent implements OnInit {

  constructor(public _ss:StoreService, private _fb:FormBuilder) { }



  form = this._fb.group({
    Month:['']
  })

  Months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]


  OneClientInfo = this._ss.OneClientInfo;
  loading = true;

  ngOnInit(): void {
    this.loading = !this.loading
  }

  handleBack(){
    history.back()
  }


  showLogoutPopup = false;

  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }

}
