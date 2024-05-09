import { Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, combineLatest, map, shareReplay, Subscription } from 'rxjs';
import { LikutPalletProducts, LikutPrinter, LikutWarehouse } from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';

// TODO - Add the correct types, this is just a placeholder
export const LIKUT_WAREHOUSE_ADMIN_TYPES = ['melaketwarehouse'] as const;

@Injectable({
	providedIn: 'root',
})
export class LikutWarehouseService {
	constructor(private _likut: LikutService, private _ss: StoreService) {
		this.init();
	}

	private Admin: AdminTypes | null = null;

	likutWarehouseAdminTypes: Record<typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number], boolean> = LIKUT_WAREHOUSE_ADMIN_TYPES.reduce((p, c) => {
		p[c] = false;
		return p;
	}, {} as Record<typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number], boolean>);

	isLikutWarehouseAppActive$ = new BehaviorSubject<boolean>(false);

	// warehouses = []
	warehouses$ = new BehaviorSubject<LikutWarehouse[]>([]);
	warehouseInLocalStorage$ = new BehaviorSubject<string | null>(null);
	lastWarehouseSelected$ = combineLatest([this.warehouses$, this.warehouseInLocalStorage$]).pipe(
		map(([warehouses, warehouseInLocalStorage]) => warehouses.find(w => w.WarehouseID === warehouseInLocalStorage) || null),
	);

	printers$ = new BehaviorSubject<LikutPrinter[]>([]);
	printerInLocalStorage$ = new BehaviorSubject<number | null>(null);
	lastPrinterSelected$ = combineLatest([this.printers$, this.printerInLocalStorage$]).pipe(
		map(([printers, printerInLocalStorage]) => printers.find(p => p.PrinterID === printerInLocalStorage) || null),
	);

	products$ = new BehaviorSubject<LikutPalletProducts[]>([]);

	lastSelectedSubscriber$ = {
		printer: this.lastPrinterSelected$.pipe(shareReplay(1)),
		warehouse: this.lastWarehouseSelected$.pipe(shareReplay(1)),
	};

	actionsAvailable = {
		reprint: false,
		palletDelete: false,
		palletCreate: false,
		palletTransfer: false,
	};

	readonly apiEntry = '/mobil/likut/warehouse';

	init() {
		this.updateParameters();

		const printer = localStorage.getItem('lastPrinterSelected');
		const warehouse = localStorage.getItem('lastWarehouseSelected');
		if (printer) {
			// this.lastPrinterSelected$.next(this.printers$.value.find(p => p.PrinterID === Number(printer)) || null);
		}

		// this.lastSelectedSubsriber$ = combineLatest([this.lastPrinterSelected$, this.lastWarehouseSelected$]).subscribe({
		// 	next: ([printer, warehouse]) => {
		// 		if (printer) {
		// 			localStorage.setItem('lastPrinterSelected', String(printer.PrinterID));
		// 		}

		// 		if (warehouse) {
		// 			localStorage.setItem('lastWarehouseSelected', warehouse.WarehouseID);
		// 		}
		// 	},
		// });
	}

	updateParameters() {
		this.updateAdminType();
		this.updateActions();
	}

	updateLocalData() {
		this.updatePrinters();
		this.updateWarehouses();
		this.updateProducts();
	}

	private updateActions() {
		if (!this._ss.CustomerInformation?.LikutWarehouse_Actions) return;

		const { LikutWarehouse_Actions } = this._ss.CustomerInformation;
		const split = LikutWarehouse_Actions.split('_');

		for (const action of Object.keys(this.actionsAvailable)) {
			this.actionsAvailable[action] = split.includes(action);
		}
	}

	private updateAdminType() {
		this.Admin ??= localStorage.getItem('Admin') as AdminTypes;

		if (!this.Admin) {
			return;
		}

		for (const admin of LIKUT_WAREHOUSE_ADMIN_TYPES) {
			const isAdmin = this.isAdminLowerCase(admin);
			this.likutWarehouseAdminTypes[admin] = isAdmin;
		}

		this.isLikutWarehouseAppActive$.next(Object.values(this.likutWarehouseAdminTypes).some(admin => admin));
	}
	private likutAdminState(propertyToLookup: typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number]) {
		const val = this.likutWarehouseAdminTypes[propertyToLookup];
		if (!this.isLikutWarehouseAppActive$.value) {
			this.isLikutWarehouseAppActive$.next(val);
		}
		return val;
	}

	private isAdminLowerCase(value: typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number]) {
		// 'melaketM' includes both melaket AND melaketm
		if (!this.Admin) return false;
		return this.Admin.toLowerCase().includes(value);
	}

	updatePrinters() {
		this._ss.get<LikutPrinter>(`${this.apiEntry}/printers`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}
				this.printers$.next(res.recordset);
			},
			error: err => {
				console.error(err);
			},
		});
	}

	updateWarehouses() {
		this._ss.get<LikutWarehouse>(`${this.apiEntry}/warehouses`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}
				this.warehouses$.next(res.recordset);
			},
			error: err => {
				console.error(err);
			},
		});
	}

	updateProducts() {
		this._ss.get<LikutPalletProducts>(`${this.apiEntry}/products`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}
				// this.warehouses$.next(res.recordset);
				this.products$.next(res.recordset);
			},
			error: err => {
				console.error(err);
			},
		});
	}

	sendReprintRequest(palletID: string, printerID: string) {
		return this._ss.put(`${this.apiEntry}/reprint/${palletID}/${printerID}`, {});
	}

	validateLikutPalletProduct(control: FormControl) {
		if (!control.value || !this.products$.value.some(p => p.ProductId === control.value)) {
			return { noBank: true };
		}
		return null;
	}
}
