import { Component, OnInit,Input,AfterViewChecked, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-menu-button',
  templateUrl: './menu-button.component.html',
  styleUrls: ['./menu-button.component.css']
})
export class MenuButtonComponent implements OnInit {

  @Input()showSortPopupSanen:boolean
  @Input()showSortPopup:boolean
  @Input()showDepartmentsPopup:boolean
  @Input()LoadingClient:boolean
  @Input()OnMivza:boolean
  @Input()ExtraMlayClient:boolean
  @Input()ExtraInfoClient:boolean
  fillStr = 'var(--'

  shouldFillMainColor = ['home', 'dohot', 'dohotbizoim', 'dohotlekohot', 'dohotmotzarim','admin-manage-company','admin-reports-company']

  constructor(public _ss: StoreService,private _router:Router) { }

  shouldUseMainColorFill = this.shouldFillMainColor.includes((this._router.url || '').replace('/',''))
  fill = this.fillStr + (this.shouldUseMainColorFill ? 'main' : 'secondary') + '-color)';

  ngOnInit(): void {

    if (!this._ss.CustomerInformation) {
      const ls = localStorage['CustomerInformation']
      if (ls) this._ss.CustomerInformation = JSON.parse(decompress(ls))
    }

  }

}
