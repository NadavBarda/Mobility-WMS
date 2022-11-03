import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'returnTimeFormatted'
})
export class ReturnTimeFormattedPipe implements PipeTransform {

  transform(value: string|number|Date, ...args: unknown[]): string {
    try {

      // ISO Date comes with +3 hours because back can't turn hours properly

      // const HOURS = 2

      // const changedDate = new Date(value).getTime() - (1000 * 60 * 60 * HOURS) // hours

      return new Intl.DateTimeFormat('en-gb',{timeZone:'UTC',hour: 'numeric', minute: 'numeric', second: 'numeric'}).format(new Date(value));
    } catch (error) {
      return ""
    }
  }

}
