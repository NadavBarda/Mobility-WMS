import { Pipe, PipeTransform } from '@angular/core';
import { Product2 } from '@interfaces/all-products'; // Adjust path as needed
import { genericSearchingFunction, genericSearchingFunction2 } from '@utils/functions'; // Adjust path as needed

@Pipe({
  name: 'filterProducts',
  standalone: true,
})
export class FilterProductsPipe implements PipeTransform {
  transform(products: Product2[], query: string, keys: string[]): Product2[] {
    // 1. If no query, return the first 50 (your original logic)
    if (!query) {
      return products.slice(0, 50);
    }

    return genericSearchingFunction2(query, products, keys as (keyof Product2)[]);
  }
}
