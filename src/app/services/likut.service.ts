import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LikutDisplayMain, LikutFromSql, LikutStatus, LikutSubSQL } from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';
import { StoreService } from './store.service';
import { TextService } from './text.service';

export const LIKUT_ADMIN_TYPES = ['melaket', 'melaketm', 'checker', 'checkerm', 'likutmanager'] as const;

export const userAdminToValue = {
	isMelaketAgent: 'melaket',
	isMelaketAgentAndCanGoOverQuantities: 'melaketm',
	isCheckerAgent: 'checker',
	isCheckerAndCanEdit: 'checkerm',
	isLikutManager: 'likutmanager',
} as const;

@Injectable({
	providedIn: 'root',
})
export class LikutService {
	constructor(private _ss: StoreService, private _text: TextService) {
		this.handleLikutInit();
	}
	likutOpened: LikutFromSql[] = [];
	likutOpenedNewRoutesState: { sub: LikutSubSQL[]; task: LikutDisplayMain } = {
		sub: [],
		task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0, address: '', city: '', quantitiesMatch: true },
	};

	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	likutAdminTypes: Record<typeof LIKUT_ADMIN_TYPES[number], boolean> = LIKUT_ADMIN_TYPES.reduce((p, c) => {
		p[c] = false;
		return p;
	}, {} as Record<typeof LIKUT_ADMIN_TYPES[number], boolean>);

	canSeeManageOrder = false;

	canSeeManageCertainStatuses = false;

	canSeeManageAndAssignLikut = false;

	canSeeManageNotFulfilled = false;

	canSeeDashboard = false;

	canSeeNoStatus = false;

	isLikutAppActive$ = new BehaviorSubject(false);
	isLikutAppActiveWithAlternateRoutes$ = new BehaviorSubject(false);

	uniqueText = {
		homeScreenAction: 'התחל ליקוט',
		mainTasks: `משימות ליקוט`,
		teudaName: `תעודת ליקוט`,
		collected: `לוקט`,
		quantityCollected: { '0': `יחידות שלוקטו`, '0-2': 'אריזות שלוקטו', '1': 'כמות שלוקטה', '2': 'כמות שלוקטה' },
		name: {
			'1': 'שם מלקט',
			'2': 'שם בודק',
			'3': 'שם מטפל',
		},
		returnTask: 'החזרה לליקוט',
		returnTaskConfirmation: 'האם להחזיר לליקוט משימה זו?',
		manageTaskReportTitle: 'היסטוריה הזמנות ליקוט',
		manageCertainStatusReportTitle: 'הזמנות לטיפול',
		manageNotFulfilled: 'לא לוקט',
		manageReportTableHeaders1: ['תעודה', 'שם לקוח', 'שם מלקט', 'תאריך', 'שעה', 'שורות', 'סטטוס', 'אשר', 'בחר מלקט'],
		taskUpdatedSuccess: 'משימות ליקוט עודכנו בהצלחה',
		taskAssignmentReport: 'שיוך ליקוטים',
		manageNoStatus: 'הזמנות לליקוט',
	};

	get isMelaketAgent() {
		return this.likutAdminState(userAdminToValue.isMelaketAgent);
	}
	get isMelaketAgentAndCanGoOverQuantities() {
		return this.likutAdminState(userAdminToValue.isMelaketAgentAndCanGoOverQuantities);
	}

	get isCheckerAgent() {
		return this.likutAdminState(userAdminToValue.isCheckerAgent);
	}

	get isCheckerAgentAndCanEdit() {
		return this.likutAdminState(userAdminToValue.isCheckerAndCanEdit);
	}

	get isLikutManager() {
		return this.likutAdminState(userAdminToValue.isLikutManager);
	}

	private updateAdminType() {
		this.Admin ??= localStorage.getItem('Admin') as AdminTypes;

		if (!this.Admin) {
			return;
		}

		for (const admin of LIKUT_ADMIN_TYPES) {
			const isAdmin = this.isAdminLowerCase(admin);
			this.likutAdminTypes[admin] = isAdmin;
		}

		this.isLikutAppActive$.next(Object.values(this.likutAdminTypes).some(admin => admin));

		if (this.isLikutAppActive$.value) {
			let bool = this._ss.CustomerInformation.CustNum === '10123.6';
			this.isLikutAppActiveWithAlternateRoutes$.next(bool);
			console.log('alternate routes actived for likut activated:', bool);
		}
	}

	private isAdminLowerCase(value: typeof LIKUT_ADMIN_TYPES[number]) {
		// 'melaketM' includes both melaket AND melaketm
		if (!this.Admin) return false;
		return this.Admin.toLowerCase().includes(value);
	}

	private likutAdminState(propertyToLookup: typeof LIKUT_ADMIN_TYPES[number]) {
		const val = this.likutAdminTypes[propertyToLookup];
		if (!this.isLikutAppActive$.value) {
			this.isLikutAppActive$.next(val);
		}
		return val;
	}

	shouldSeeTextOver(value: LikutStatus): boolean {
		switch (value) {
			case '2':
				return this.likutAdminTypes['melaket'];
			case '3':
				return this.likutAdminTypes['checker'];

			default:
				return false;
		}
	}

	refreshAllAdminTypes() {
		this.updateAdminType();
	}

	handleSetupCanSeeReportsBasedOnCustomerInformation() {
		if (!this._ss.CustomerInformation?.LikutReportsCanSee) return;

		const reportsSplit: string = this._ss.CustomerInformation.LikutReportsCanSee.split(',');

		this.canSeeManageOrder = reportsSplit.includes('0');
		this.canSeeManageCertainStatuses = reportsSplit.includes('1');
		this.canSeeManageAndAssignLikut = reportsSplit.includes('2');
		this.canSeeManageNotFulfilled = reportsSplit.includes('3');
		this.canSeeDashboard = reportsSplit.includes('4');
		this.canSeeNoStatus = reportsSplit.includes('5');
	}

	handleLikutInit() {
		this.refreshAllAdminTypes();
		this.handleSetupCanSeeReportsBasedOnCustomerInformation();
		if (this.isLikutAppActive$.value) {
			this.replaceTextForLikut();
		}
	}

	private replaceTextForLikut() {
		this._text.updateTextStore(this.uniqueText);
	}

	resetLikutState() {
		this.likutOpened = [];
		this.likutOpenedNewRoutesState = {
			sub: [],
			task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0, address: '', city: '', quantitiesMatch: true },
		};
	}
}
