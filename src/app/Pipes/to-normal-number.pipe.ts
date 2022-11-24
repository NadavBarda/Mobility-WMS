import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'toNormalNumber'
})
export class ToNormalNumberPipe implements PipeTransform {

  transform(value: string | number): string {
    return Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0, maximumFractionDigits: 2,
      useGrouping: false
    }).format(+value);
  }

}
