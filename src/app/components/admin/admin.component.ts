import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { BaseComponent } from '../base-component/base.component';
import { environment } from 'src/environments/environment';
import { AgentGviaService } from 'src/app/services/agent-gvia.service';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { VisitsService } from 'src/app/services/visits.service';
import { MOBILITY_LOGO } from 'src/app/Utility/constants';
import { UserService } from 'src/app/services/user.service';

@Component({
	selector: 'app-admin',
	templateUrl: './admin.component.html',
	styleUrls: ['./admin.component.scss'],
})
export class AdminComponent extends BaseComponent implements OnInit {
	constructor(public router: Router, public _fb: FormBuilder, private _agentGvia: AgentGviaService, public _receipts: ReceiptsService, private _visits: VisitsService, private _user: UserService) {
		super();
	}

	public HasMultipleCompanys;
	public HasMultiplleCompanysPop;
	public online;
	public ShowCompanys;

	logo = MOBILITY_LOGO;

	windowWidth = innerWidth;

	hasAgentSalesProductsQuantitiesDates = false;

	hasAgentSalesOrdersQuantitiesDates = false;

	hasBrandsTablesAndQuery = false;

	hasInvoiceQuery = false;

	hasUndeliveredEndpoint = false;

	hasAllocations = false;

	hasAgentGvia = this._agentGvia.hasAgentGvia;

	hasAlerts = false;

	hasConcentratedSales = false;

	hasBikurimPlannedVsUnplanned = this._ss.CustomerInformation.VisitsPlannedVsUnplanned === '1';

	hasSpecials = false;

	endpointArray = [
		'/mobil/reports/get-agent-sales',
		'/mobil/reports/get-agent-orders',
		'/mobil/reports/hasBrands',
		'/mobil/reports/daily-invoices',
		'/mobil/reports/get-allocations/admin',
		'/mobil/user/adminhistory-undelivered/1',
		'/mobil/alerts',
		'/mobil/reports/get-concentrated-sales-per-agents',
	];

	async ngOnInit() {
		window.scrollTo(0, 0);

		if (!this.hasAgentGvia) {
			this.endpointArray.push('/mobil/debt/agent-gvia');
		} else {
			this._agentGvia.AgentsSalesAll = [];
			this._agentGvia.AgentsSalesAllResponse = [];
			this._agentGvia.AgentsSalesAllSecond = [];
			this._agentGvia.AgentsSalesAllSecondObject = {};
		}

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (!this._ss.CustomerInformation) {
			this.router.navigate(['login']);
			return;
		}

		if (!this._user.isLoggedIn()) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.AgentIdConnected = this._storage.getAndParseFromLocalstorage('AgentId', { parseJSON: false }) as string;
		this._ss.UserNameConnected = this._storage.getAndParseFromLocalstorage('UserName', { parseJSON: false }) as string;

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this._receipts.refreshReceiptsParameters();
		this._visits.resetAll();

		const fetchArray = this.endpointArray.map(endpoint => fetch(`${this._ss.CustomerInformation.CustServer}${endpoint}?checkIfExistsInIndex=true`));

		// if agentGvia false, doesn't reach last part of array
		Promise.allSettled(fetchArray).then(([getAgentSales, getAgentSalesOrders, hasBrands, dailyInvoices, allocations, undelivered, alerts, concentrated, agentGvia]) => {
			// console.log([getAgentSales, hasBrands, dailyInvoices, allocations, undelivered, alerts, concentrated, agentGvia]);
			if (getAgentSales.status === 'fulfilled' && getAgentSales.value.status === 400) this.hasAgentSalesProductsQuantitiesDates = true;
			if (getAgentSalesOrders.status === 'fulfilled' && getAgentSalesOrders.value.status === 400) this.hasAgentSalesOrdersQuantitiesDates = true;
			if (hasBrands.status === 'fulfilled' && hasBrands.value.ok) this.hasBrandsTablesAndQuery = true;
			if (dailyInvoices.status === 'fulfilled' && dailyInvoices.value.status === 400) this.hasInvoiceQuery = true;
			if (undelivered.status === 'fulfilled' && undelivered.value.ok) this.hasUndeliveredEndpoint = true;
			if (concentrated.status === 'fulfilled' && concentrated.value.ok) this.hasConcentratedSales = true;

			if (allocations.status === 'fulfilled' && allocations.value.ok) {
				allocations.value.json().then(bod => {
					if (bod.recordset[0] && bod.recordset[0].res === 1) {
						this.hasAllocations = true;
					}
				});
			}

			if (agentGvia && agentGvia.status === 'fulfilled' && agentGvia.value.ok) {
				agentGvia.value.json().then(bod => {
					if (bod.recordset[0] && bod.recordset[0].res === 1) {
						this.hasAgentGvia = this._agentGvia.hasAgentGvia = true;
					}
				});
			}
			if (!environment.production) {
				this.hasAgentGvia = this._agentGvia.hasAgentGvia = true;
			}

			if (alerts.status === 'fulfilled' && alerts.value.ok) {
				alerts.value.json().then(bod => {
					if (bod.recordset[0] && bod.recordset[0].res === 1) {
						this.hasAlerts = true;
					}
				});
			}
		});

		this.hasSpecials = ['1', '2', '3'].includes(this._ss.CustomerInformation.HasSpecials);

		this.HasMultipleCompanys = this._storage.getAndParseFromLocalstorage('HasMultipleCompanys', { parseJSON: false }) as string;

		// if (this._ss.CustomerInformation)

		if (this.HasMultipleCompanys === '2' || +this._ss.CustomerInformation.HasMultipleCompanies > 1) {
			if (this._storage.doesKeyExistInStorage('ShowCompanys')) {
				this.ShowCompanys = this._storage.getAndParseFromLocalstorage('ShowCompanys');
			} else {
				this._ss.GetComppanys().subscribe(res => {
					if (res === 'RequestError' || res === 'ConnectionError') {
						this.ShowCompanys = undefined;
						return;
					}
					this.ShowCompanys = res.recordset;
					this._storage.storeLocalDBUpdate('ShowCompanys', this.ShowCompanys);
				});
			}
		}
	}

	public MoveToClients() {
		this.router.navigate(['clients']);
	}

	public BackToHome() {
		this.router.navigate(['home']);
	}

	public BackToDohot() {
		history.back();
	}

	public MoveToDashbord() {
		this.router.navigate(['mobilitydashbord']);
	}

	public MoveToadminbizoahevra() {
		this.router.navigate(['admin-bizoa-hevra']);
	}

	public MoveToadminbizoaazmanot() {
		this.router.navigate(['admin-bizoa-azmanot']);
	}

	public MoveToadmindohotproducts() {
		this.router.navigate(['admin-dohot-products']);
	}

	public CompanyChoosen(company) {
		this._ss.AdminCompanyChosen = company;

		setTimeout(() => {
			this.router.navigate([this.waitingToMoveTo], { queryParams: { company } });
		}, 0);
	}

	public NoChoose() {
		this.HasMultiplleCompanysPop = false;
	}

	navigateAdminGoals(to: 'agents' | 'clients') {
		this.router.navigate(['admin-goals'], { queryParams: { type: to } });
	}

	waitingToMoveTo = '';

	async checkIfHasMultipleCompanys(navPath: string) {
		this.online = window.navigator.onLine;

		if ((this.HasMultipleCompanys === '2' || +this._ss.CustomerInformation.HasMultipleCompanies > 1) && this.online === true) {
			this.HasMultiplleCompanysPop = true;
			this.waitingToMoveTo = navPath;

			if (this._storage.doesKeyExistInStorage('ShowCompanys')) {
				this.ShowCompanys = await this._storage.getAndParseFromStorage('ShowCompanys');
			} else {
				this._ss.GetComppanys().subscribe(res => {
					if (res === 'RequestError' || res === 'ConnectionError') {
						this.ShowCompanys = undefined;
						return;
					}
					this.ShowCompanys = res.recordset;
					this._storage.storeLocalDBUpdate('ShowCompanys', this.ShowCompanys);
				});
			}
		} else {
			this.router.navigate([navPath]);
		}
	}
}
