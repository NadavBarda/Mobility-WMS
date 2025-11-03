import { Pipe, PipeTransform } from '@angular/core';
import { genericSearchingFunction2 } from '@utils/functions';
import { Product } from '@interfaces/SQL-morning-responses';

@Pipe({
  name: 'filterProducts',
  standalone: true,
})
export class FilterProductsPipe implements PipeTransform {
  transform(products: Product[], query: string, keys: string[]): Product[] {
    if (!query) {
      return products.slice(0, 50);
    }

    return genericSearchingFunction2(query, products, keys as (keyof Product)[]);
  }
}
