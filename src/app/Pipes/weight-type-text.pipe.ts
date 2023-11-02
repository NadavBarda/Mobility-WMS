import { Pipe, PipeTransform } from '@angular/core';
import { Product } from '../Interfaces/product';

const defaultSingle = 'יחידות';
const defaultPack = 'אריזות';

@Pipe({
	name: 'weightTypeText',
})
export class WeightTypeTextPipe implements PipeTransform {
	transform(product: Product, quantity: 'single' | 'pack'): string {
		if (quantity === 'single') {
			if (!('Type' in product)) return defaultSingle;
			const type = product.Type + '';
			if (type.includes('2')) {
				return defaultSingle;
			}

			if (!product.Type) {
				return 'משקל';
			}

			//fallback
			return defaultSingle;
		}

		if (quantity === 'pack') {
			if (!('Type' in product)) return defaultPack;

			const type = product.Type + '';

			if (type.includes('3')) {
				return 'קופסאות';
			}

			if (!product.Type || type.includes('4')) {
				return defaultPack;
			}

			//fallback
			return defaultPack;
		}

		return '';
	}
}
