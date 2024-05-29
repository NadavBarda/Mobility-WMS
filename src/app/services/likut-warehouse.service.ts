import { HttpClient } from '@angular/common/http';
import { Injectable, SecurityContext } from '@angular/core';
import { FormControl } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, combineLatest, map, of, shareReplay, Subscription } from 'rxjs';
import {
	CreatePalletBody,
	CreatePalletResponse,
	LikutPaletteMoves,
	LikutPalletProducts,
	LikutPalletValidation,
	LikutPrinter,
	LikutWarehouse,
	LikutWarehouseButtons,
	LikutWarehouseInventoryResponse,
	TransferPalletBody,
} from '../Interfaces/likut';
import { AdminTypes } from '../Interfaces/users';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';

// TODO - Add the correct types, this is just a placeholder
export const LIKUT_WAREHOUSE_ADMIN_TYPES = ['melaketwarehouse'] as const;

export const defaultButtonsText = {
	main_pallets: 'משטחים',
	main_inventory_report: 'מלאי זמין',
	'pallet-reprint': 'הדפסת תוויות',
	'pallet-send-out': 'הוצאת משטח',
	'create-pallet': 'משטח חדש',
	'pallet-transfer': 'העברת משטח',
	'pallet-reprint-title': 'הדפסת תוויות',
	'pallet-reprint-confirm': 'הדפסת תוויות',
	'pallet-send-out-title': 'הוצאת משטח',
	'create-pallet-title': 'משטח חדש',
	'pallet-transfer-title': 'העברת משטח',
	'pallet-reprint-pallet-select': 'משטח',
	'pallet-reprint-pallet-select-placeholder': 'הקלד משטח',
	'pallet-reprint-printer-select': 'מדפסת',
	'pallet-reprint-printer-select-placeholder': 'בחר מדפסת',
};

@Injectable({
	providedIn: 'root',
})
export class LikutWarehouseService {
	constructor(private _likut: LikutService, private _ss: StoreService, private router: Router, private http: HttpClient, private sanitizer: DomSanitizer) {
		this.init();
	}

	private Admin: AdminTypes | null = null;

	likutWarehouseAdminTypes: Record<typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number], boolean> = LIKUT_WAREHOUSE_ADMIN_TYPES.reduce((p, c) => {
		p[c] = false;
		return p;
	}, {} as Record<typeof LIKUT_WAREHOUSE_ADMIN_TYPES[number], boolean>);

	isLikutWarehouseAppActive$ = new BehaviorSubject<boolean>(false);

	lastTimePerformedAction: Date | null = null;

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

	actionsAvailable = {
		reprint: false,
		palletSendOut: false,
		palletCreate: false,
		palletTransfer: false,
	};

	actionsButtons$ = new BehaviorSubject<LikutWarehouseButtons[]>([]);

	buttonsExtraText$ = new BehaviorSubject<Record<string, string>>({
		main_pallets: '',
		main_inventory_report: '',
	});

	buttonsAndText$ = this.actionsButtons$.pipe(
		map(buttons => {
			const defaultValues = Object.entries(defaultButtonsText).reduce((p, [k, v]) => {
				p[k] = { main: v, sub: '' };
				return p;
			}, {} as Record<string, { main: string; sub: string }>);
			return buttons.reduce((p, c) => {
				p[c.button_id] = {
					main: c.typeof === '0' || c.typeof === '1' ? defaultValues[c.button_id].main : c.text,
					sub: c.typeof === '1' ? c.text : '',
				};
				return p;
			}, defaultValues as Record<string, { main: string; sub: string }>);
		}),
	);

	readonly apiEntry = '/mobil/likut/warehouse';

	init() {
		this.updateParameters();

		const printer = localStorage.getItem('lastPrinterSelected');
		const warehouse = localStorage.getItem('lastWarehouseSelected');
		if (printer) {
			this.printerInLocalStorage$.next(Number(printer));
		}
		if (warehouse) {
			this.warehouseInLocalStorage$.next(warehouse);
		}
	}

	updateParameters() {
		this.updateAdminType();
		this.updateActions();
		this.updateLastTimePerformedAction();
	}

	updateLocalData() {
		this.updatePrinters();
		this.updateWarehouses();
		this.updateProducts();
		this.updateButtons();
	}

	private updateLastTimePerformedAction() {
		if (this.lastTimePerformedAction) return;
		const time = localStorage.getItem('lastTimePerformedAction');

		this.lastTimePerformedAction = new Date(time ?? Date.now());
	}

	private overrideLastTimePerformedAction() {
		this.lastTimePerformedAction = new Date();
		localStorage.setItem('lastTimePerformedAction', this.lastTimePerformedAction.toString());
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
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return;
		}
		this._ss.get<LikutPrinter>(`${this.apiEntry}/printers`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}
				this.overrideLastTimePerformedAction();
				this.printers$.next(res.recordset);
			},
			error: err => {
				console.error(err);
				alert('שגיאה בטעינת מדפסות');
			},
		});
	}

	updateWarehouses() {
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return;
		}
		this._ss.get<LikutWarehouse>(`${this.apiEntry}/warehouses`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}
				this.overrideLastTimePerformedAction();
				this.warehouses$.next(res.recordset);
			},
			error: err => {
				console.error(err);
				alert('שגיאה בטעינת מחסנים');
			},
		});
	}

	updateProducts() {
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return;
		}
		this._ss.get<LikutPalletProducts>(`${this.apiEntry}/products`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}
				this.overrideLastTimePerformedAction();
				this.products$.next(res.recordset);
			},
			error: err => {
				console.error(err);
				alert('שגיאה בטעינת מוצרים');
			},
		});
	}

	updateButtons() {
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return;
		}

		this._ss.get<LikutWarehouseButtons>(`${this.apiEntry}/buttons`).subscribe({
			next: res => {
				if (typeof res === 'string') {
					console.error(res);
					return;
				}

				this.overrideLastTimePerformedAction();
				this.actionsButtons$.next(res.recordset);
			},
			error: err => {},
		});
	}

	async forceUpdateRemoteDB() {
		return await new Promise<void>((resolve, reject) => {
			fetch(`${this._ss.CustomerInformation.CustServer}${this.apiEntry}/updateLocals`)
				.then(res => {
					if (res.ok) {
						resolve();
					} else {
						reject();
					}
				})
				.catch(reject);
		});
	}

	sendReprintRequest(palletID: string, printerID: string) {
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return of();
		}
		this.overrideLastTimePerformedAction();
		return this._ss.put(`${this.apiEntry}/reprint/${palletID}/${printerID}`, {});
	}

	sendCreatePalletRequest(body: CreatePalletBody) {
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return of();
		}
		this.overrideLastTimePerformedAction();
		return this.http.post<CreatePalletResponse>(`${this._ss.CustomerInformation.CustServer}${this.apiEntry}/pallets`, body);
	}

	sendTransferPalletRequest(body: TransferPalletBody[]) {
		const shouldDisconnect = this.checkIfShouldDisconnect();
		if (shouldDisconnect) {
			localStorage.clear();
			this.router.navigate(['login']);
			return of();
		}
		this.overrideLastTimePerformedAction();
		return this.http.post(`${this._ss.CustomerInformation.CustServer}${this.apiEntry}/pallet-moves`, body);
	}

	validateLikutPalletProduct(control: FormControl) {
		if (!control.value || !this.products$.value.some(p => p.ProductId === control.value)) {
			return { noBank: true };
		}
		return null;
	}

	checkIfShouldDisconnect(): boolean {
		const disconnectionTimeoutParameter = this._ss.CustomerInformation?.LikutWarehouse_DisconnectionTimeout;

		if (!this.lastTimePerformedAction) {
			this.updateLastTimePerformedAction();
		}

		if (!disconnectionTimeoutParameter || disconnectionTimeoutParameter === '0' || !this.lastTimePerformedAction) {
			return false;
		}

		const dateToCheckAgainst = new Date(Date.now() - Number(disconnectionTimeoutParameter) * 60 * 1000);

		return this.lastTimePerformedAction < dateToCheckAgainst;
	}

	checkIfPalletIDValid(palletID: string) {
		return this._ss.get<LikutPalletValidation>(`${this.apiEntry}/pallets/${palletID}/is-pallet-ok`).pipe(
			map(res => {
				if (typeof res === 'string') {
					console.error(res);
					return null;
				}
				return res.recordset[0];
			}),
		);
	}

	getPalletInventoryReport() {
		return this._ss.get<LikutWarehouseInventoryResponse>(`${this.apiEntry}/reports/inventory`);
	}
}
