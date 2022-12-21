import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'shouldCheckboxBeMarked'
})
export class ShouldCheckboxBeMarkedPipe implements PipeTransform {

  transform(client:any,arr:any[]): boolean {
    return arr.includes(client);
  }

}
