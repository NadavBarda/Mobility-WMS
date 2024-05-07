import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AdminTypes } from '../Interfaces/users';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';

// TODO - Add the correct types, this is just a placeholder
export const LIKUT_WAREHOUSE_ADMIN_TYPES = ['melaketwarehouse'] as const;

@Injectable({
	providedIn: 'root',
})
export class LikutWarehouseService {
	constructor(private _likut: LikutService, private _ss: StoreService) {}

	private Admin: AdminTypes | null = null;

	likutWarehouseAdminTypes: Record<typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number], boolean> = LIKUT_WAREHOUSE_ADMIN_TYPES.reduce((p, c) => {
		p[c] = false;
		return p;
	}, {} as Record<typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number], boolean>);

	isLikutWarehouseAppActive$ = new BehaviorSubject<boolean>(false);

	actionsAvailable = {
		reprint: false,
		palletDelete: false,
		palletCreate: false,
		palletTransfer: false,
	};

	updateParameters() {
		this.updateAdminType();
		this.updateActions();
	}

	private updateActions() {
		if (!this._ss.CustomerInformation?.LikutWarehouse_Actions) return;

		const { LikutWarehouse_Actions } = this._ss.CustomerInformation;
		const split = LikutWarehouse_Actions.split('_');

		for (const action of Object.keys(this.actionsAvailable)) {
			this.actionsAvailable[action] = split.includes(action);
		}
	}

	private updateAdminType() {
		this.Admin ??= localStorage.getItem('Admin') as AdminTypes;

		if (!this.Admin) {
			return;
		}

		for (const admin of LIKUT_WAREHOUSE_ADMIN_TYPES) {
			const isAdmin = this.isAdminLowerCase(admin);
			this.likutWarehouseAdminTypes[admin] = isAdmin;
		}

		this.isLikutWarehouseAppActive$.next(Object.values(this.likutWarehouseAdminTypes).some(admin => admin));
	}
	private likutAdminState(propertyToLookup: typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number]) {
		const val = this.likutWarehouseAdminTypes[propertyToLookup];
		if (!this.isLikutWarehouseAppActive$.value) {
			this.isLikutWarehouseAppActive$.next(val);
		}
		return val;
	}

	private isAdminLowerCase(value: typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number]) {
		// 'melaketM' includes both melaket AND melaketm
		if (!this.Admin) return false;
		return this.Admin.toLowerCase().includes(value);
	}
}
