import { Injectable } from '@angular/core';
import { decompress } from 'lz-string';
import { AllOrder, Product2 } from '../Interfaces/all-products';
import { MustIncludeProducts, MustIncludeProductsActions, MustIncludeProductsParsed } from '../Interfaces/SQL-morning-responses';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class MustIncludeProductsService {
	private readonly operators = {
		gt: (a: number, b: number) => a > b,
		lt: (a: number, b: number) => a < b,
		gtTotal: (a: number, b: number) => a > b,
		ltTotal: (a: number, b: number) => a < b,
	};
	constructor(private _ss: StoreService) {}

	showAgentSelectionInManagement = false;
	showDoctypeSelectionInManagement = false;

	private checkResult(result: 'ok' | MustIncludeProductsActions, productIds: string[]): { result: 'ok' | MustIncludeProductsActions; productIds: string[] } {
		return { result, productIds };
	}

	handleCheckMustIncludeProducts(allOrder: AllOrder[]): { result: 'ok' | MustIncludeProductsActions; productIds: string[] } {
		const productIds = [];
		if (this._ss.CustomerInformation.MustIncludeProducts !== '1') return this.checkResult('ok', productIds);
		const storedMustIncludeProducts = localStorage.getItem('MustIncludeProducts');

		if (!storedMustIncludeProducts) return this.checkResult('ok', productIds);

		const parsed: MustIncludeProducts[] = JSON.parse(decompress(storedMustIncludeProducts));

		const relevantLines: MustIncludeProductsParsed[] = parsed
			.filter(
				line =>
					(!line.doctype || line.doctype === this._ss.DocType) &&
					(!line.agent || line.agent === this._ss.AgentIdConnected) &&
					(!line.clientid || line.clientid === this._ss.OneClientInfo.ClientId),
			)
			.map(line => (!line ? line : { ...line, JSON: JSON.parse(line.JSON) }));

		if (!relevantLines.length) return this.checkResult('ok', productIds);

		const activeProducts = new Set(allOrder.map(order => order.ProductId.toLowerCase()));

		for (const mustIncludeLine of relevantLines) {
			if (!mustIncludeLine.JSON.productsA.some(product => activeProducts.has(product.toLowerCase()))) continue;

			let quantitiesA = [...activeProducts]
				.map(product => {
					const order = allOrder.find(order => order.ProductId.toLowerCase() === product.toLowerCase());

					if (!order) return 0;

					return (order.TeudaPackQuantity || 0) * (order.ItemPack || 1) + (order.TeudaQuantity || 0);
				})
				.filter(quantity => !!quantity);

			if (mustIncludeLine.JSON.operator === 'gtTotal' || mustIncludeLine.JSON.operator === 'ltTotal') {
				quantitiesA = [quantitiesA.reduce((acc, curr) => acc + curr, 0)];
			}

			const areQuantitiesOk = quantitiesA.every(quantity => !this.operators[mustIncludeLine.JSON.operator](quantity, mustIncludeLine.JSON.quantity));

			if (areQuantitiesOk) continue;

			const productsB = mustIncludeLine.JSON.productsB.map(product => product.toLowerCase());
			const quantitiesB = new Set(
				allOrder.filter(product => productsB.includes(product.ProductId.toLowerCase()) && (product.TeudaPackQuantity || product.TeudaQuantity)).map(product => product.ProductId.toLowerCase()),
			);

			const areProductsOk = productsB.every(product => activeProducts.has(product) && quantitiesB.has(product));

			if (areProductsOk) continue;

			return this.checkResult(mustIncludeLine.JSON.action, productsB);
		}

		return this.checkResult('ok', productIds);
	}
}
