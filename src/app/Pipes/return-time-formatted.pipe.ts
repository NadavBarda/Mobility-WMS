import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'returnTimeFormatted'
})
export class ReturnTimeFormattedPipe implements PipeTransform {

  transform(value: string|number|Date, ...args: unknown[]): string {
    try {

      return new Intl.DateTimeFormat('en-il',{hour: 'numeric', minute: 'numeric', second: 'numeric'}).format(new Date(value));
    } catch (error) {
      return ""
    }
  }

}
