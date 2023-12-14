import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { MOBILITY_LOGO } from 'src/app/Utility/constants';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { StoreService } from 'src/app/services/store.service';
import { StorageService } from 'src/app/services/storage.service';
import { UserService } from 'src/app/services/user.service';

@Component({
	selector: 'app-admin-manage-company',
	templateUrl: './admin-manage-company.component.html',
	styleUrls: ['./admin-manage-company.component.scss'],
})
export class AdminManageCompanyComponent implements OnInit {
	constructor(private _user: UserService, public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _receipts: ReceiptsService, private _storage: StorageService) {}

	public HasMultipleCompanys;
	public HasMultiplleCompanysPop;
	public online;
	public ShowCompanys;

	windowWidth = innerWidth;

	hasSpecials = false;

	logo = MOBILITY_LOGO;

	ngOnInit() {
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

		this._receipts.refreshReceiptsParameters();

		this.HasMultipleCompanys = this._storage.getAndParseFromLocalstorage('HasMultipleCompanys', { parseJSON: false });
		this.hasSpecials = ['1', '2', '3'].includes(this._ss.CustomerInformation.HasSpecials);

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
