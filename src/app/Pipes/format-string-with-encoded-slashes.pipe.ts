import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatStringWithEncodedSlashes'
})
export class FormatStringWithEncodedSlashesPipe implements PipeTransform {

  transform(str: string): unknown {
    return str.replace(/\//g, '%2F').replace(/\\/g, '%5C')
  }

}
