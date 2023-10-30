import { Pipe, PipeTransform } from '@angular/core';
import { Product } from '../Interfaces/product';

@Pipe({
	name: 'weightType',
})
export class WeightTypePipe implements PipeTransform {
	transform(product: Product, quantity: 'single' | 'pack'): string {
		if (quantity === 'single') {
			if (!('Type' in product)) return 'יחידות';
			if (!product.Type) {
				return 'משקל';
			}

			//fallback
			return 'יחידות';
		}

		return '';
	}
}
