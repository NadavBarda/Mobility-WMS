import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fixHashtagInUrl'
})
export class FixHashtagInUrlPipe implements PipeTransform {

  transform(picName: string): string {
    return picName.replace(/#/g, '%23');
  }

}
