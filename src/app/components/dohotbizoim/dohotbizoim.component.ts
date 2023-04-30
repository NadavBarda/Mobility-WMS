import { Component, OnInit, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormBuilder } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';
import { BaseComponent } from '../base-component/base.component';

@Component({
  selector: 'app-dohotbizoim',
  templateUrl: './dohotbizoim.component.html',
  styleUrls: ['./dohotbizoim.component.scss']
})
export class DohotbizoimComponent extends BaseComponent implements OnInit {

  constructor(public override _ss: StoreService, public router: Router, public _fb: FormBuilder) {
    super(_ss)
   }

  hasAgentSalesProductsQuantitiesDates = false;

  canProduceReclamationOrders = this._ss.AgentIdConnected === '8011' && this._ss.CustomerInformation.CustNum === '10093' ? true : false;

  hasBrandsTablesAndQuery = false;

	hasUndeliveredEndpoint = false;

  async ngOnInit() {

    window.scrollTo(0, 0);

    const res = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/reports/get-agent-sales`)
    if (res.status === 400){
      this.hasAgentSalesProductsQuantitiesDates = true;
    }

    const res2 = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/reports/hasBrands`)
    if (res2.ok){
      this.hasBrandsTablesAndQuery = true;
    }


		const res3 = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/user/agenthistory-undelivered/1?checkIfExistsInIndex=true`);
		if (res3.ok) {
			this.hasUndeliveredEndpoint = true;
		}

  }

  public MoveToClients() {
    this.router.navigate(['clients'])
  }

  public BackToHome() {
    this.router.navigate(['home'])
  }

  history = history


  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;
  showHideFilterPopup(value): void {
    this.showFilterPopup = value;
  }

  searchFocus(value): void {
    this.searchActive = value;
  }

}
