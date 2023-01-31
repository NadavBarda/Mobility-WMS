import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'showProduct'
})
export class ShowProductPipe implements PipeTransform {

  transform(showProduct:string|undefined): boolean {
    //_ss.CustomerInformation.ShowProduct coming in from CUSTOMERS
    const relevantValues = ['7', '8', '9', '10'];
    return showProduct && relevantValues.includes(showProduct);
  }

}
