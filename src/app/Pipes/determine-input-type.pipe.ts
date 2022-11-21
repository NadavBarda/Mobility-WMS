import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'determineInputType'
})
export class DetermineInputTypePipe implements PipeTransform {

  transform(searchOpt: string, inputNumeric: string): string {
    console.log({searchOpt});

    return (searchOpt == 'Barcode' && (inputNumeric == '1' || inputNumeric == '3')) || (searchOpt == 'Code' && (inputNumeric == '2' || inputNumeric == '3') ) ? 'number' : 'text'
  }

}
