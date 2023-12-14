import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { MOBILITY_LOGO } from 'src/app/Utility/constants';
import { StoreService } from 'src/app/services/store.service';
import { StorageService } from 'src/app/services/storage.service';
import { UserService } from 'src/app/services/user.service';

@Component({
	selector: 'app-admin-reports-company',
	templateUrl: './admin-reports-company.component.html',
	styleUrls: ['./admin-reports-company.component.scss'],
})
export class AdminReportsCompanyComponent implements OnInit {
	constructor(private _user: UserService, public _ss: StoreService, public router: Router, public _fb: FormBuilder, private _storage: StorageService) {}

	public HasMultipleCompanys;
	public HasMultiplleCompanysPop;
	public online;
	public ShowCompanys;

	logo = MOBILITY_LOGO;

	hasAgentSalesProductsQuantitiesDates = false;

	hasBrandsTablesAndQuery = false;

	hasInvoiceQuery = false;

	hasUndeliveredEndpoint = false;

	windowWidth = innerWidth;

	async ngOnInit() {
		window.scrollTo(0, 0);

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			const customerInformation = this._storage.getAndParseCustomerInformation();
			if (customerInformation) {
				this._ss.CustomerInformation = customerInformation;
			}
		}

		if (!this._user.isLoggedIn()) {
			this.router.navigate(['login']);
			return;
		}

		this._user.updateUserNameAndAgentId();

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		const res = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/reports/get-agent-sales`);
		if (res.status === 400) {
			this.hasAgentSalesProductsQuantitiesDates = true;
		}

		const res2 = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/reports/hasBrands`);
		if (res2.ok) {
			this.hasBrandsTablesAndQuery = true;
		}

		const res3 = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/reports/daily-invoices`);
		if (res3.status === 400) {
			this.hasInvoiceQuery = true;
		}

		const res4 = await fetch(`${this._ss.CustomerInformation.CustServer}/mobil/user/adminhistory-undelivered/1?checkIfExistsInIndex=true`);
		if (res4.ok) {
			this.hasUndeliveredEndpoint = true;
		}

		this.HasMultipleCompanys = this._storage.getAndParseFromLocalstorage('HasMultipleCompanys', { parseJSON: false });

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

	public MoveToadminbizoahevra() {
		this.router.navigate(['admin-bizoa-hevra']);
	}

	public MoveToadminbizoaazmanot() {
		this.router.navigate(['admin-bizoa-azmanot']);
	}

	public MoveToadmindohotproducts() {
		this.router.navigate(['admin-dohot-products']);
	}

	public MoveToAdminActiv() {
		this.router.navigate(['admin-activ']);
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

	waitingToMoveTo = '';

	checkIfHasMultipleCompanys(navPath: string) {
		this.online = window.navigator.onLine;

		if ((this.HasMultipleCompanys === '2' || +this._ss.CustomerInformation.HasMultipleCompanies > 1) && this.online === true) {
			this.HasMultiplleCompanysPop = true;
			this.waitingToMoveTo = navPath;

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
		} else {
			this.router.navigate([navPath]);
		}
	}
}
