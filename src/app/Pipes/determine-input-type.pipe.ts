import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'determineInputType'
})
export class DetermineInputTypePipe implements PipeTransform {

  transform(searchOpt: ''|'Name'|'Barcode'|'Code', inputNumeric: ('0'|'1'|'2'|'3')): 'number'|'text' {

    return (
      searchOpt == 'Barcode'
      && (inputNumeric == '1' || inputNumeric == '3'))
      || (searchOpt == 'Code' && (inputNumeric == '2' || inputNumeric == '3') )
      ? 'number' : 'text'
  }

}
