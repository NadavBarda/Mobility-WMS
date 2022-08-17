import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'unformatPhoneNumber'
})
export class UnformatPhoneNumberPipe implements PipeTransform {

  transform(value: string | null): string | void {
    if (!value) return
    const returnValue = value.replace(/\D/gm, "").split('')
    returnValue.unshift('972')
    return returnValue.join('')
  }

}
