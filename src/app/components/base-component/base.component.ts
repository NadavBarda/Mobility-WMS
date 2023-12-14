import { Component, inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { StorageService } from 'src/app/services/storage.service';
import { UserService } from 'src/app/services/user.service';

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

	_ss = inject(StoreService);
	_storage = inject(StorageService);
	_user = inject(UserService);

	checkAndFillCustomerInformation() {
		if (this._ss.CustomerInformation === null) {
			if (this._storage.doesKeyExistInStorage('CustomerInformation')) {
				this._ss.CustomerInformation = this._storage.getAndParseCustomerInformation();
			}
		}
	}

	populateHideReportBlockedPaths() {
		this._ss.blockPaths = {};
		if (!this._ss.CustomerInformation) return;
		const { HideReport } = this._ss.CustomerInformation;

		if (HideReport) {
			const paths = HideReport.split(',');

			if (paths.length && this._ss.Admin !== 'true') {
				for (const path of paths) {
					this._ss.blockPaths[path] = true;
				}
			}
		}
	}
}
