import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, NgModel, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatButtonToggleChange } from '@angular/material/button-toggle';
import { DateAdapter } from '@angular/material/core';
import { ActivatedRoute, Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, Observable, Subject, startWith, map, takeUntil, filter, merge, tap, firstValueFrom, combineLatest, take } from 'rxjs';
import { Alert, alertActivity, AlertInDatabase, AlertPostBody, MsgType, MsgTypeOptions } from 'src/app/Interfaces/alerts';
import { Users } from 'src/app/Interfaces/users';
import { AlertService } from 'src/app/services/alert.service';
import { StoreService } from 'src/app/services/store.service';
import { AtLeast } from 'src/app/Interfaces/util';
import { LoadingService } from 'src/app/services/loading.service';
import { AllClients, DocTypeDefinitions } from 'src/app/Interfaces/SQL-morning-responses';
import { ValidateArrayLength } from 'src/app/Utility/FormValidators';
import { ResponseFromExpress } from 'src/app/Interfaces/SQL-interfaces';
import { UtilService } from 'src/app/services/util.service';
import { genericSearchingFunctionWithoutNullChecks } from 'src/app/Utility/functions';
import { DoctypeService } from 'src/app/services/doctype.service';
import { environment } from 'src/environments/environment';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { LikutWarehouse } from 'src/app/Interfaces/likut';
import { MaterialModule } from 'src/app/modules/material/material.module';
import { CommonModule } from '@angular/common';

// type MsgText = typeof text[number];
const activeArray = ['0', '1', '2'] as const;

const YEAR = 31_104_000_000;
const minDate = new Date();
const maxDate = new Date(new Date().getTime() * YEAR * 10); // 10 years max

@Component({
	selector: 'app-likut-warehouse-manage-warehouses',
	templateUrl: './likut-warehouse-manage-warehouses.component.html',
	styleUrls: ['./likut-warehouse-manage-warehouses.component.scss'],
	standalone: true,
	imports: [MaterialModule, CommonModule, ReactiveFormsModule],
})
export class LikutWarehouseManageWarehousesComponent implements OnInit, OnDestroy {
	_ss = inject(StoreService);
	_likutWarehouse = inject(LikutWarehouseService);

	private _loading = inject(LoadingService);
	private _bottomPopup = inject(BottomPopupService);
	private router = inject(Router);
	private fb = inject(FormBuilder);
	private acr = inject(ActivatedRoute);
	private _alert = inject(AlertService);

	constructor() {}

	form = this.fb.nonNullable.group({
		WarehouseID: ['', [Validators.required, this.validateIsUniqueID]],
		WarehouseName: ['', [Validators.required]],
	});

	warehouses$ = new BehaviorSubject<LikutWarehouse[]>([]);

	selectedWarehouse$ = new BehaviorSubject<LikutWarehouse | null>(null);

	loading = false;

	alertSuccess = false;

	destroy$: Subject<void> = new Subject();

	isEdittingWarehouse = false;
	selectedAlertID = null;

	isProductsPopupOpen = false;

	isLoadingProgressBarShowing = false;

	isDrawerOpen = false;

	// isOnlyAgentAlerts = !location.pathname.includes('admin');

	// shouldShowStatusSelection = !this.isOnlyAgentAlerts;

	openNewAlertOnInit = this.acr.snapshot.queryParams['newAlert'];

	// finishedSettingUpAllInformation$ = new BehaviorSubject<boolean>(false);

	ngOnInit(): void {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			const CustomerInformation = localStorage.getItem('CustomerInformation');
			if (!CustomerInformation) {
				this.router.navigate(['login']);
				return;
			}

			this._ss.CustomerInformation = JSON.parse(decompress(CustomerInformation));
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.refreshWarehouses(true);

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
			return;
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	refreshWarehouses(andSubscribe = false) {
		this._likutWarehouse.updateWarehousesAll();
		if (andSubscribe) {
			this._likutWarehouse.warehousesAll$
				.asObservable()
				.pipe(takeUntil(this.destroy$))
				.subscribe(newValue => {
					this.warehouses$.next(newValue);
				});
		}
	}

	closeDrawer() {
		this.isEdittingWarehouse = false;
		this.form.reset();
		this.alertSuccess = false;
		this.form.enable();
		this.showHideFilterPopup(false);
	}

	showHideFilterPopup(value): void {
		this.isDrawerOpen = value;
	}

	async handleFormSubmit() {
		this.form.markAllAsTouched();
		if (this.form.invalid) return;

		// const { WarehouseID, WarehouseName } = this.form.value;

		const body = { WarehouseID: this.form.controls.WarehouseID.value, WarehouseName: this.form.controls.WarehouseName.value };

		const callbacks = this.handleAfterRequest();

		if (this.isEdittingWarehouse) {
			this._likutWarehouse.updateWarehouse(body.WarehouseID, body).subscribe(callbacks);
			return;
		}

		this._likutWarehouse.createNewWarehouse(body).subscribe(callbacks);
	}

	private handleAfterRequest() {
		return {
			next: res => {
				this._loading.changeLoadingStatuses({ isLoading: false });

				if (res === 'ConnectionError' || res === 'RequestError') {
					console.log(res);
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					this.alertSuccess = false;
					return;
				}

				this.alertSuccess = true;

				this.refreshWarehouses();
			},
			error: err => {
				console.log(err);
				alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
				this._loading.changeLoadingStatuses({ isLoading: false });
				this.alertSuccess = false;
			},
		};
	}

	async handleDeleteAlert(warehouseID: string) {
    if (this.isLoadingProgressBarShowing) return;
		const ref = await this._alert.customConfirmAlert(`האם אתה בטוח שברצונך למחוק את מחסן ${warehouseID}?`);

		if (!ref) return;

		this._likutWarehouse.deleteWarehouse(warehouseID).subscribe(this.handleAfterRequest());
	}

	handleDateChange(val: 'month' | 'year') {
		// const start = new Date(this.form.controls.StartDate.value);
		// if (val === 'month') {
		// 	start.setMonth(start.getMonth() + 1);
		// }
		// const date = val === 'month' ? start : new Date(new Date(this.form.controls.StartDate.value).getTime() + 1000 * 60 * 60 * 24 * 365);
		// this.form.controls.EndDate.setValue(date);
	}

	openDrawer(...arg) {}
	// openNewAlertDrawer(formData: Required<typeof this.form.value> = { ...formDefaultValue, MsgType: Object.values(MsgType)[0]['msgType'] }) {
	// 	this.showHideFilterPopup(true);
	// 	if (this.isOnlyAgentAlerts) {
	// 		this.allAgentsRecord$.pipe(take(1)).subscribe({
	// 			next: record => {
	// 				formData.agents = [record[this._ss.AgentIdConnected]];
	// 				formData.Active = alertActivity.byDate;
	// 				formData.shouldAffectAllAgents = false;
	// 			},
	// 		});
	// 	}
	// 	this.form.setValue(formData);
	// 	setTimeout(() => {
	// 		this.form.updateValueAndValidity();
	// 	}, 0);
	// }

	handleEditAlert(...alert) {
		// this.isEdittingAlert = true;
		// this.selectedAlertID = alert.ID;
		// const values = structuredClone(formDefaultValue);
		// const alertObject = structuredClone(alert);
		// values.Name = alertObject.Name;
		// values.Active = alertObject.Active;
		// values.Msg = alertObject.Msg;
		// const { agents, clients, date, time, block, selectProfit } = alert.JSON;
		// if (agents?.length) {
		// 	this.allAgentsRecord$.pipe(take(1)).subscribe({
		// 		next: record => {
		// 			values.agents = agents.map(agent => record[agent]);
		// 		},
		// 	});
		// 	values.shouldAffectAllAgents = false;
		// 	this.shouldShowAgentAutocomplete$.next(true);
		// }
		// if (clients?.length) {
		// 	values.clients = clients.map(client => this.allClientsRecord[client]);
		// 	values.shouldAffectAllClients = false;
		// 	this.shouldShowClientAutocomplete$.next(true);
		// }
		// if (date) {
		// 	values.StartDate = new Date(date.start);
		// 	values.EndDate = new Date(date.end);
		// 	this.shouldShowDateSelection$.next(true);
		// }
		// if (time) {
		// 	values.time = time;
		// }
		// if (block) {
		// 	values.shouldBlockAgent = block;
		// }
		// if (selectProfit && isFinite(+selectProfit)) {
		// 	values.percentagePerTeuda = +selectProfit;
		// }
		// this.openDrawer({ ...values, MsgType: alert.MsgType });
	}

	async handleChangeAlert(
		// e: MatButtonToggleChange | MouseEvent | PointerEvent | Event,
		// alertID: number,
		// action: 'patch' | 'delete' | 'patch-msg',
		// options: { status?: string; input?: NgModel; i?: number } = {},
		...args
	) {
		if (this.isLoadingProgressBarShowing) return;

		// const { status, i, input } = options;

		// this.isLoadingProgressBarShowing = true;

		// let msg = 'קרתה תקלה בתקשורת נתונים, אנא נסו שנית';

		// if (action === 'patch' && e instanceof MatButtonToggleChange) {
		// 	const newStatus = e.value;
		// 	e.source.buttonToggleGroup.value = status;
		// 	try {
		// 		// await this.handlePatchAlert(alertID, { Active: newStatus });
		// 		e.source.buttonToggleGroup.value = newStatus;
		// 		msg = 'סטטוס התראה הוחלף בהצלחה';
		// 		this.alertSuccess = false;
		// 	} catch (error) {}
		// }

		// if (action === 'delete' && !(e instanceof MatButtonToggleChange)) {
		// 	try {
		// 		await this.handleDeleteAlert(alertID);
		// 		msg = 'התראה נמחקה בהצלחה';
		// 		this.alertSuccess = false;
		// 	} catch (error) {}
		// }

		// if (action === 'patch-msg' && !(e instanceof MatButtonToggleChange)) {
		// const newMsg = input.value;
		// const alert = this.allAlerts$.value[i];
		// console.log(alert);
		// if (!newMsg || newMsg === alert.Msg) {
		// 	return;
		// }
		// try {
		// 	await this.handlePatchAlert(alert.ID, { Msg: newMsg });
		// 	input.reset();
		// 	this.alertSuccess = false;
		// 	msg = 'מלל התראה הוחלף בהצלחה';
		// } catch (error) {}
		// }

		// this._bottomPopup.show(msg, { action: '' });

		// this.isLoadingProgressBarShowing = false;
	}

	BackToDohot() {
		history.back();
	}

	validateIsUniqueID(control: AbstractControl): ValidatorFn {
		return (control: AbstractControl): { [key: string]: any } | null => {
			if (control.value === null) return null;
			if (this.warehouses$.value.some(warehouse => warehouse.WarehouseID === control.value)) {
				return { isUniqueID: true };
			}
			return null;
		};
	}
}
