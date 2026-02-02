import { Injectable, isDevMode, NgZone } from '@angular/core';

import { fromEvent, merge, Observable, Subject, timer } from 'rxjs';
import { startWith, switchMap, throttleTime } from 'rxjs/operators';

export const DEFAULT_IDLE_TIME = 120_000;
export const TEST_IDLE_TIME = 10_000;
const THROTTE_TIME = 500;

@Injectable({
  providedIn: 'root',
})
export class UserActivityService {
  private _activity$ = new Subject<void>();

  constructor(private ngZone: NgZone) {
    this.initListener();
  }

  private initListener() {
    this.ngZone.runOutsideAngular(() => {
      merge(
        fromEvent(document, 'mousemove'),
        fromEvent(document, 'keydown'),
        fromEvent(document, 'click'),
        fromEvent(document, 'scroll'),
        fromEvent(document, 'touchstart')
      )
        .pipe(throttleTime(THROTTE_TIME))
        .subscribe(() => {
          this._activity$.next();
        });
    });
  }

  /**
   * Returns an observable that starts emitting after the user has been inactive for 'idleTimeMs'.
   * If 'repeat' is true, it continues to emit every 'idleTimeMs' while inactive.
   * If 'repeat' is false, it emits once.
   */
  onIdle(idleTimeMs: number = DEFAULT_IDLE_TIME, repeat: boolean = true): Observable<number> {
    const idleTime = isDevMode() ? TEST_IDLE_TIME : idleTimeMs;

    return this._activity$.pipe(
      startWith(null),
      switchMap(() => (repeat ? timer(idleTime, idleTime) : timer(idleTime)))
    );
  }
}
