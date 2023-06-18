import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LikutFromSql } from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';

const LIKUT_ADMIN_TYPES = ['melaket', 'checker', 'checkerM'] as const;

@Injectable({
	providedIn: 'root',
})
export class LikutService {
	constructor(private _router: Router) {}
	likutOpened: LikutFromSql[] = [];

	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	isMelaketAgent = this.Admin && this.Admin.toLowerCase().includes('melaket');
	isCheckerAgent = this.Admin && this.Admin.toLowerCase().includes('checker');
	isCheckerAgentAndCanEdit = this.Admin && this.Admin.includes('checkerM');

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
		quantityCollected: `כמות שלוקטה`,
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
	};

	private updateAdminType(value: typeof LIKUT_ADMIN_TYPES[number]) {
		this.Admin ??= localStorage.getItem('Admin') as AdminTypes;

		if (!this.Admin) {
			this._router.navigate(['home']);
		}

		if (value === 'checker') {
			this.isCheckerAgent = this.Admin.toLowerCase().includes(value);
		}

		if (value === 'checkerM') {
			this.isCheckerAgentAndCanEdit = this.Admin.includes(value);
		}

		if (value === 'melaket') {
			this.isMelaketAgent = this.Admin.toLowerCase().includes(value);
		}
	}

	refreshAllAdminTypes() {
		for (const admin of LIKUT_ADMIN_TYPES) {
			this.updateAdminType(admin);
		}
	}
}
