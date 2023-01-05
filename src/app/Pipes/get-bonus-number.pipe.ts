import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'getBonusNumber'
})
export class GetBonusNumberPipe implements PipeTransform {

  transform(bonus: number, showProduct:string,specificCompanyVersion:string,teudaQty?:number,teudaPackQty?:number,unitsPerPack?:number): number {

    if (!showProduct || showProduct !== '7' && showProduct !== '8' && specificCompanyVersion !== '1') {
      return bonus;
    }

    if ((showProduct === '7' ||showProduct === '8' || specificCompanyVersion === '1') && !unitsPerPack) throw new Error('unitPerPack is required for showProduct 7 and specificCompanyVersion 1');
      return bonus + teudaQty + teudaPackQty * unitsPerPack;

  }

}
