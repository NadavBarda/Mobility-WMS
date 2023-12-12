import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { StoreService } from '../services/store.service';
import { StorageService } from 'src/app/services/storage.service';

@Injectable({
	providedIn: 'root',
})
export class IsLoggedInGuard implements CanActivate {
	constructor(private _storage: StorageService, private _ss: StoreService, private _router: Router) {}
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

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this._router.navigate(['login']);
		}

		return true;
	}
}
