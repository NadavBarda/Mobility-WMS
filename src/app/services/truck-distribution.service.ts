import { Injectable } from '@angular/core';
import { TruckDistributionMainSQL } from '../Interfaces/truck-distribution';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class TruckDistributionService {
	constructor(private _ss: StoreService) {}

	private readonly truckDistributionPathEntry = 'mobil/truck-distribution';

	getAllTruckDistributionTasksForMain(mode: 'assignment' | 'clientsTask' | 'password', onlyAssigned?: string) {
		let endpoint = 'get-all-main-as-driver';

		if (mode === 'assignment') {
			if (!onlyAssigned) throw 'Not Allowed';
			endpoint = 'get-not-assigned/' + onlyAssigned;
		}

		if (mode === 'clientsTask') {
			if (onlyAssigned) {
				endpoint += '/' + onlyAssigned;
			}
		}

		if (mode === 'password') {
			endpoint = 'get-all-main-as-manager-for-password';
		}

		return this._ss.get<TruckDistributionMainSQL>(`${this.truckDistributionPathEntry}/${endpoint}`);
	}
}
