import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { StoreService } from '../services/store.service';
import { StorageService } from 'src/app/services/storage.service';
import { UserService } from '../services/user.service';

@Injectable({
	providedIn: 'root',
})
export class IsLoggedInGuard implements CanActivate {
	constructor(private _storage: StorageService, private _ss: StoreService, private _router: Router, private _user: UserService) {}
	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this._ss.CustomerInformation === null) {
			(async () => {
				if (this._storage.doesKeyExistInStorage('CustomerInformation')) {
					this._ss.CustomerInformation = this._storage.getAndParseCustomerInformation();
				} else {
					this._router.navigate(['login']);
				}
			})();
		}

		const result = this._user.updateUserAndRouteIfNotLoggedIn();
		// if (!result) return false;

		return true;
	}
}
