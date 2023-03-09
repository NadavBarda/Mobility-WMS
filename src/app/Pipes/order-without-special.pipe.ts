import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'orderWithoutSpecial'
})
export class OrderWithoutSpecialPipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }

}
