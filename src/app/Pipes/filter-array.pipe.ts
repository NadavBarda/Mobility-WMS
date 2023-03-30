import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterArray'
})
export class FilterArrayPipe implements PipeTransform {

  transform(arr: any[], ...args: unknown[]): any[] {
    return arr.filter(a => a);
  }

}
