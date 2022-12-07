import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'displayAmountLeftToPay'
})
export class DisplayAmountLeftToPayPipe implements PipeTransform {

  transform(totalLeftToPay: number, chequeAmountFormValue:number,isEdittingReceipt:boolean,originalAmount:number): number {

    const toAdd = isEdittingReceipt ? originalAmount : 0

    return (totalLeftToPay + toAdd) - chequeAmountFormValue
  }

}
