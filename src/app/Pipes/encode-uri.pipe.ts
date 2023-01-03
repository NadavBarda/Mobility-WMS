import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'encodeURI'
})
export class EncodeURIPipe implements PipeTransform {

  transform(picName: string): string {
    return encodeURIComponent(picName);
  }

}
