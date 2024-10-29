import { inject, Injectable } from '@angular/core';
import { LikutBarcodeDefinition, LikutBarcodeScanItem, LikutBarcodeScanWithNeccessarySQLColumns, LikutProductBarcode, LikutProductBarcodeWithDefinition, LikutSubSQL } from '@interfaces/likut';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, catchError, combineLatest, map, Observable, takeUntil, throwError } from 'rxjs';
import { LikutService } from './likut.service';

@Injectable({
	providedIn: 'root',
})
export class LikutScanService {
	private _likut = inject(LikutService);
	constructor() {}

	barcodeDefinitions$ = new BehaviorSubject<LikutBarcodeDefinition[]>([]);
	barcodeToProducts$ = new BehaviorSubject<LikutProductBarcode[]>([]);

	barcodeToProductsState$: Observable<LikutProductBarcodeWithDefinition[]> = combineLatest([this.barcodeToProducts$, this.barcodeDefinitions$]).pipe(
		map(([barcodeToProducts, barcodeDefinitions]) => {
			return barcodeToProducts.map(productWithBarcode => {
				const definition = barcodeDefinitions.find(def => def.Id === productWithBarcode.BarcodeDefId);
				return { definition, productWithBarcode };
			});
		}),
	);

	LikutBarcodeScans$ = new BehaviorSubject<LikutBarcodeScanItem[]>([]);

	// storage and fetch
	async handleGetBarcodeDefinitions(destroy$: Observable<void>) {
		return new Promise<void>(resolve => {
			this._likut
				.getBarcodeDefinitions()
				.pipe(
					catchError(() => throwError(() => resolve())),
					takeUntil(destroy$),
				)
				.subscribe({
					next: res => {
						if (typeof res === 'string') return resolve();

						this.barcodeDefinitions$.next(res.recordset);

						localStorage.setItem('barcodeDefinitions', compress(JSON.stringify(res.recordset)));

						resolve();
					},
					complete: () => {
						resolve();
					},
				});
		});
	}

	async handleGetBarcodeToProducts(destroy$: Observable<void>) {
		return new Promise<void>(resolve => {
			this._likut
				.getBarcodeToProducts()
				.pipe(
					catchError(() => throwError(() => resolve())),
					takeUntil(destroy$),
				)
				.subscribe({
					next: res => {
						if (typeof res === 'string') return resolve();

						this.barcodeToProducts$.next(res.recordset);

						localStorage.setItem('barcodeToProducts', compress(JSON.stringify(res.recordset)));

						resolve();
					},
					complete: () => {
						resolve();
					},
				});
		});
	}

	init() {
		this.getBarcodeInformationFromStorage();
	}

	getBarcodeInformationFromStorage() {
		const barcodeDefinitions = localStorage.getItem('barcodeDefinitions');
		const barcodeToProducts = localStorage.getItem('barcodeToProducts');

		if (barcodeDefinitions) {
			this.barcodeDefinitions$.next(JSON.parse(decompress(barcodeDefinitions)));
		}
		if (barcodeToProducts) {
			this.barcodeToProducts$.next(JSON.parse(decompress(barcodeToProducts)));
		}
	}

	// initial filter and match
	getBarcodesDefinitionsRelevantToLikutTask(likutTask: LikutSubSQL[]): LikutProductBarcodeWithDefinition[] {
		const productIDs = likutTask.map(task => task.ProductId);
		const definitions = this.barcodeDefinitions$.value;
		const barcodeToProducts = this.barcodeToProducts$.value;

		return barcodeToProducts
			.filter(barcodeToProduct => productIDs.includes(barcodeToProduct.ProductId))
			.map(barcodeToProduct => {
				const definition = definitions.find(def => def.Id === barcodeToProduct.BarcodeDefId);
				return { definition, productWithBarcode: barcodeToProduct };
			});
	}

	// handle user scan
	handleScanBarcodeCheckAndAddToHistory(payload: { barcode: string; productWithBarcodeDefinitions: LikutProductBarcodeWithDefinition[] }): LikutBarcodeScanItem | null {
		const { barcode, productWithBarcodeDefinitions } = payload;
		const productWithBarcodeDefinition = this.matchBarcodeToCorrectDefinition(barcode, productWithBarcodeDefinitions);
		if (!productWithBarcodeDefinition) return null;

		const { definition, productWithBarcode } = productWithBarcodeDefinition;
		const scanInfo = this.translateBarcodeToScanInfo({ barcode, definition, barcodeToProduct: productWithBarcode });
		this.LikutBarcodeScans$.next(this.LikutBarcodeScans$.value.concat(scanInfo));
		return scanInfo;
	}

	matchBarcodeToCorrectDefinition(barcode: string, productWithBarcodeDefinitions: LikutProductBarcodeWithDefinition[]): LikutProductBarcodeWithDefinition | undefined {
		return productWithBarcodeDefinitions.find(({ productWithBarcode, definition }) => this.isCorrectBarcodeForDefinition(barcode, definition, productWithBarcode));
	}

	isCorrectBarcodeForDefinition(barcode: string, definition: LikutBarcodeDefinition, barcodeToProduct: LikutProductBarcode): boolean {
		const { BarcodeLen, MakatLen, MakatLoc } = definition;
		const { IdFromBarcode } = barcodeToProduct;

		if (!BarcodeLen || !MakatLen || !MakatLoc || !barcode.length) return false;

		return barcode.length === BarcodeLen && barcode.slice(MakatLoc - 1, MakatLoc + MakatLen - 1) === IdFromBarcode;
	}

	translateBarcodeToScanInfo(payload: { barcode: string; definition: LikutBarcodeDefinition; barcodeToProduct: LikutProductBarcode }): LikutBarcodeScanItem {
		const { barcode, definition, barcodeToProduct } = payload;
		const { ProductId } = barcodeToProduct;
		const { PackageSug, QtyDot, QtyLen, QtyLoc, PackQTY, PackId } = definition;

		let quantity = this.barcodeToQuantity({ barcode, location: QtyLoc, length: QtyLen, dot: QtyDot });
		let packQuantity = this.barcodeToQuantity({ barcode, location: PackQTY, length: 1, dot: 1 });

		if (barcodeToProduct.QTYDefault) {
			quantity = barcodeToProduct.QTYDefault;
		}
		if (barcodeToProduct.QTYPackDefault) {
			packQuantity = barcodeToProduct.QTYPackDefault;
		}

		const tokef = this.barcodeToTokef({ barcode, definition });

		const timestamp = Date.now();

		const scanNum = this.LikutBarcodeScans$.value.filter(scan => scan.productId === ProductId).length + 1;

		const scanItem = { packQty: packQuantity, tokef, packageSug: PackageSug, packId: PackId, productId: ProductId, qty: quantity, rowId: 0, timestamp, scanNum };

		const rowId = this.handleGetTeudaLineNumFromOpenedTaskLikutSub(scanItem);

		return { ...scanItem, rowId };
	}

	handleGetTeudaLineNumFromOpenedTaskLikutSub(scanItem: LikutBarcodeScanItem): number {
		const { productId } = scanItem;
		const relevantProducts = this._likut.likutOpenedNewRoutesState.sub.filter(product => product.ProductId === productId);
		if (!relevantProducts.length) {
			throw 'no relevant products found';
		}

		const anyPackages = relevantProducts.find(product => product.TeudaPackQuantity > 0);

		if (anyPackages) {
			const lineWithUnfulfilledPackages = relevantProducts.find(p => p.TeudaPackQuantity < p.LikutPackQty);

			return (lineWithUnfulfilledPackages ? lineWithUnfulfilledPackages : relevantProducts[relevantProducts.length - 1]).TeudaLineNum;
		}

		const anySingles = relevantProducts.find(product => product.TeudaQuantity > 0);

		if (anySingles) {
			const lineWithUnfulfilledSingles = relevantProducts.find(p => p.TeudaQuantity < p.LikutQty);

			return (lineWithUnfulfilledSingles ? lineWithUnfulfilledSingles : relevantProducts[relevantProducts.length - 1]).TeudaLineNum;
		}

		throw 'item with no quantities found';
	}

	barcodeToQuantity(payload: { barcode: string; location?: number; length?: number; dot?: number }): number | null {
		const { barcode, location, length, dot } = payload;
		const quantity = null;
		if (!barcode || location == null || !length || dot == null) return quantity;

		const zeroBasedLocation = location - 1;

		const quantitySlice = barcode.slice(zeroBasedLocation, zeroBasedLocation + length);

		return Number(quantitySlice.slice(0, dot) + '.' + quantitySlice.slice(dot));
	}

	barcodeToTokef(payload: { barcode: string; definition: LikutBarcodeDefinition }): string {
		const { barcode, definition } = payload;
		const day = definition.TokefDay || 0;
		const month = definition.TokefMonth || 0;
		const year = definition.TokefYear || 0;
		const yearLength = definition.YearSegment != null ? definition.YearSegment - 1 : 0;
		return `${barcode.slice(day - 1, day + 1)}/${barcode.slice(month - 1, month + 1)}/${barcode.slice(year - 1, year + yearLength)}`;
	}
}
