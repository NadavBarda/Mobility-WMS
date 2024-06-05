import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { BehaviorSubject, combineLatest, map, Observable, startWith, Subject, take, takeUntil } from 'rxjs';
import { LikutWarehouse, LikutWarehouseInventoryDisplay, LikutWarehouseInventoryResponse } from 'src/app/Interfaces/likut';
import { ButtonTextPipe } from 'src/app/Pipes/button-text.pipe';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LoadingService } from 'src/app/services/loading.service';

@Component({
	selector: 'app-likut-warehouse-reports',
	templateUrl: './likut-warehouse-reports.component.html',
	styleUrls: ['./likut-warehouse-reports.component.scss'],
})
export class LikutWarehouseReportsComponent implements OnInit, OnDestroy {
	constructor(private fb: FormBuilder, public _likutWarehouse: LikutWarehouseService, private _loading: LoadingService) {}

	form = this.fb.nonNullable.group({
		search: [''],
		warehouses: [<number[]>[]],
	});

	pageMode$ = new BehaviorSubject<'inventory-report' | 'inventory-scan'>('inventory-report');

	title$ = combineLatest([this.pageMode$, this._likutWarehouse.buttonsAndText$]).pipe(
		map(([mode, buttonsAndText]) => {
			switch (mode) {
				case 'inventory-report':
					return buttonsAndText['main_inventory_report'];
				case 'inventory-scan':
					return buttonsAndText['inventory-scan-title'];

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
	readonly defaultClassWidth60 = {
		headerClass: this.defaultHeaderClass + ' width-60',
		bodyClass: this.defaultBodyClass + ' width-60',
	};

	headers$: Observable<Array<{ key: string; headerClass: string; bodyClass: string; textID: string; isDate?: boolean }>> = this.pageMode$.pipe(
		map(mode => {
			if (mode === 'inventory-report') {
				return [
					{
						key: 'ProductId',
						headerClass: 'report-table__table-head-name width-60',
						bodyClass: 'report-table__table-body-name width-60',
						textID: 'inventory-report-productID-header',
					},
					{ key: 'ProductName', headerClass: 'report-table__table-head-code', bodyClass: 'report-table__table-body-quantity', textID: 'inventory-report-product-name-header' },
					{
						...this.defaultClassWidth60,
						key: 'WarehouseID',
						textID: 'inventory-report-warehouse-header',
					},
					{
						...this.defaultClassWidth60,
						key: 'instock',
						textID: 'inventory-report-quantity-header',
					},
					{
						...this.defaultClasses,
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
					{ key: 'ProductName', headerClass: 'report-table__table-head-code', bodyClass: 'report-table__table-body-quantity', textID: 'inventory-scan-product-name-header' },
					{
						...this.defaultClassWidth60,
						key: 'instock',
						textID: 'inventory-scan-quantity-header',
					},
					{
						...this.defaultClasses,
						key: 'totalScanned',
						textID: 'inventory-scan-totalScan-header',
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

	tableHeight: string | number = '';
	windowWidth = window.innerWidth;

	inventory$ = new BehaviorSubject<LikutWarehouseInventoryResponse[]>([]);

	selectedLines$ = new BehaviorSubject<LikutWarehouseInventoryResponse[]>([]);

	isPopupOpen$ = this.selectedLines$.pipe(map(lines => lines.length > 0));

	displayValues$ = combineLatest([this.pageMode$, this.inventory$, this.form.controls.warehouses.valueChanges.pipe(startWith([])), this.form.controls.search.valueChanges.pipe(startWith(''))]).pipe(
		map(([pageMode, inventory, warehouses, search]) => {
			// if (pageMode === 'inventory-scan') {
			// 	return inventory.map(i => ({ ...i, TokefDate: new Date(), instock: '0' }));
			// }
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
			if (pageMode === 'inventory-scan') {
				return values.map(v => ({ ...v, totalScanned: 0 }));
			}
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

	warehouses$ = this.inventory$.pipe(map(inventory => Array.from(new Set(inventory.map(i => i.WarehouseID)))));

	destroy$ = new Subject<void>();

	errorMessage = '';

	ngOnInit(): void {
		if (location.pathname.includes('inventory-scan')) {
			this.pageMode$.next('inventory-scan');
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

	handleNewPopupLines(line: (Omit<LikutWarehouseInventoryDisplay, 'instock'> & { instock: string }) | null) {
		if (!line) {
			this.selectedLines$.next([]);
			return;
		}
		const { ProductId, WarehouseID } = line;
		this.selectedLines$.next(this.inventory$.value.filter(line => line.WarehouseID === WarehouseID && line.ProductId === ProductId));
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

						this.inventory$.next(data.recordset);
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

					this.inventory$.next(data.recordset);
				},
				error: err => {
					alert(this.errorMessage);
					history.back();
				},
			});
	}
}
