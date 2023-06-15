import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Route, RouterStateSnapshot, UrlSegment, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { LikutService } from '../services/likut.service';

@Injectable({
	providedIn: 'root',
})
export class EmptyOpenLikutGuard implements CanActivate {
	constructor(private _likut: LikutService) {}

	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
		if (!this._likut.likutOpened.length) {
			return false;
		}

		return true;
	}
}
