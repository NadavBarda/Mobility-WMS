import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { LikutFromSql, LikutStatus } from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';
import { StoreService } from './store.service';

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
	constructor(private _ss: StoreService) {
		this.handleLikutInit();
	}
	likutOpened: LikutFromSql[] = [];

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

	text = {
		updatingLikut: `מעדכן משימות`,
		homeScreenCollection: 'התחל ליקוט',
		date: '',
		updatingGeneral: 'טוען אנא המתן...',
		search: 'חיפוש',
		likutTasks: `משימות ליקוט`,
		totalTeudot: 'תעודות',
		totalRow: 'שורות',
		notFound: ['אופס, לא מצאנו את מה שחיפשתם', 'כדאי לבדוק איות או לנסות לחפש לפי פרמטר אחר'],
		reports: 'דוחות',
		updateTasks: `עדכן משימות`,
		updatingTasks: `מעדכן משימות`,
		alreadyOpenedByMsg: `משימה זו כבר נפתחה ע"י סוכן `,
		updateNearFinish: 'כבר מסיימים...',
		taskConnectionError: `ישנה תקלה בשרת, לא ניתן לראות משימות`,
		missingStoredData: 'לא נמצאו פריטים, יש צורך בעדכון נתונים',
		teudaName: `תעודת ליקוט`,
		teudaNum: `אסמכתא`,
		ordered: `הוזמן`,
		collected: `לוקט`,
		quantityUpdateTitle: `עדכון כמות לפריט`,
		quantityOrdered: { '0': `יחידות שהוזמנו`, '0-2': 'אריזות שהוזמנו', '1': 'כמות שהוזמנה', '2': 'כמות שהוזמנה' },
		quantityCollected: { '0': `יחידות שלוקטו`, '0-2': 'אריזות שלוקטו', '1': 'כמות שלוקטה', '2': 'כמות שלוקטה' },
		showingNumberOfProducts: ['מציג', 'מוצרים'],
		totalProducts: 'סה"כ פריטים',
		totalQuantity: 'סה"כ כמות',
		goBack: 'חזרה',
		barcodeError: {
			unsupported: 'קורא ברקוד אינו נתמך במכשיר זה',
			needsCameraAccess: 'יש לאפשר גישה למצלמה כדי להפעיל סורק ברקוד',
		},
		name: {
			'1': 'שם מלקט',
			'2': 'שם בודק',
			'3': 'שם מטפל',
		},
		signature: 'חתימה',
		remarks: 'הערות',
		send: 'שלח',
		save: 'שמור',
		couldntPatch: `ישנה תקלה בשרת, לא ניתן לעדכן משימה`,
		backToLikut: `חזור למשימות`,
		processSuccessful: ['בוצע בהצלחה!', 'משימה עודכנה בהצלחה'],
		returnLikutTask: 'החזרה לליקוט',
		returnLikutTaskConfirmation: 'האם להחזיר לליקוט משימה זו?',
		confirmReturnLikut: 'החזר',
		declineReturnLikut: 'בטל',
		homepage: 'דף הבית',
		manageLikutReportTitle: 'היסטוריה הזמנות ליקוט',
		manageCertainStatusReportTitle: 'הזמנות לטיפול',
		manageNotFulfilled: 'לא לוקט',
		manageLikutReportTableHeaders: ['תעודה', 'שם לקוח', 'שם מלקט', 'תאריך', 'שעה', 'שורות', 'סטטוס', 'אשר', 'בחר מלקט'],
		changeStatusConfirmation: 'האם הנך בטוח שתרצה לשנות סטטוס לתעודות אלה?',
		noStatusChecked: 'לא סומנו תעודות',
		likutUpdatedSuccess: 'משימות ליקוט עודכנו בהצלחה',
		barcodeNotFound: ['ברקוד מוצר ', ' לא נמצא.'],
		likutAssignment: 'שיוך ליקוטים',
		dashboard: 'תמונת מצב',
		manageNoStatus: 'הזמנות לליקוט',
		cantFinishCheckAlert: 'לא כל הפריטים סומנו, אין אפשרות לסיים את הבדיקה',
	};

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
	}

	private isAdminLowerCase(value: typeof LIKUT_ADMIN_TYPES[number]) {
		// 'melaketM' includes both melaket AND melaketm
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
	}
}
