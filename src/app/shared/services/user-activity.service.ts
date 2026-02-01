import { Injectable, NgZone } from '@angular/core';
import { fromEvent, merge, Observable, Subject, timer } from 'rxjs';
import { startWith, switchMap, throttleTime } from 'rxjs/operators';

export const DEFAULT_IDLE_TIME = 1000 * 60 * 2;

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
        .pipe(throttleTime(500))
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
  onIdle(idleTimeMs: number = DEFAULT_IDLE_TIME, repeat: boolean = false): Observable<number> {
    return this._activity$.pipe(
      startWith(null),
      switchMap(() => (repeat ? timer(idleTimeMs, idleTimeMs) : timer(idleTimeMs)))
    );
  }
}
