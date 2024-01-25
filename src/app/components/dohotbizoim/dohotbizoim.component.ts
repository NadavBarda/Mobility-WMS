import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { BaseComponent } from '../base-component/base.component';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { MOBILITY_LOGO } from 'src/app/Utility/constants';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'app-dohotbizoim',
	templateUrl: './dohotbizoim.component.html',
	styleUrls: ['./dohotbizoim.component.scss'],
})
export class DohotbizoimComponent extends BaseComponent implements OnInit {
	constructor(public router: Router, public _fb: FormBuilder, public _receipts: ReceiptsService) {
		super();
	}

	hasAgentSalesProductsQuantitiesDates = false;

	hasAgentSalesOrdersQuantitiesDates = false;

	canProduceReclamationOrders = this._ss.AgentIdConnected === '8011' && this._ss.CustomerInformation.CustNum === '10093' ? true : false;

	hasBrandsTablesAndQuery = false;

	hasUndeliveredEndpoint = false;

	hasYaadGvia = false;

	hasGroupGoals = this._ss.CustomerInformation.YaadGroup === '1';

	endpointArray = ['/mobil/reports/get-agent-sales', '/mobil/reports/get-agent-orders', '/mobil/reports/hasBrands', '/mobil/user/agenthistory-undelivered/1', '/mobil/reports/get-yaad-gvia/admin'];

	logo = MOBILITY_LOGO;

	async ngOnInit() {
		window.scrollTo(0, 0);

		this._receipts.refreshReceiptsParameters();

		if (environment.development) {
			this.hasYaadGvia = true;
			return;
		}

		const fetchArray = this.endpointArray.map(endpoint => fetch(`${this._ss.CustomerInformation.CustServer}${endpoint}?checkIfExistsInIndex=true`));

		Promise.allSettled(fetchArray).then(([getAgentSales, getAgentSalesOrders, hasBrands, undelivered, yaadGvia]) => {
			if (getAgentSales.status === 'fulfilled' && getAgentSales.value.status === 400) this.hasAgentSalesProductsQuantitiesDates = true;
			if (getAgentSalesOrders.status === 'fulfilled' && getAgentSalesOrders.value.status === 400) this.hasAgentSalesOrdersQuantitiesDates = true;
			if (hasBrands.status === 'fulfilled' && hasBrands.value.ok) this.hasBrandsTablesAndQuery = true;
			if (undelivered.status === 'fulfilled' && undelivered.value.ok) this.hasUndeliveredEndpoint = true;

			if (yaadGvia.status === 'fulfilled' && yaadGvia.value.ok) {
				yaadGvia.value.json().then(bod => {
					if (bod.recordset?.[0]?.res === 1) {
						this.hasYaadGvia = true;
					}
				});
			}
		});
	}

	public MoveToClients() {
		this.router.navigate(['clients']);
	}

	public BackToHome() {
		this.router.navigate(['home']);
	}

	history = history;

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
