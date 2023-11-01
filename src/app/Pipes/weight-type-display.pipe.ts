import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'weightTypeDisplay'
})
export class WeightTypeDisplayPipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }

}
