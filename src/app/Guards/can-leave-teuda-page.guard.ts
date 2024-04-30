import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRouteSnapshot, CanDeactivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { StoreService } from '../services/store.service';

@Injectable({
	providedIn: 'root',
})
export class CanLeaveTeudaPageGuard implements CanDeactivate<unknown> {
	constructor(private _ss: StoreService, private router: Router, private snackbar: MatSnackBar) {}
	canDeactivate(
		component: unknown,
		currentRoute: ActivatedRouteSnapshot,
		currentState: RouterStateSnapshot,
		nextState?: RouterStateSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (!this._ss.canLeaveTeudaPage) {
			this.router.navigate([currentState.url.slice(1)]);
			this.snackbar.open(' תעודה לא ניתן לעזוב את הדף לפני סיום שליחת', 'סגור', {
				duration: 3000,
				direction: 'rtl',
				panelClass: ['snack-bar'],
			});
		}
		return this._ss.canLeaveTeudaPage;
	}
}
