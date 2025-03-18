import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { LikutClientsWarehouseDialogComponent } from '@components/likut-clients/likut-clients-warehouse-dialog.component';
import { Product2 } from '@interfaces/all-products';
import { LikutBarcodeDefinition, LikutProductBarcode, NewLikutMekabelWarehouseFormResult } from '@interfaces/likut';
import { AllProducts } from '@interfaces/SQL-morning-responses';
import { BarcodeService } from '@services/barcode.service';
import { BottomPopupService } from '@services/bottom-popup.service';
import { LikutScanService } from '@services/likut-scan.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { TextService } from '@services/text.service';
import { decompress } from 'lz-string';
import { Subject, takeUntil } from 'rxjs';

@Component({
	selector: 'app-change-warehouse',
	templateUrl: './change-warehouse.component.html',
	styleUrls: ['./change-warehouse.component.scss'],
})
export class ChangeWarehouseComponent implements OnInit {
	warehouseId: any;

	_ss = inject(StoreService);
	private _barcode = inject(BarcodeService);
	_likutScan = inject(LikutScanService);
	private _bottomPopup = inject(BottomPopupService);
	private _likutScanService = inject(LikutScanService);
	private _dialog = inject(MatDialog);
	public _text = inject(TextService);
	public _likut = inject(LikutService);

	constructor(private router: Router) {}

	destroy$ = new Subject<void>();
	allProductsForAddNewProductPopup: AllProducts[] = [];
	allProducts: any;
	response;
	weight;
	tokef;
	qty;
	CustImageDomain: string = this._ss.CustomerInformation?.CustImageDomain;

	cards = [];

	navigation = this.router.getCurrentNavigation();
	ngOnInit(): void {
		this.warehouseId = this.navigation?.extras.state?.['warehouse'];
		console.log(this.warehouseId);

		let products: any = localStorage.getItem('AllProducts') || '';
		products = JSON.parse(decompress(products)) as Product2[] | '';

		this.allProducts = (products as AllProducts[]).reduce((p, c) => {
			delete c.Stock;
			p[c.ProductId] = c;
			return p;
		}, {});
		this.allProductsForAddNewProductPopup = products;

		this.handleLikutScannerFunctionality();
	}

	openSnackbarForNoBarcode(barcodeScan: string) {
		this._bottomPopup.show(`לא נמצא פריט${barcodeScan}`);
	}

	handleOpenWarehouseDialog() {
		const clients = localStorage.getItem(`AllClients`);

		if (!clients) {
			alert(this._text.store.noClientsForMekabelError);
			return;
		}

		const anyClientsSaved = JSON.parse(decompress(clients));

		if (!anyClientsSaved?.length) {
			alert(this._text.store.noClientsForMekabelError);
			return;
		}

		const dialogRef = this._dialog.open(LikutClientsWarehouseDialogComponent, { width: '80vw' });

		dialogRef
			.afterClosed()
			.pipe(takeUntil(this.destroy$))
			.subscribe((result: NewLikutMekabelWarehouseFormResult | 'cancel' | undefined) => {
				this._likut.handleUpdateOpenMekabelTaskWithSupplierAndWarehouseAndResolveIfShouldRouteToLikutMekabel(result);
			});
	}

	handleLikutScannerFunctionality() {
		this._barcode
			.createBarcodeStream()
			.pipe(takeUntil(this.destroy$))
			.subscribe(async barcodeScan => {
				// if (this.canAddNewItemsAsMelaket || this.isLikutMekabel) {
				const definitions = this._likutScan.getBarcodesDefinitions([], { shouldFilterByRelevantTask: false });
				// console.log('definitions ' + JSON.stringify(definitions));
				const relevantBarcodeDefinition: LikutBarcodeDefinition | any = this._likutScan.matchBarcodeToCorrectDefinition(barcodeScan, definitions);
				// const { barcodeScan, relevantBarcodeDefinition.definition } = payload;

				console.log('relevantBarcodeDefinition ' + JSON.stringify(relevantBarcodeDefinition));
				if (relevantBarcodeDefinition) {
					console.log(barcodeScan);
					const prod: LikutProductBarcode | any = this.allProductsForAddNewProductPopup.find(prod => prod.ProductId === relevantBarcodeDefinition.productWithBarcode.ProductId);
					console.log('prod ' + JSON.stringify(prod));
					this.cards.push(JSON.stringify(prod));
					if (!prod) {
						this.openSnackbarForNoBarcode(barcodeScan);
						return;
					}
					this.response = prod;
					this.weight = this.deconstructBarcode(barcodeScan).weight;
					this.tokef = this._likutScanService.barcodeToTokef({ barcode: barcodeScan, definition: relevantBarcodeDefinition.definition });
					this.tokef = this.tokef?.replace('/', '') ?? this.tokef;
					console.log(this.tokef);
					this.qty = this._likutScanService.barcodeToQuantity({
						barcode: barcodeScan,
						location: relevantBarcodeDefinition.definition.QtyLoc,
						length: relevantBarcodeDefinition.definition.QtyLen,
						dot: relevantBarcodeDefinition.definition.QtyDot,
					});
					if (!this.response) {
						return;
					}
				} else {
					this.openSnackbarForNoBarcode(barcodeScan);
				}
			});
	}

	deconstructBarcode(barcode: string): { barcode: string; weight: number } {
		barcode = barcode
			.trim()
			.split('')
			.filter(char => char !== this._barcode.barcodePrefixCharacter && char !== this._barcode.barcodeSuffixCharacter)
			.join('');

		const weight = +barcode.slice(7, 12) / 1000;
		barcode = barcode.slice(1, 7);
		return { barcode, weight };
	}
}
