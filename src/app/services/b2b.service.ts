import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { AdminTypes } from '../Interfaces/users';
import { StorageService } from './storage.service';
import { StoreService } from './store.service';

export const B2B_USERS = ['b2b', 'b2bp', 'b2bl', 'b2blm', 'b2bei', 'b2bnh', 'b2b1'];

@Injectable({
	providedIn: 'root',
})
//TODO Finish implementing this
export class B2bService {
	constructor(private _ss: StoreService, private _storage: StorageService) {
		this.initialInit();
	}

	Admin: AdminTypes | null = this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false }) as null | AdminTypes;
	admin$ = new BehaviorSubject(this.Admin);

	isB2BAgent$ = new BehaviorSubject(false);
	/**
	 * if user is b2bp or b2bm
	 */
	isB2BAgentNoPricesAndNoParameters$ = new BehaviorSubject(false);
	isB2BAgentAndNoDiscountsAndDates$ = new BehaviorSubject(false);
	isB2BAgentAndNoDiscountsAndDatesWithoutAlertWhenEnter$ = new BehaviorSubject(false);
	canSeeDebtsAsB2B = new BehaviorSubject(false);
	isB2BAgentAndSeeExtraInfo$ = new BehaviorSubject(false);

	isB2BStockTake$ = new BehaviorSubject(false);
	isNextB2BOrderStockTake$ = new BehaviorSubject(false);

	canClickOnProductExtraInfoTriangle$ = new BehaviorSubject(false);

	isAdminUser$ = new BehaviorSubject(false);

	//template
	/**
	 * returns the opposite of isB2BAgent$
	 */
	isNotB2BAgent$ = this.isB2BAgent$.pipe(map(boolean => !boolean));

	shouldStopLoginIfAlreadyLoggedIn$ = new BehaviorSubject(false);

	readonly entryTeudaText = `מינימום לאספקה 5000 ש"ח`;
	readonly confirmBeforeSendText = `אני מאשר הזמנה זו ומתחייב לתשלומה המלא ,גם אם לא אצרוך את
	ההזמנה מכל סיבה שהיא שאינה תלויה בספק.`;

	private initialInit() {
		this.admin$.subscribe(newValue => {
			newValue &&= newValue.toLowerCase() as AdminTypes;
			this.isB2BAgent$.next(newValue && newValue.includes('b2b'));
			this.isB2BStockTake$.next(newValue && newValue.includes('b2bsfira'));
			this.isB2BAgentNoPricesAndNoParameters$.next(newValue && (newValue.includes('b2bp') || newValue.includes('b2bm')));
			this.isB2BAgentAndNoDiscountsAndDates$.next(newValue && (newValue.includes('b2bei') || newValue.includes('b2bnh')));
			this.isB2BAgentAndNoDiscountsAndDatesWithoutAlertWhenEnter$.next(this.isB2BAgentAndNoDiscountsAndDates$.value && newValue !== 'b2bei');
			this.isAdminUser$.next(newValue === 'true');
			this.shouldStopLoginIfAlreadyLoggedIn$.next(!newValue || !newValue.includes('catalog'));
			this.canClickOnProductExtraInfoTriangle$.next(this.isB2BAgent$.value && newValue.includes('b2b1'));
			this.isB2BAgentAndSeeExtraInfo$.next(newValue && newValue.includes('b2bnh'));
		});
	}

	refreshAdmin(newValue?: string) {
		this.admin$.next((newValue as AdminTypes) || this.Admin || (this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false }) as AdminTypes));
		this.Admin = (newValue as AdminTypes) || this.Admin;
	}

	checkIfUserIsB2B(admin: string) {
		if (!admin) return false;
		return B2B_USERS.includes(admin.toLowerCase());
	}
}
