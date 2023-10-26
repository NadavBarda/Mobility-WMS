import { Pipe, PipeTransform } from '@angular/core';
import { Product } from '../Interfaces/product';

@Pipe({
	name: 'weightType',
	pure: false,
})
export class WeightTypePipe implements PipeTransform {
	transform(product: Product, quantity: 'single' | 'pack'): unknown {
		if (quantity === 'single') {
			if (!Object.hasOwn(product, 'Type')) return 'יחידות';
			if (!product.Type) {
				return 'משקל';
			}
		}

		return null;
	}
}
