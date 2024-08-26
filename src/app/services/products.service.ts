import { inject, Injectable } from '@angular/core';
import { compress, decompress } from 'lz-string';
import { catchError, throwError } from 'rxjs';
import { Product2 } from '../Interfaces/all-products';
import { DocSpecialProduct } from '../Interfaces/SQL-morning-responses';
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

	async getDocSpecialProductsHashMap(filterByDocType: number, isVanSale?: boolean): Promise<Record<string, DocSpecialProduct> | null> {
		let specialDocProductIDs: DocSpecialProduct[] | null;
		if (isVanSale) {
			specialDocProductIDs = await new Promise<DocSpecialProduct[] | null>(resolve => {
				this._ss
					.getDocSpecialProducts()
					.pipe(catchError(() => throwError(() => resolve(null))))
					.subscribe({
						next: res => {
							if (res !== 'ConnectionError' && res !== 'RequestError') {
								localStorage.setItem('DocSpecialProducts', compress(JSON.stringify(res.recordset)));
								return resolve(res.recordset);
							}

							return resolve(null);
						},
					});
			});
		} else {
			const ls = localStorage.getItem('DocSpecialProducts');
			specialDocProductIDs = ls ? JSON.parse(decompress(ls)) : ls;
		}

		if (!specialDocProductIDs) return null;

		const filteredWithDoctype = specialDocProductIDs.filter(special => special.DocType === filterByDocType);

		if (!filteredWithDoctype.length) return null;

		return filteredWithDoctype.reduce((prev, curr) => {
			prev[curr.ProductID.toLowerCase()] = curr;
			return prev;
		}, {} as Record<string, DocSpecialProduct>);
	}
}
