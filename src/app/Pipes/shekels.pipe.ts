import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'shekels'
})
export class ShekelsPipe implements PipeTransform {

  transform(value: string|number): string {
    return Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(+value);
  }

}
