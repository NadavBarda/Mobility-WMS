import { Injectable, OnDestroy, OnInit } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  fromEvent,
  map,
  merge,
  of,
  shareReplay,
  Subscription,
} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OnlineStatusService implements OnDestroy {
  networkStatusSub$: Subscription;
  networkStatus$ = new BehaviorSubject<boolean>(navigator.onLine);

  // better way to check online status, this is a root service so there's no need to unsubscribe
  // prettier-ignore
  isOnline$ = merge(
		of(navigator.onLine ?? false),
		fromEvent(window, 'online').pipe(map(() => true)),
		fromEvent(window, 'offline').pipe(map(() => false))
	).pipe(
		shareReplay(1),
		catchError(error => {
			console.error('Error in online status service:', error);
			return of(false);
		}),
	);

  constructor() {
    this.checkNetworkStatus();
  }

  ngOnDestroy(): void {
    if (this.networkStatusSub$) this.networkStatusSub$.unsubscribe();
  }

  checkNetworkStatus() {
    if (!this.networkStatusSub$) {
      this.networkStatusSub$ = merge(
        of(null),
        fromEvent(window, 'online'),
        fromEvent(window, 'offline')
      )
        .pipe(map(() => navigator.onLine))
        .subscribe((status) => {
          this.networkStatus$.next(status);
        });
    }
  }
}
