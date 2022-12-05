import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'displayAmountLeftToPay'
})
export class DisplayAmountLeftToPayPipe implements PipeTransform {

  transform(totalLeftToPay: number, chequeAmountFormValue:number,isEdittingReceipt:boolean,originalAmount:number): number {
    if (isEdittingReceipt){
      return totalLeftToPay + originalAmount - chequeAmountFormValue
    }
    return totalLeftToPay - chequeAmountFormValue
  }

}
