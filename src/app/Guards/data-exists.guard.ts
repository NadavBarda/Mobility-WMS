import { Injectable, inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { DexieDbService } from '../shared/services/db/dexie-db.service';
import { firstValueFrom } from 'rxjs';
import { DbStores } from '../DB/db-stores.enum';

@Injectable({
  providedIn: 'root',
})
export class DataExistsGuard implements CanActivate {
  private _db = inject(DexieDbService);
  private _router = inject(Router);

  /**
   * Checks if specific IndexedDB stores contain data before allowing route activation.
   * Expects stores to be provided in route data: { expectedStores: [DbStores.Clients, ...] }
   */
  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree> {
    const expectedStores: DbStores[] = route.data['expectedStores'] || [];

    if (expectedStores.length === 0) {
      return true;
    }

    try {
      // Use for...of to allow sequential async checks
      for (const store of expectedStores) {
        const count = await firstValueFrom(this._db.count(store));
        if (count === 0) {
          console.warn(`[DataExistsGuard] Store "${store}" is empty. Redirecting to home.`);
          return this._router.parseUrl('/home');
        }
      }
      return true;
    } catch (error) {
      console.error('[DataExistsGuard] Error checking IndexedDB stores:', error);
      // Fallback to home if IndexedDB check fails
      return this._router.parseUrl('/home');
    }
  }
}
