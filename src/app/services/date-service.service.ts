import { Injectable } from '@angular/core';
import { Time } from './util.service';

@Injectable({
  providedIn: 'root'
})
export class DateServiceService {

  constructor() { }

  translateDateForSQLServer(date?: Date | string) {
    return this.translateDate(date || new Date(), 'toSQL')
  }

  translateDateForWebISO(date?: Date | string) {
    return this.translateDate(date || new Date(), 'fromSQL')
  }

  private translateDate(date: Date | string, mode: 'fromSQL' | 'toSQL'): Date {

    if (typeof date === 'string') {
      date = new Date(date);
    }

    if (mode === 'fromSQL') {
      return new Date(new Date(date).getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds);
    }

    if (mode === 'toSQL') {
      return new Date(new Date(date).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds);
    }

    return new Date(date)
  }
}
