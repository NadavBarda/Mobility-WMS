import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, map, Subject, combineLatest, takeUntil, merge, filter } from 'rxjs';
import { Bizoim, BizoimClientResponse, BizoimClient, BizoimConcentrated, BizoimConcentratedClients } from 'src/app/Interfaces/agent-sales-quantities';
import { LikutWarehousePalletMovementsByDateResponse } from 'src/app/Interfaces/likut';
import { TDashDocSub } from 'src/app/Interfaces/reports';
import { ResponseFromExpress } from 'src/app/Interfaces/SQL-interfaces';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { StoreService } from 'src/app/services/store.service';
import { todayWithZeroTime, translateDateForSQLServer } from 'src/app/Utility/date_functions/SQL_ISO_adapter';

const date = todayWithZeroTime();

@Component({
	selector: 'app-likut-warehouse-reports-with-datepicker',
	templateUrl: './likut-warehouse-reports-with-datepicker.component.html',
	styleUrls: ['./likut-warehouse-reports-with-datepicker.component.scss'],
})
export class LikutWarehouseReportsWithDatepickerComponent implements OnInit, OnDestroy {
	_likutWarehouse = inject(LikutWarehouseService);

	private _ss = inject(StoreService);
	private router = inject(Router);
	private fb = inject(FormBuilder);

	constructor() {}

	dates = {
		min: (() => {
			const d = new Date();
			d.setFullYear(d.getFullYear() - 3);
			return d;
		})(),
		max: new Date(),
	};

	form = this.fb.group({
		Search: [''],
		from: [new Date(date), Validators.required],
		to: [new Date(date), Validators.required],
		warehouses: [<string[]>[]],
	});

	mustPickDatePopup = true;
	hasPickedAtLeastOnce = false;

	// Bizoim: Bizoim[] = [];
	// Bizoim$ = new BehaviorSubject<Bizoim[]>(this.Bizoim);

	allPallets$ = new BehaviorSubject<LikutWarehousePalletMovementsByDateResponse[]>([]);
	allPalletsDisplay$ = combineLatest([this.allPallets$, this.form.controls.Search.valueChanges]).pipe(
		map(([allPallets, search]) => {
			if (search) {
				return allPallets.filter(p => p.ProductId.includes(search) || p.ProductName.includes(search));
			}
			return allPallets;
		}),
	);
	warehouses$ = this._likutWarehouse.warehousesAll$.pipe(
		filter(inventory => inventory.length > 0),
		map(inventory => Array.from(new Set(inventory.map(i => i.WarehouseID)))),
	);

	totalAllPallets$ = this.allPalletsDisplay$.pipe(map(movements => movements.length));

	BizoimCompany;

	toogleInputNew = false;
	reportSearch = null;
	history = history;

	destroy$ = new Subject<void>();

	bizoimTotalQuantity$ = new BehaviorSubject<number>(0);
	bizoimTotalSum$ = new BehaviorSubject<number>(0);
	bizoimAverageSum$ = new BehaviorSubject<number>(0);

	loadingMainQuery = false;

	windowWidth: number;

	isAdmin = location.pathname.includes('admin');

	ngOnInit(): void {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (!this._likutWarehouse.warehousesAll$.value.length) this._likutWarehouse.updateWarehousesAll();

		this.windowWidth = window.innerWidth;

		window.scrollTo(0, 0);

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			this.router.navigate(['login']);
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleClosePopup() {
		this.mustPickDatePopup = false;
		if (!this.hasPickedAtLeastOnce) {
			history.back();
			return;
		}
	}

	handleFormSubmit() {
		this.loadingMainQuery = true;

		let { from, to } = this.form.value;

		let toAdd = [];

		if (!this.isAdmin) {
			toAdd.push(this._ss.AgentIdConnected);
		}

		// if (this.isAdmin && Agent && Agent.length) {
		// 	toAdd = [Agent, true];
		// }

		from = new Date(Intl.DateTimeFormat('en-il', {}).format(new Date(+from)).split('/').reverse().join('/'));
		to = new Date(Intl.DateTimeFormat('en-il', {}).format(new Date(+to)).split('/').reverse().join('/'));

		from = translateDateForSQLServer(from);
		to = translateDateForSQLServer(to);

		// if (from.getTime() === to.getTime()) {
		to.setHours(24 - new Date().getTimezoneOffset() / 60);
		// }

		this._likutWarehouse.getPalletMovementReportByDateRange(from, to).subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					this.handleError();
					return;
				}

				this.allPallets$.next(res.recordset);

				this.mustPickDatePopup = false;
				this.hasPickedAtLeastOnce = true;

				this.refreshSubjects('Bizoim');

				this.loadingMainQuery = false;

				this.form.controls.Search.setValue(this.form.controls.Search.value);
			},
			error: err => {
				this.handleError();
			},
		});
	}

	handleError() {
		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		this.history.back();
		return;
	}

	changeDateValue(val: 'month' | 'year') {
		const { from, to } = this.form.value;

		if (val === 'month') {
			from.setMonth(from.getMonth() - 1);
		} else {
			from.setFullYear(from.getFullYear() - 1);
		}

		this.form.patchValue({ from, to });
	}

	SearchClear() {
		if (this.form.controls['Search'].value) {
			this.form.controls['Search'].reset();
		}

		this.clearEverything();
	}

	//TODO refactor into two different methods

	clearEverything() {
		// this.Bizoim$.next(this.Bizoim);

		this.refreshSubjects('Bizoim');
	}

	handleNavigation() {
		history.back();
	}

	// async getAgents(): Promise<void> {
	// 	if (this._ss.CustomerInformation.Submanagers === '1') {
	// 		this.agentsToGet = await this.getSubmanagerAgentsFirst();
	// 	}

	// 	this.getAgentUsers();
	// }

	// async getSubmanagerAgentsFirst(): Promise<string[]> {
	// 	return await new Promise(resolve => {
	// 		if (!this._ss.agentsOfSubmanager.length) {
	// 			this._ss.getAdminAgents().subscribe({
	// 				next: res => {
	// 					if (typeof res === 'string') {
	// 						alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
	// 						resolve([]);
	// 						history.back();
	// 						return;
	// 					}

	// 					const agents = res.recordset.map(obj => obj.Agent);
	// 					agents.push(this._ss.AgentIdConnected);
	// 					this._ss.agentsOfSubmanager = agents;

	// 					return resolve(agents);
	// 				},
	// 				error: err => {
	// 					alert('שגיאת שרת');
	// 				},
	// 			});
	// 		} else {
	// 			resolve(this._ss.agentsOfSubmanager);
	// 		}
	// 	});
	// }

	// getAgentUsers() {
	// 	this._ss.GetAllAgents(this.agentsToGet).subscribe({
	// 		next: res => {
	// 			if (res === 'ConnectionError' || res === 'RequestError') {
	// 				alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
	// 				history.back();
	// 				return;
	// 			}

	// 			this.AgentArray = res.recordset;
	// 			this.loadingAgents = false;
	// 		},
	// 		error: err => {
	// 			alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
	// 			history.back();
	// 		},
	// 	});
	// }

	refreshSubjects(mode: 'Bizoim' | 'BizoimClients' | 'BizoimConcentrated' | 'BizoimConcentratedClients' | 'BizoimTeudot') {
		switch (mode) {
			case 'Bizoim':
				// this.bizoimTotalQuantity$.next(this.Bizoim$.value.length ? this.Bizoim$.value.reduce((p, c) => p + c.totqty, 0) : 0);
				// this.bizoimTotalSum$.next(this.Bizoim$.value.length ? this.Bizoim$.value.reduce((p, c) => p + c.totsum, 0) : 0);
				// this.bizoimAverageSum$.next(this.Bizoim$.value.length ? this.Bizoim$.value.reduce((p, c) => p + c.totsum, 0) / this.Bizoim$.value.length : 0);
				break;

			default:
				break;
		}
	}

	sortArr = [false, false, false, false];

	sort(valueToSortBy: string, arrayToSort: string) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		let bool: boolean, i: number;

		let arrOverride: Bizoim[] | BizoimClient[];

		switch (valueToSortBy) {
			case 'ProductId':
			case 'ClientId':
				i = 0;
				break;
			case 'Product_Name':
			case 'Client_Name':
				i = 1;
				break;
			case 'totqty':
				i = 2;
				break;
			case 'totsum':
				i = 3;
				break;

			default:
				console.log('I should never return');
				return;
		}
		bool = this.sortArr[i];
		this.sortArr = this.sortArr.map(_ => false);

		this.sortArr[0] = bool;

		const finalArr = arrOverride || this[arrayToSort];

		if (bool) {
			finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(b[String(valueToSortBy)], a[String(valueToSortBy)]));
		} else {
			finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(a[String(valueToSortBy)], b[String(valueToSortBy)]));
		}

		this.sortArr[i] = !bool;
	}
}
