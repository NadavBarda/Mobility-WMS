import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'toMatrix',
})
export class ToMatrixPipe implements PipeTransform {
  transform(arr: any[], n: number, ...args: any[]): any[][] {
    if (args[0] && (typeof args[0] == 'number' || typeof args[0] == 'string')) {
      // if user is on PC. Currently only relevant for foie-gras

      let num = +args[0] - 1100;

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
