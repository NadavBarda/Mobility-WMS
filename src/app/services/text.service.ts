import { Injectable } from '@angular/core';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class TextService {
	constructor(private _ss: StoreService) {}

	packQuantityText = this._ss.CustomerInformation?.PackQuantityText === '1' ? 'כמות' : 'אריזות';

	store = {
		shared: {
			updatingTasks: `מעדכן משימות`,
			date: '',
			updatingGeneral: 'טוען אנא המתן...',
			search: 'חיפוש',
			barcodeNotFound: ['ברקוד מוצר ', ' לא נמצא.'],
			totalTeudot: 'תעודות',
			totalRow: 'שורות',
			notFound: ['אופס, לא מצאנו את מה שחיפשתם', 'כדאי לבדוק איות או לנסות לחפש לפי פרמטר אחר'],
			reports: 'דוחות',
			updateTasks: `עדכן משימות`,
			alreadyOpenedByMsg: `משימה זו כבר נפתחה ע"י סוכן `,
			updateNearFinish: 'כבר מסיימים...',
			taskConnectionError: `ישנה תקלה בשרת, לא ניתן לראות משימות`,
			missingStoredData: 'לא נמצאו פריטים, יש צורך בעדכון נתונים',
			teudaNum: `אסמכתא`,
			ordered: `הוזמן`,
			quantityUpdateTitle: `עדכון כמות לפריט`,
			showingNumberOfProducts: ['מציג', 'מוצרים'],
			totalProducts: 'סה"כ פריטים',
			totalQuantity: 'סה"כ כמות',
			goBack: 'חזרה',
			barcodeError: {
				unsupported: 'קורא ברקוד אינו נתמך במכשיר זה',
				needsCameraAccess: 'יש לאפשר גישה למצלמה כדי להפעיל סורק ברקוד',
			},
			signature: 'חתימה',
			remarks: 'הערות',
			send: 'שלח',
			save: 'שמור',
			couldntPatch: `ישנה תקלה בשרת, לא ניתן לעדכן משימה`,
			backToLikut: `חזור למשימות`,
			processSuccessful: ['בוצע בהצלחה!', 'משימה עודכנה בהצלחה'],
			homepage: 'דף הבית',
		},
		likut: {
			homeScreenCollection: 'התחל ליקוט',
			likutTasks: `משימות ליקוט`,
			teudaName: `תעודת ליקוט`,
			collected: `לוקט`,
			quantityOrdered: { '0': `יחידות שהוזמנו`, '0-2': 'אריזות שהוזמנו', '1': 'כמות שהוזמנה', '2': 'כמות שהוזמנה' },
			quantityCollected: { '0': `יחידות שלוקטו`, '0-2': 'אריזות שלוקטו', '1': 'כמות שלוקטה', '2': 'כמות שלוקטה' },
			name: {
				'1': 'שם מלקט',
				'2': 'שם בודק',
				'3': 'שם מטפל',
			},
			returnLikutTask: 'החזרה לליקוט',
			returnLikutTaskConfirmation: 'האם להחזיר לליקוט משימה זו?',
			confirmReturnLikut: 'החזר',
			declineReturnLikut: 'בטל',
			manageLikutReportTitle: 'היסטוריה הזמנות ליקוט',
			manageCertainStatusReportTitle: 'הזמנות לטיפול',
			manageNotFulfilled: 'לא לוקט',
			manageLikutReportTableHeaders: ['תעודה', 'שם לקוח', 'שם מלקט', 'תאריך', 'שעה', 'שורות', 'סטטוס', 'אשר', 'בחר מלקט'],
			changeStatusConfirmation: 'האם הנך בטוח שתרצה לשנות סטטוס לתעודות אלה?',
			noStatusChecked: 'לא סומנו תעודות',
			likutUpdatedSuccess: 'משימות ליקוט עודכנו בהצלחה',
			likutAssignment: 'שיוך ליקוטים',
			dashboard: 'תמונת מצב',
			manageNoStatus: 'הזמנות לליקוט',
			cantFinishCheckAlert: 'לא כל הפריטים סומנו, אין אפשרות לסיים את הבדיקה',
		},
		truckLoading: {
			homeScreenLoading: 'התחל העמסה',
			truckTasks: `משימות העמסה`,
			teudaName: `תעודת העמסה`,
			name: {
				'1': 'שם מעמיס',
				'2': 'שם הנג',
				'3': 'שם מנהל',
			},
			backToTasks: `חזור למשימות`,
			confirmReturnLikut: 'החזר',
			declineReturnLikut: 'בטל',
		},
	};
}
