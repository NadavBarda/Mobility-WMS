import { inject, Injectable } from '@angular/core';
import { Product2 } from '../Interfaces/all-products';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class ProductsService {
	private _ss = inject(StoreService);

	constructor() {}

	filterOutOnlyProductsWithHistory(opts: { products: Product2[]; resetQTAswell?: boolean }): Product2[] {
		const { products, resetQTAswell } = opts;
		const filterFn = (product: Product2) => product.NumOfTimes > 0 && product.docquantity;
		if (resetQTAswell) {
			const finalProducts = [];
			for (const product of products) {
				product.qt = 0;
				if (filterFn(product)) {
					finalProducts.push(product);
				}
			}
			return finalProducts;
		}
		return products.filter(filterFn);
	}
}
