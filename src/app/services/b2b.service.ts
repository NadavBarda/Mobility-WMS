import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, shareReplay, Subscription } from 'rxjs';
import { AdminTypes } from '../Interfaces/users';
import { StorageService } from './storage.service';
import { StoreService } from './store.service';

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
	canSeeDebtsAsB2B = new BehaviorSubject(false);

	isAdminUser$ = new BehaviorSubject(false);

	//template
	/**
	 * returns the opposite of isB2BAgent$
	 */
	isNotB2BAgent$ = this.isB2BAgent$.pipe(map(boolean => !boolean));

	shouldStopLoginIfAlreadyLoggedIn$ = new BehaviorSubject(false);

	private initialInit() {
		this.admin$.subscribe(newValue => {
			this.isB2BAgent$.next(newValue && newValue.toLowerCase().includes('b2b'));
			this.isB2BAgentNoPricesAndNoParameters$.next(newValue && (newValue.toLowerCase().includes('b2bp') || newValue.toLowerCase().includes('b2bm')));
			this.isAdminUser$.next(newValue === 'true');
			this.shouldStopLoginIfAlreadyLoggedIn$.next(!newValue || !newValue.includes('catalog'));
		});
	}

	refreshAdmin(newValue?: string) {
		this.admin$.next((newValue as AdminTypes) || this.Admin || (this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false }) as AdminTypes));
		this.Admin = (newValue as AdminTypes) || this.Admin;
		// this.canSeeDebtsAsB2B.next(this._ss.CustomerInformation)
	}
}
