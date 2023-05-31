import { Component, inject, OnInit } from '@angular/core';
import { decompress } from 'lz-string';
import { IndexedDBService } from 'src/app/services/indexed-db.service';
import { StoreService } from 'src/app/services/store.service';

@Component({
	selector: 'app-base',
	template: '',
	// templateUrl: './base.component.html',
	// styleUrls: ['./base.component.scss']
})
export class BaseComponent {
	constructor() {
		this.checkAndFillCustomerInformation();
		this.populateHideReportBlockedPaths();
	}

	private _idb = inject(IndexedDBService);
	public _ss = inject(StoreService);

	async checkAndFillCustomerInformation() {
		return await new Promise(async resolve => {
			if (!this._ss.CustomerInformation) {
				const ls = await this._idb.getAllFromTable('customerInformation');

				if (!ls) return resolve(false);

				this._ss.CustomerInformation = ls;
				return resolve(true);
			} else {
				return resolve(true);
			}
		});
	}

	populateHideReportBlockedPaths() {
		this._ss.blockPaths = {};
		if (!this._ss.CustomerInformation) return;
		const { HideReport } = this._ss.CustomerInformation;

		if (HideReport) {
			const paths = HideReport.split(',');

			if (paths.length) {
				for (const path of paths) {
					if (this._ss.CustomerInformation.Admin !== 'true') {
						this._ss.blockPaths[path] = true;
					}
				}
			}
		}
	}

	async getAllClientsFromLocalDB() {
		return await this._idb.getAllFromTable('allClients');
	}

	async getAllProductsFromLocalDB() {
		return await this._idb.getAllFromTable('allProducts');
	}

	async getAllHovotHeadersFromLocalDB() {
		return await this._idb.getAllFromTable('allHovotHeaders');
	}

	async getCustomerInformation() {
		return await this._idb.getAllFromTable('customerInformation');
	}

	async dropDB() {
		return await this._idb.dropDB();
	}

	async updateLocalDB(table, res) {
		return await this._idb.clearAndSaveNewSQLResponse(table, res);
	}
}
