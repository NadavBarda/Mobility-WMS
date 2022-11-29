import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanDeactivate, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { ClienthovotComponent } from './../components/clienthovot/clienthovot.component';
import { ReceiptsService } from 'src/app/services/receipts.service';

@Injectable({
  providedIn: 'root'
})
export class IsReceiptNotSavedGuard implements CanDeactivate<unknown> {
  constructor(private _receipt:ReceiptsService){}
  canDeactivate(
    component: ClienthovotComponent,
    currentRoute: ActivatedRouteSnapshot,
    currentState: RouterStateSnapshot,
    nextState?: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      console.log('passed');
      console.log(this._receipt.isWritingNewReceipt);
      if (this._receipt.isWritingNewReceipt){
        return false
      }

    return true;
  }
  
}
