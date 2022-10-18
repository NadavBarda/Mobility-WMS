import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'returnMonthHebrew'
})
export class ReturnMonthHebrewPipe implements PipeTransform {

  transform(value: number|string, ...args: unknown[]): string|null {
    const arr = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]

    if (typeof value === 'number' || !isNaN(+value) && +value >= 0 && +value <= 11){
      return arr[value]
    }

    return null

  }

}
