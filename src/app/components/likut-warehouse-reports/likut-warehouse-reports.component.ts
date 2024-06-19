import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { BehaviorSubject, catchError, combineLatest, concatMap, filter, iif, map, merge, Observable, of, startWith, Subject, switchMap, take, takeUntil, tap, withLatestFrom } from 'rxjs';
import {
	LikutPalletValidation,
	LikutWarehouse,
	LikutWarehouseInventoryDisplay,
	LikutWarehouseInventoryDisplayWithScans,
	LikutWarehouseInventoryPopupWithScanInfo,
	LikutWarehouseInventoryResponse,
} from 'src/app/Interfaces/likut';
import { ButtonTextPipe } from 'src/app/Pipes/button-text.pipe';
import { AlertService } from 'src/app/services/alert.service';
import { BarcodeService } from 'src/app/services/barcode.service';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LoadingService } from 'src/app/services/loading.service';
import { MAX_INT32 } from 'src/app/Utility/constants';

type InventoryReportPopupHeader = {
	key: string;
	textID: string;
	isDate?: boolean;
	isButton?: boolean;
};

type InventoryReportDisplayHeader = { key: string; headerClass: string; bodyClass: string; textID: string; isDate?: boolean; displayValid?: boolean };

@Component({
	selector: 'app-likut-warehouse-reports',
	templateUrl: './likut-warehouse-reports.component.html',
	styleUrls: ['./likut-warehouse-reports.component.scss'],
	// changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikutWarehouseReportsComponent implements OnInit, OnDestroy {
	constructor(
		private fb: FormBuilder,
		public _likutWarehouse: LikutWarehouseService,
		private _loading: LoadingService,
		private _barcode: BarcodeService,
		private _bottomPopup: BottomPopupService,
		private _alert: AlertService,
	) {}

	form = this.fb.nonNullable.group({
		search: [''],
		warehouses: [<string[]>[]],
	});

	pageMode$ = new BehaviorSubject<'inventory-report' | 'inventory-scan' | 'all-inventory-report'>('inventory-report');

	title$ = combineLatest([this.pageMode$, this._likutWarehouse.buttonsAndText$]).pipe(
		map(([mode, buttonsAndText]) => {
			switch (mode) {
				case 'inventory-report':
					return buttonsAndText['main_inventory_report'];
				case 'inventory-scan':
					return buttonsAndText['inventory-scan-title'];
				case 'all-inventory-report':
					return buttonsAndText['all-inventory-report-title'];

				default:
					return buttonsAndText['main_inventory_report'];
			}
		}),
	);
	showFilterPopup = false;

	shouldDisplaySearchAndFilter$ = this.pageMode$.pipe(map(mode => mode === 'inventory-report'));

	readonly defaultBodyClass = 'report-table__table-body-quantity';
	readonly defaultHeaderClass = 'report-table__table-head-quantity';
	readonly defaultClasses = {
		headerClass: this.defaultHeaderClass,
		bodyClass: this.defaultBodyClass,
	};
	readonly defaultClassesWidth60 = {
		headerClass: this.defaultHeaderClass + ' width-60',
		bodyClass: this.defaultBodyClass + ' width-60',
	};
	readonly defaultClassesWidth120 = {
		headerClass: this.defaultHeaderClass + ' width-120',
		bodyClass: this.defaultBodyClass + ' width-120',
	};

	headers$: Observable<Array<InventoryReportDisplayHeader>> = this.pageMode$.pipe(
		map(mode => {
			if (mode === 'inventory-report') {
				return [
					{
						key: 'ProductId',
						headerClass: 'report-table__table-head-name width-60',
						bodyClass: 'report-table__table-body-name width-60',
						textID: 'inventory-report-productID-header',
					},
					{ key: 'ProductName', headerClass: 'report-table__table-head-code width-120', bodyClass: 'report-table__table-body-quantity width-120', textID: 'inventory-report-product-name-header' },
					{
						...this.defaultClassesWidth60,
						key: 'WarehouseID',
						textID: 'inventory-report-warehouse-header',
					},
					{
						...this.defaultClassesWidth60,
						key: 'instock',
						textID: 'inventory-report-quantity-header',
					},
					{
						...this.defaultClassesWidth120,
						key: 'TokefDate',
						textID: 'inventory-report-tokef-header',
						isDate: true,
					},
				];
			}

			if (mode === 'inventory-scan') {
				return [
					{
						key: 'ProductId',
						headerClass: 'report-table__table-head-name width-60',
						bodyClass: 'report-table__table-body-name width-60',
						textID: 'inventory-scan-productID-header',
					},
					{ key: 'ProductName', headerClass: 'report-table__table-head-code  width-120', bodyClass: 'report-table__table-body-quantity width-120', textID: 'inventory-scan-product-name-header' },
					{
						...this.defaultClassesWidth60,
						key: 'instock',
						textID: 'inventory-scan-quantity-header',
					},
					{
						...this.defaultClassesWidth60,
						key: 'totalScanned',
						textID: 'inventory-scan-totalScan-header',
						displayValid: true,
					},
				];
			}

			if (mode === 'all-inventory-report') {
				return [
					{
						key: 'ID',
						headerClass: 'report-table__table-head-name width-60',
						bodyClass: 'report-table__table-body-name width-60',
						textID: 'all-inventory-report-ID-header',
					},
					{ key: 'UserID', headerClass: 'report-table__table-head-code width-120', bodyClass: 'report-table__table-body-quantity width-120', textID: 'all-inventory-report-userID-header' },
					{
						...this.defaultClassesWidth60,
						key: 'WarehouseID',
						textID: 'all-inventory-report-warehouse-header',
					},

					{
						...this.defaultClassesWidth120,
						key: 'CreateDate',
						textID: 'all-inventory-report-create-date-header',
						isDate: true,
					},
				];
			}

			return [
				{
					bodyClass: '',
					headerClass: '',
					key: '',
					textID: '',
					title: '',
					isDate: false,
				},
			];
		}),
	);

	popupHeaders$: Observable<Array<InventoryReportPopupHeader>> = this.pageMode$.pipe(
		map(mode => {
			let textIDPrefix = 'inventory-report-';
			let headers: Array<InventoryReportPopupHeader> = [
				{
					key: 'PaletteID',
					textID: 'palletID-label',
				},
				{
					key: 'TokefDate',
					textID: 'tokef-label',
					isDate: true,
				},
				{
					key: 'PackQTY',
					textID: 'packQTY-label',
				},
			];

			if (mode === 'inventory-scan') {
				textIDPrefix = 'inventory-scan-';
				headers = [
					...headers,
					{
						key: 'WarehouseID',
						textID: 'warehouse-label',
					},
					{
						key: 'isScanned',
						textID: 'isScanned-label',
						isButton: true,
					},
				];
			}

			return headers.map(header => ({ ...header, textID: textIDPrefix + header.textID }));
		}),
	);

	tableHeight: string | number = '';
	windowWidth = window.innerWidth;

	inventory$ = new BehaviorSubject<LikutWarehouseInventoryPopupWithScanInfo[]>([]);

	selectedLines$ = new BehaviorSubject<Array<LikutWarehouseInventoryPopupWithScanInfo>>([]);

	isPopupOpen$ = this.selectedLines$.pipe(map(lines => lines.length > 0));

	displayValues$ = combineLatest([this.pageMode$, this.inventory$, this.form.controls.warehouses.valueChanges.pipe(startWith([])), this.form.controls.search.valueChanges.pipe(startWith(''))]).pipe(
		map(([pageMode, inventory, warehouses, search]) => {
			if (pageMode === 'inventory-scan') {
				return Object.values(
					inventory.reduce((acc, curr) => {
						const key = `${curr.ProductId}`;
						acc[key] ||= {
							ProductId: curr.ProductId,
							ProductName: curr.ProductName,
							WarehouseID: curr.WarehouseID,
							instock: 0,
							TokefDate: new Date(),
							PackQTY: 0,
						};
						const tokef = new Date(curr.TokefDate);
						acc[key].instock += curr.instock;
						acc[key].PackQTY += curr.PackQTY;
						acc[key].TokefDate = tokef.getTime() < acc[key].TokefDate.getTime() ? tokef : acc[key].TokefDate;
						return acc;
					}, {} as Record<string, LikutWarehouseInventoryDisplay>),
					// instead of breaking the key -> value pairs abstraction for the table, we just patch the string with the PackQTY
					// feel free to refactor this to a more readable solution
				).map(v => ({ ...v, instock: v.instock + ' (' + v.PackQTY + ')', totalScanned: 0 }));

				// return inventory.map(i => ({ ...i, TokefDate: new Date(), instock: '0' }));
			}
			let values = Object.values(
				inventory.reduce((acc, curr) => {
					const key = `${curr.ProductId}-${curr.WarehouseID}`;
					acc[key] ||= {
						ProductId: curr.ProductId,
						ProductName: curr.ProductName,
						WarehouseID: curr.WarehouseID,
						instock: 0,
						TokefDate: new Date(),
						PackQTY: 0,
					};
					const tokef = new Date(curr.TokefDate);
					acc[key].instock += curr.instock;
					acc[key].PackQTY += curr.PackQTY;
					acc[key].TokefDate = tokef.getTime() < acc[key].TokefDate.getTime() ? tokef : acc[key].TokefDate;
					return acc;
				}, {} as Record<string, LikutWarehouseInventoryDisplay>),
				// instead of breaking the key -> value pairs abstraction for the table, we just patch the string with the PackQTY
				// feel free to refactor this to a more readable solution
			).map(v => ({ ...v, instock: v.instock + ' (' + v.PackQTY + ')' }));
			// if (pageMode === 'inventory-scan') {
			// 	return values.map(v => ({ ...v, totalScanned: 0 }));
			// }
			if (warehouses.length) {
				values = values.filter(v => warehouses.includes(v.WarehouseID));
			}
			if (search) {
				const formatted = search.toLowerCase().trim();
				values = values.filter(v => v.ProductId?.toLowerCase().includes(formatted) || v.ProductName?.toLowerCase().includes(formatted));
			}
			return values;
		}),
	);

	scannedPallets$ = new BehaviorSubject<LikutWarehouseInventoryPopupWithScanInfo[]>([]);
	anyScanned$ = this.scannedPallets$.pipe(map(pallets => pallets.length > 0));
	totalValidScans$ = combineLatest([this.scannedPallets$, this._likutWarehouse.inventoryScanSelectedWarehouse$]).pipe(
		map(([pallets, selectedWarehouse]) => pallets.filter(p => p.WarehouseID === selectedWarehouse).length),
	);
	scannedPalletsDictionaryByProductID$ = this.scannedPallets$.pipe(
		map(pallets => {
			return pallets.reduce((acc, curr) => {
				const key = `${curr.ProductId}`;
				acc[key] ||= [];
				acc[key].push(curr);
				return acc;
			}, {} as Record<string, LikutWarehouseInventoryPopupWithScanInfo[]>);
		}),
	);

	barcodePopupForm = this.fb.nonNullable.group({
		barcode: [''],
	});
	palletIDPopupFormSubmit$ = new Subject<string>();
	isBarcodePopupOpen$ = new BehaviorSubject(false);
	@ViewChild('barcodeInput') barcodeInput: ElementRef<HTMLInputElement>;

	palletIDStream$ = merge(this.palletIDPopupFormSubmit$, this._barcode.createBarcodeStream());

	displayValuesScanInventory$ = combineLatest([this.inventory$, this.scannedPalletsDictionaryByProductID$, this._likutWarehouse.inventoryScanSelectedWarehouse$]).pipe(
		map(([inventory, scannedPallets, selectedWarehouse]) => {
			// add lines from scannedPallets to the inventory if they don't exist
			// this is done to add products scanned but not in the inventory
			// const setOfOriginalInventoryProductIds = new Set(inventory.map(i => i.ProductId));
			const values = Object.values(
				inventory.reduce((acc, curr) => {
					const key = `${curr.ProductId}`;
					const isWarehouse99 = scannedPallets[key]?.find(p => p.WarehouseID === '99') !== undefined;
					const isOtherWarehouse = scannedPallets[key]?.find(p => p.WarehouseID !== selectedWarehouse) !== undefined;
					// const isOtherWarehouseAndNewItem = isOtherWarehouse && !setOfOriginalInventoryProductIds.has(curr.ProductId);
					const isScansValid = scannedPallets[key]?.length === curr.instock;
					acc[key] ||= {
						ProductId: curr.ProductId,
						ProductName: curr.ProductName,
						WarehouseID: curr.WarehouseID,
						instock: 0,
						TokefDate: new Date(),
						PackQTY: 0,
						totalScanned: scannedPallets[key]?.length || 0,
						isWarehouse99,
						isOtherWarehouse,
						isOtherWarehouseAndNewItem: false,
						isScansValid,
					};
					const tokef = new Date(curr.TokefDate);
					acc[key].instock += curr.instock;
					acc[key].PackQTY += curr.PackQTY;
					acc[key].TokefDate = tokef.getTime() < acc[key].TokefDate.getTime() ? tokef : acc[key].TokefDate;
					return acc;
				}, {} as Record<string, LikutWarehouseInventoryDisplayWithScans>),
			).map(v => ({ ...v, isScansValid: v.totalScanned === v.instock && !v.isOtherWarehouse, instock: v.instock + ' (' + v.PackQTY + ')' }));

			for (const [key, pallets] of Object.entries(scannedPallets)) {
				if (!values.some(v => v.ProductId === key)) {
					const isOtherWarehouse = pallets.find(p => p.WarehouseID !== selectedWarehouse) !== undefined;
					values.push({
						ProductId: pallets[0].ProductId,
						ProductName: pallets[0].ProductName,
						WarehouseID: pallets[0].WarehouseID,
						instock: pallets.reduce((acc, curr) => acc + curr.instock, 0) + ' (' + pallets.reduce((acc, curr) => acc + curr.PackQTY, 0) + ')',
						TokefDate: new Date(),
						PackQTY: pallets.reduce((acc, curr) => acc + curr.PackQTY, 0),
						totalScanned: pallets.length,
						isWarehouse99: pallets.find(p => p.WarehouseID === '99') !== undefined,
						isOtherWarehouse,
						isOtherWarehouseAndNewItem: isOtherWarehouse && !values.some(v => v.ProductId === key),
						isScansValid: false,
					});
				}
			}

			return values;
		}),
	);

	displayValuesPerPageMode$ = this.pageMode$.pipe(
		switchMap(mode => {
			if (mode === 'inventory-report') {
				return this.displayValues$;
			}

			if (mode === 'inventory-scan') {
				return this.displayValuesScanInventory$;
			}

			return of([]);
		}),
	);

	warehouses$ = this.inventory$.pipe(map(inventory => Array.from(new Set(inventory.map(i => i.WarehouseID)))));

	destroy$ = new Subject<void>();

	errorMessage = '';

	buttonTextPipe = ButtonTextPipe.prototype.transform;

	openScanHistoryButtonTitle$ = this._likutWarehouse.buttonsAndText$.pipe(map(buttonsAndText => this.buttonTextPipe(buttonsAndText['inventory-scan-history-button-title'])));

	isHistoryPopupOpen$ = new BehaviorSubject(false);

	popupTitle$ = combineLatest([this.selectedLines$, this._likutWarehouse.buttonsAndText$, this.isHistoryPopupOpen$]).pipe(
		map(([selectedLines, buttonsAndText, isOpen]) => {
			if (isOpen) {
				return this.buttonTextPipe(buttonsAndText['inventory-scan-history-popup-title']);
			}

			if (selectedLines.length && selectedLines[0].ProductName && selectedLines[0].ProductId) {
				return selectedLines[0].ProductName + ' (' + selectedLines[0].ProductId + ')';
			}

			return this.buttonTextPipe(buttonsAndText['inventory-report-no-product-name']);
		}),
	);

	ngOnInit(): void {
		if (location.pathname.includes('inventory-scan')) {
			this.pageMode$.next('inventory-scan');
			this.setupBarcodeScanningLogic();
		}

		this.getInventoryReport();

		const textPipe = ButtonTextPipe.prototype.transform;

		this._likutWarehouse.buttonsAndText$.pipe(take(1)).subscribe(buttonsAndText => {
			this.errorMessage = textPipe(buttonsAndText['inventory-report-request-error']);
		});

		window.scrollTo(0, 0);

		setTimeout(() => {
			const [header, filterRow] = document.querySelectorAll('header, .filter-row');

			let height = header.getBoundingClientRect().height;

			if (filterRow) {
				height += filterRow.getBoundingClientRect().height;
			}

			// zoom: 1.2
			if (this.windowWidth > 767 && this.windowWidth < 1099) {
				height *= 2.2;
			}
			this.tableHeight = height + 'px';
		}, 0);
	}

	ngOnDestroy() {
		this._loading.changeLoadingStatuses({ isLoading: false });

		this.destroy$.next();
		this.destroy$.complete();
	}

	handleNavigation() {
		history.back();
		// switch (this.pageMode$.value) {
		// 	case 'pallets':
		// 		this.pageMode$.next('inventory');
		// 		break;

		// 	case 'inventory':
		// 		return;
		// 	default:
		// 		break;
		// }
	}

	// handleMoveToPalletsMode(line: LikutWarehouseInventoryDisplay) {
	// 	const body = {
	// 		ProductId: line.ProductId,
	// 		WarehouseID: line.WarehouseID,
	// 	};

	// 	// this._likutWarehouse.getPalletI
	// }

	Restart() {
		location.reload();
	}

	clearSearch() {
		this.form.reset();
	}

	resolveHandlePopupClick(line: (Omit<LikutWarehouseInventoryDisplay, 'instock'> & { instock: string }) | null) {
		if (!line) {
			this.selectedLines$.next([]);
			this.isHistoryPopupOpen$.next(false);
			return;
		}

		const { ProductId, WarehouseID } = line;

		if (this.pageMode$.value === 'inventory-report') {
			this.handlePopupClickInventoryReport({ ProductId, WarehouseID });
			return;
		}

		this.handlePopupClickInventoryScan(ProductId);
	}

	toggleAllScanHistoryPopup(mode: 'open' | 'close') {
		if (mode === 'close') {
			this.selectedLines$.next([]);
			return;
		}

		combineLatest([this.inventory$, this.scannedPalletsDictionaryByProductID$, this._likutWarehouse.inventoryScanSelectedWarehouse$])
			.pipe(take(1))
			.subscribe(([inventory, scannedPalletsDictionary, selectedWarehouse]) => {
				const linesToAdd: LikutWarehouseInventoryPopupWithScanInfo[] = [];
				const selectedLines: LikutWarehouseInventoryPopupWithScanInfo[] = inventory;
				const scanned = Object.values(scannedPalletsDictionary).flat();
				for (const selected of selectedLines) {
					const scannedPallet = scanned?.find(p => p.PaletteID === selected.PaletteID);
					if (scannedPallet) {
						selected.isScanned = true;
						selected.color = 'var(--valid-color)';

						if (scannedPallet.WarehouseID !== selectedWarehouse) {
							selected.color = scannedPallet.WarehouseID === '99' ? 'var(--invalid-color)' : 'yellow';
						}
					}
				}

				for (const pallet of scanned || []) {
					const notInCurrentWarehouse = pallet.WarehouseID !== selectedWarehouse;
					if (notInCurrentWarehouse) {
						pallet.color = pallet.WarehouseID === '99' ? 'var(--invalid-color)' : 'yellow';
						pallet.isScanned = true;
						linesToAdd.push(pallet);
					}
				}

				this.selectedLines$.next([...selectedLines.filter(l => l.isScanned), ...linesToAdd].map(l => ({ ...l })));
			});
	}

	prepareToSendData() {
		this._likutWarehouse.buttonsAndText$.pipe(take(1)).subscribe(async buttonsAndText => {
			const text = this.buttonTextPipe(buttonsAndText['inventory-scan-confirm-send']);
			const result = await this._alert.customConfirmAlert(text);
			if (!result) return;
			this._loading.changeLoadingStatuses({ isLoading: true });
			const body = this._likutWarehouse.prepareDataForSendInventoryScanReport(this.scannedPallets$.value);
			this._likutWarehouse.sendInventoryScanReport(body).subscribe({
				next: data => {
					this._loading.changeLoadingStatuses({ isLoading: false });
					if (typeof data === 'string') {
						this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-network-error']));
						return;
					}

					const id = data.lastID;
					this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-inventory-scan-sent']) + ' ' + id);
					history.back();
				},
				error: err => {
					this._loading.changeLoadingStatuses({ isLoading: false });
					this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-network-error']));
				},
			});
		});
	}

	handlePopupClickInventoryReport(line: { ProductId; WarehouseID }) {
		const { ProductId, WarehouseID } = line;
		this.selectedLines$.next(this.inventory$.value.filter(line => line.WarehouseID === WarehouseID && line.ProductId === ProductId));
	}

	handlePopupClickInventoryScan(ProductId) {
		// const { ProductId } = line;
		combineLatest([this.inventory$, this.scannedPalletsDictionaryByProductID$, this._likutWarehouse.inventoryScanSelectedWarehouse$])
			.pipe(take(1))
			.subscribe(([inventory, scannedPalletsDictionary, selectedWarehouse]) => {
				const linesToAdd: LikutWarehouseInventoryPopupWithScanInfo[] = [];
				const selectedLines: LikutWarehouseInventoryPopupWithScanInfo[] = inventory.filter(i => i.ProductId === ProductId);
				const scanned = scannedPalletsDictionary[ProductId];
				for (const selected of selectedLines) {
					const scannedPallet = scanned?.find(p => p.PaletteID === selected.PaletteID);
					if (scannedPallet) {
						selected.isScanned = true;
						selected.color = 'var(--valid-color)';

						if (scannedPallet.WarehouseID !== selectedWarehouse) {
							selected.color = scannedPallet.WarehouseID === '99' ? 'var(--invalid-color)' : 'yellow';
						}
					}
				}

				for (const pallet of scanned || []) {
					const notInCurrentWarehouse = pallet.WarehouseID !== selectedWarehouse;
					if (notInCurrentWarehouse) {
						pallet.color = pallet.WarehouseID === '99' ? 'var(--invalid-color)' : 'yellow';
						pallet.isScanned = true;
						linesToAdd.push(pallet);
					}
				}

				this.selectedLines$.next([...selectedLines, ...linesToAdd].map(l => ({ ...l })));
			});
	}

	removeScannedPallet(palletID: number) {
		combineLatest([this._likutWarehouse.buttonsAndText$, this.inventory$, this.scannedPallets$])
			.pipe(take(1))
			.subscribe(([buttonsAndText, inventory, scanned]) => {
				const pallet = scanned.find(p => p.PaletteID === palletID);
				if (pallet) {
					pallet.isScanned = false;
					pallet.color = null;
					const palletInInventory = inventory.find(i => i.PaletteID === palletID);
					if (palletInInventory) {
						palletInInventory.isScanned = false;
						palletInInventory.color = null;
					}
				}
				this.scannedPallets$.next([...scanned.filter(p => p.PaletteID !== palletID)]);
				const selectedLines$ = this.selectedLines$.value.filter(line => line.PaletteID !== palletID || line.isInInventory);
				// this.selectedLines$.next([]);
				this.inventory$.next(inventory.map(i => ({ ...i })));
				this.selectedLines$.next(selectedLines$.map(line => (line.PaletteID === palletID ? { ...line, isScanned: false, color: null } : { ...line })));
				this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-pallet-scan-removed']));
			});
	}

	setupBarcodeScanningLogic() {
		this.isBarcodePopupOpen$.pipe(takeUntil(this.destroy$)).subscribe(isOpen => {
			if (isOpen) {
				setTimeout(() => {
					this.barcodeInput.nativeElement.focus();
				}, 0);
			}
		});

		this.isHistoryPopupOpen$.pipe(takeUntil(this.destroy$)).subscribe(isOpen => {
			if (isOpen) {
				this.toggleAllScanHistoryPopup('open');
			} else {
				this.toggleAllScanHistoryPopup('close');
			}
		});

		this.palletIDStream$
			.pipe(
				takeUntil(this.destroy$),
				withLatestFrom(this.scannedPallets$, this._likutWarehouse.buttonsAndText$),
				concatMap(([PaletteID, scannedPallets, buttonsAndText]) =>
					iif(
						// sql server column type is int, so we need to check if the value is within the range of int32
						() => +PaletteID <= MAX_INT32 && !scannedPallets.some(p => p.PaletteID === +PaletteID),
						this._likutWarehouse.checkIfInventoryScanPalletIDValid(PaletteID).pipe(
							map(pallet => ({ PaletteID, pallet, networkError: false, buttonsAndText })),
							catchError(error => {
								this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-network-error']));
								return of({ PaletteID, pallet: null, networkError: true, buttonsAndText });
							}),
						),
						of({ PaletteID, pallet: null, networkError: false, buttonsAndText }),
					),
				),
			)
			.subscribe({
				next: ({ PaletteID, pallet, networkError, buttonsAndText }) => {
					if (!PaletteID || networkError) return;
					if (this.scannedPallets$.value.some(p => p.PaletteID === +PaletteID)) {
						this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-pallet-already-in-list']));
						return;
					}
					if (pallet && !this.scannedPallets$.value.some(p => p.PaletteID === +PaletteID)) {
						this.scannedPallets$.next([...this.scannedPallets$.value, pallet]);
						const productID = pallet.ProductId;
						if (this.pageMode$.value === 'inventory-scan' && this.selectedLines$.value?.[0]?.ProductId === productID) {
							this.handlePopupClickInventoryScan(productID);
						}
						this._bottomPopup.show(this.buttonTextPipe(buttonsAndText['snackbar-pallet-scanned']));
						return;
					}
					if (!pallet) {
						alert(this.buttonTextPipe(buttonsAndText['inventory-scan-no-pallet-found']));
					}
				},
			});
	}

	getInventoryReport() {
		if (this.pageMode$.value === 'inventory-scan') {
			this._likutWarehouse
				.getInventoryScanReport()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: data => {
						if (typeof data === 'string' || !data) {
							alert(this.errorMessage);
							history.back();
							return;
						}

						this.inventory$.next(data.recordset.map(i => ({ ...i, isInInventory: true })));
					},
					error: err => {
						alert(this.errorMessage);
						history.back();
					},
				});
			return;
		}

		this._likutWarehouse
			.getPalletInventoryReport()
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: data => {
					if (typeof data === 'string') {
						alert(this.errorMessage);
						history.back();
						return;
					}

					this.inventory$.next(data.recordset.map(i => ({ ...i, isInInventory: true })));
				},
				error: err => {
					alert(this.errorMessage);
					history.back();
				},
			});
	}

	onBarcodeFormSubmit() {
		const { barcode } = this.barcodePopupForm.controls;
		if (!barcode.value) return;
		this.palletIDPopupFormSubmit$.next(barcode.value);
		this.barcodePopupForm.reset();
	}

	getBackgroundColor(row: LikutWarehouseInventoryDisplayWithScans): `rgb(${number}, ${number}, ${number})` | '' {
		if (row.isWarehouse99) {
			//red
			return 'rgb(255, 0, 0)';
		}
		if (row.isOtherWarehouseAndNewItem) {
			// orange
			return 'rgb(255, 165, 0)';
		}
		if (row.isOtherWarehouse) {
			// yellow
			return 'rgb(255, 255, 0)';
		}
		return '';
	}
}
