import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { BehaviorSubject, combineLatest, map, startWith, Subject, take, takeUntil } from 'rxjs';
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

	title$ = new BehaviorSubject('מלאי זמין');
	showFilterPopup = false;

	headers: { title: string; key: keyof LikutWarehouseInventoryDisplay; headerClass: string; bodyClass: string; textID: string; isDate?: boolean }[] = [
		{ textID: 'inventory-report-productID-header', title: 'מק"ט', key: 'ProductId', headerClass: 'report-table__table-head-name width-60', bodyClass: 'report-table__table-body-name width-60' },
		{ textID: 'inventory-report-product-name-header', title: 'שם פריט', key: 'ProductName', headerClass: 'report-table__table-head-code', bodyClass: 'report-table__table-body-quantity' },
		{
			textID: 'inventory-report-warehouse-header',
			title: 'מחסן',
			key: 'WarehouseID',
			headerClass: 'report-table__table-head-quantity width-60',
			bodyClass: 'report-table__table-body-quantity width-60',
		},
		{
			textID: 'inventory-report-quantity-header',
			title: 'מלאי',
			key: 'instock',
			headerClass: 'report-table__table-head-quantity width-60',
			bodyClass: 'report-table__table-body-quantity width-60',
		},
		{ textID: 'inventory-report-tokef-header', title: 'תוקף', key: 'TokefDate', headerClass: 'report-table__table-head-quantity', bodyClass: 'report-table__table-body-quantity', isDate: true },
	];

	tableHeight: string | number = '';
	windowWidth = window.innerWidth;

	inventory$ = new BehaviorSubject<LikutWarehouseInventoryResponse[]>([]);

	pageMode$ = new BehaviorSubject<'inventory' | 'pallets'>('inventory');

	selectedLines$ = new BehaviorSubject<LikutWarehouseInventoryResponse[]>([]);

	isPopupOpen$ = this.selectedLines$.pipe(map(lines => lines.length > 0));

	displayValues$ = combineLatest([this.inventory$, this.form.controls.warehouses.valueChanges.pipe(startWith([])), this.form.controls.search.valueChanges.pipe(startWith(''))]).pipe(
		map(([inventory, warehouses, search]) => {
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
		this.getInventoryReport();

		const textPipe = ButtonTextPipe.prototype.transform;

		this._likutWarehouse.buttonsAndText$.pipe(take(1)).subscribe(buttonsAndText => {
			this.title$.next(textPipe(buttonsAndText['main_inventory_report']));
			this.errorMessage = textPipe(buttonsAndText['inventory-report-request-error']);

			for (const header of this.headers) {
				header.title = textPipe(buttonsAndText[header.textID]);
			}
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
		switch (this.pageMode$.value) {
			case 'pallets':
				this.pageMode$.next('inventory');
				break;

			case 'inventory':
				history.back();
				return;
			default:
				break;
		}
	}

	handleMoveToPalletsMode(line: LikutWarehouseInventoryDisplay) {
		const body = {
			ProductId: line.ProductId,
			WarehouseID: line.WarehouseID,
		};

		// this._likutWarehouse.getPalletI
	}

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
