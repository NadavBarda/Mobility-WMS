import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'toMatrix',
})
export class ToMatrixPipe implements PipeTransform {
  transform<T>(arr: T[], n: number, windowWidth?:string|number): T[][] {

    if (!arr.length) return []



    if (windowWidth && (typeof windowWidth == 'number' || typeof windowWidth == 'string')) {

      if (isNaN(+windowWidth)) return []

      // if user is on PC. Currently only relevant for foie-gras

      let num = +windowWidth - 1100;

      if (num > -1) {
        n = 3;
      }
      // if monitor is ultra-wide, for some reason?
      if (num > 250) {
        n += Math.floor(num / 250);
      }
    }

    const rows = Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => i);
    return rows.map((idx) => arr.slice(idx * n, idx * n + n));
  }
}
