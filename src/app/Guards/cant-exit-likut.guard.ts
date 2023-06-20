import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanDeactivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { LikutService } from '../services/likut.service';

@Injectable({
	providedIn: 'root',
})
export class CantExitLikutGuard implements CanDeactivate<unknown> {
	constructor(private _likut: LikutService, private _router: Router) {}

	canDeactivate(
		component: unknown,
		currentRoute: ActivatedRouteSnapshot,
		currentState: RouterStateSnapshot,
		nextState?: RouterStateSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this._likut.likutOpened.length && !nextState.url.includes('finish')) {
			this._router.navigate([currentState.url.slice(1)])

			return false;
		}

		return true;
	}
}
