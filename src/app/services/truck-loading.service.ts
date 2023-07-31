import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { TruckLoadingDisplay, TruckLoadingMainSQL, TruckLoadingSubSQL } from '../Interfaces/truck-loading';
// import { LikutStatus } from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';
import { StoreService } from './store.service';
import { TextService } from './text.service';

export const TRUCK_LOADING_ADMIN_TYPES = ['maamis', 'nahag', 'nahagmaamis', 'loadingmanager'] as const;

const userAdminToValue = {
	isMaamisAgent: 'maamis',
	isNahagAgent: 'nahag',
	isBothMaamisAndNahag: 'nahagmaamis',
	isTruckLoadingManager: 'loadingmanager',
} as const;

@Injectable({
	providedIn: 'root',
})
export class TruckLoadingService {
	constructor(private _ss: StoreService, private _text: TextService) {
		this.handleTruckLoadingInit();
	}

	truckLoadOpened: { sub: TruckLoadingSubSQL[]; task: TruckLoadingDisplay } = { sub: [], task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0 } };

	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	truckLoadingAdminTypes: Record<typeof TRUCK_LOADING_ADMIN_TYPES[number], boolean> = TRUCK_LOADING_ADMIN_TYPES.reduce((p, c) => {
		p[c] = false;
		return p;
	}, {} as Record<typeof TRUCK_LOADING_ADMIN_TYPES[number], boolean>);

	uniqueText = {
		homeScreenAction: 'התחל העמסה',
		mainTasks: `משימות העמסה`,
		teudaName: `תעודת העמסה`,
		name: {
			'0': 'שם מעמיס',
			'1': 'שם הנהג',
			'2': 'שם מנהל',
			'3': 'לא בשימוש',
		},
		backToTasks: `חזור למשימות`,
	};

	isTruckLoadingAppActive$ = new BehaviorSubject(false);

	get isMaamisAgent() {
		return this.truckAdminState(userAdminToValue.isMaamisAgent);
	}
	private get isNahagAgent() {
		return this.truckAdminState(userAdminToValue.isNahagAgent);
	}
	get isBothMaamisAndNahag() {
		return this.truckAdminState(userAdminToValue.isBothMaamisAndNahag);
	}

	get isTruckLoadingManager() {
		return this.truckAdminState(userAdminToValue.isTruckLoadingManager);
	}

	private updateAdminType() {
		this.Admin ??= localStorage.getItem('Admin') as AdminTypes;

		if (!this.Admin) {
			return;
		}

		for (const admin of TRUCK_LOADING_ADMIN_TYPES) {
			const isAdmin = this.isAdminLowerCase(admin);
			this.truckLoadingAdminTypes[admin] = isAdmin;
		}

		this.isTruckLoadingAppActive$.next(Object.values(this.truckLoadingAdminTypes).some(admin => admin));
	}

	private isAdminLowerCase(value: typeof TRUCK_LOADING_ADMIN_TYPES[number]) {
		// 'melaketM' includes both melaket AND melaketm
		return this.Admin.toLowerCase().includes(value);
	}

	private truckAdminState(propertyToLookup: typeof TRUCK_LOADING_ADMIN_TYPES[number]) {
		const val = this.truckLoadingAdminTypes[propertyToLookup];
		if (!this.isTruckLoadingAppActive$.value) {
			this.isTruckLoadingAppActive$.next(val);
		}
		return val;
	}

	refreshAllAdminTypes() {
		this.updateAdminType();
	}

	handleSetupCanSeeReportsBasedOnCustomerInformation() {
		// if (!this._ss.CustomerInformation?.LikutReportsCanSee) return;
		// const reportsSplit: string = this._ss.CustomerInformation.LikutReportsCanSee.split(',');
		// this.canSeeManageOrder = reportsSplit.includes('0');
		// this.canSeeManageCertainStatuses = reportsSplit.includes('1');
		// this.canSeeManageAndAssignLikut = reportsSplit.includes('2');
		// this.canSeeManageNotFulfilled = reportsSplit.includes('3');
		// this.canSeeDashboard = reportsSplit.includes('4');
		// this.canSeeNoStatus = reportsSplit.includes('5');
	}

	handleTruckLoadingInit() {
		this.refreshAllAdminTypes();
		this.handleSetupCanSeeReportsBasedOnCustomerInformation();
		if (this.isTruckLoadingAppActive$.value) {
			this.replaceTextForTruckLoading();
		}
	}

	private replaceTextForTruckLoading() {
		this._text.updateTextStore(this.uniqueText);
	}

	resetTruckLoadingState() {
		this.truckLoadOpened = { sub: [], task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0 } };
	}
}
