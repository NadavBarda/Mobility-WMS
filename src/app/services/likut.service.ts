import { Injectable } from '@angular/core';
import { LikutFromSql } from '../Interfaces/likut';

@Injectable({
	providedIn: 'root',
})
export class LikutService {
	likutOpened: LikutFromSql[] = [];

	text = {
		updatingLikut: 'מעדכן משימות',
		date: '',
		updatingGeneral: 'טוען אנא המתן...',
		search: 'חיפוש',
		likutTasks: 'משימות ליקוט',
		totalTeudot: 'תעודות',
		totalRow: 'שורות',
		notFound: ['אופס, לא מצאנו את מה שחיפשתם', 'כדאי לבדוק איות או לנסות לחפש לפי פרמטר אחר'],
		reports: 'דוחות',
		updateTasks: 'עדכן משימות',
		updatingTasks: 'מעדכן משימות...',
		alreadyOpenedByMsg: 'משימה זו כבר נפתחה ע"י סוכן',
		updateNearFinish: 'כבר מסיימים...',
		taskConnectionError: 'ישנה תקלה בשרת, לא ניתן לראות משימות',
		teudaName: 'תעודת ליקוט',
		teudaNum: 'אסמכתא',
		ordered: 'הוזמן',
		collected: 'לוקט',
		quantityUpdateTitle: 'עדכון כמות לפריט',
		quantityOrdered: 'כמות שהוזמנה',
		quantityCollected: 'כמות שלוקטה',
	};

	constructor() {}
}
