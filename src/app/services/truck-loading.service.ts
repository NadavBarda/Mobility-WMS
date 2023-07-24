import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { TruckLoadingMainSQL } from '../Interfaces/truck-loading';
// import { LikutStatus } from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';
import { StoreService } from './store.service';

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
	constructor(private _ss: StoreService) {
		this.handleTruckLoadingInit();
	}
	truckLoadOpened: TruckLoadingMainSQL[] = [];

	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	truckLoadingAdminTypes: Record<typeof TRUCK_LOADING_ADMIN_TYPES[number], boolean> = TRUCK_LOADING_ADMIN_TYPES.reduce((p, c) => {
		p[c] = false;
		return p;
	}, {} as Record<typeof TRUCK_LOADING_ADMIN_TYPES[number], boolean>);

	isTruckLoadingAppActive$ = new BehaviorSubject(false);

	get isMaamisAgent() {
		return this.truckAdminState(userAdminToValue.isMaamisAgent);
	}
	get isNahagAgent() {
		return this.truckAdminState(userAdminToValue.isNahagAgent);
	}
	get isBothMaamisAndNahag() {
		return this.truckAdminState(userAdminToValue.isBothMaamisAndNahag);
	}

	get isTruckLoadingManager() {
		return this.truckAdminState(userAdminToValue.isTruckLoadingManager);
	}

	text = {
		updatingTasks: `מעדכן משימות`,
		homeScreenLoading: 'התחל העמסה',
		date: '',
		updatingGeneral: 'טוען אנא המתן...',
		search: 'חיפוש',
		truckTasks: `משימות העמסה`,
		totalTeudot: 'תעודות',
		totalRow: 'שורות',
		notFound: ['אופס, לא מצאנו את מה שחיפשתם', 'כדאי לבדוק איות או לנסות לחפש לפי פרמטר אחר'],
		reports: 'דוחות',
		updateTasks: `עדכן משימות`,
		alreadyOpenedByMsg: `משימה זו כבר נפתחה ע"י סוכן `,
		updateNearFinish: 'כבר מסיימים...',
		taskConnectionError: `ישנה תקלה בשרת, לא ניתן לראות משימות`,
		missingStoredData: 'לא נמצאו פריטים, יש צורך בעדכון נתונים',
		teudaName: `תעודת העמסה`,
		teudaNum: `אסמכתא`,
		ordered: `הוזמן`,
		// quantityUpdateTitle: `עדכון כמות לפריט`,
		// quantityOrdered: { '0': `יחידות שהוזמנו`, '0-2': 'אריזות שהוזמנו', '1': 'כמות שהוזמנה', '2': 'כמות שהוזמנה' },
		// quantityCollected: { '0': `יחידות שלוקטו`, '0-2': 'אריזות שלוקטו', '1': 'כמות שלוקטה', '2': 'כמות שלוקטה' },
		showingNumberOfProducts: ['מציג', 'מוצרים'],
		totalProducts: 'סה"כ פריטים',
		totalQuantity: 'סה"כ כמות',
		goBack: 'חזרה',
		barcodeError: {
			unsupported: 'קורא ברקוד אינו נתמך במכשיר זה',
			needsCameraAccess: 'יש לאפשר גישה למצלמה כדי להפעיל סורק ברקוד',
		},
		name: {
			'1': 'שם מעמיס',
			'2': 'שם הנג',
			'3': 'שם מנהל',
		},
		signature: 'חתימה',
		remarks: 'הערות',
		send: 'שלח',
		save: 'שמור',
		couldntPatch: `ישנה תקלה בשרת, לא ניתן לעדכן משימה`,
		backToTasks: `חזור למשימות`,
		processSuccessful: ['בוצע בהצלחה!', 'משימה עודכנה בהצלחה'],
		// returnLikutTask: 'החזרה לליקוט',
		// returnLikutTaskConfirmation: 'האם להחזיר לליקוט משימה זו?',
		confirmReturnLikut: 'החזר',
		declineReturnLikut: 'בטל',
		homepage: 'דף הבית',
		// manageLikutReportTitle: 'היסטוריה הזמנות ליקוט',
		// manageCertainStatusReportTitle: 'הזמנות לטיפול',
		// manageNotFulfilled: 'לא לוקט',
		// manageLikutReportTableHeaders: ['תעודה', 'שם לקוח', 'שם מלקט', 'תאריך', 'שעה', 'שורות', 'סטטוס', 'אשר', 'בחר מלקט'],
		// changeStatusConfirmation: 'האם הנך בטוח שתרצה לשנות סטטוס לתעודות אלה?',
		// noStatusChecked: 'לא סומנו תעודות',
		// likutUpdatedSuccess: 'משימות ליקוט עודכנו בהצלחה',
		barcodeNotFound: ['ברקוד מוצר ', ' לא נמצא.'],
		// likutAssignment: 'שיוך ליקוטים',
		// dashboard: 'תמונת מצב',
		// manageNoStatus: 'הזמנות לליקוט',
		// cantFinishCheckAlert: 'לא כל הפריטים סומנו, אין אפשרות לסיים את הבדיקה',
	};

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

	// shouldSeeTextOver(value: string): boolean {
	// 	switch (value) {
	// 		case '2':
	// 		// return this.truckLoadingAdminTypes['melaket'];
	// 		case '3':
	// 		// return this.truckLoadingAdminTypes['checker'];

	// 		default:
	// 			return false;
	// 	}
	// }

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
	}
}
