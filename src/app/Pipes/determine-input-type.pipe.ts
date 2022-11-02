import { Pipe, PipeTransform } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Pipe({
  name: 'determineInputType'
})
export class DetermineInputTypePipe implements PipeTransform {

  transform(searchOpt: AbstractControl, inputNumeric: string): string {

    return (searchOpt.value == 'Barcode' && (inputNumeric == '1' || inputNumeric == '3')) || (searchOpt.value == 'Code' && (inputNumeric == '2' || inputNumeric == '3')) ? 'number' : 'text'
  }

}
