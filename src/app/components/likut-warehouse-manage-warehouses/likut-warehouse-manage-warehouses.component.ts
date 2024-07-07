import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, NgModel, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatButtonToggleChange } from '@angular/material/button-toggle';
import { DateAdapter } from '@angular/material/core';
import { ActivatedRoute, Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, Observable, Subject, startWith, map, takeUntil, filter, merge, tap, firstValueFrom, combineLatest, take, Subscription, throwError } from 'rxjs';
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
		WarehouseID: ['', [Validators.required, this.validateIsUniqueID.bind(this)]],
		WarehouseName: ['', [Validators.required]],
	});

	warehouses$ = new BehaviorSubject<LikutWarehouse[]>([]);
	warehousesDisplay$ = this.warehouses$.pipe(map(warehouses => warehouses.map(warehouse => ({ ...warehouse, canEdit: warehouse.Type !== '0' }))));
	warehousesSubsripction: Subscription;

	loading = false;

	alertSuccess = false;

	destroy$: Subject<void> = new Subject();

	warehouseIDBeingEdited$ = new BehaviorSubject<string | null>(null);
	warehouseDrawerTitle$ = this.warehouseIDBeingEdited$.pipe(map(id => (id ? 'עריכת מחסן' : 'מחסן חדש')));
	warehouseDrawerSuccess$ = this.warehouseIDBeingEdited$.pipe(map(id => (id ? 'עודכן' : 'התווסף')));
	warehouseDrawerActionButton$ = this.warehouseIDBeingEdited$.pipe(map(id => (id ? 'ערוך' : 'הוסף')));

	isProductsPopupOpen = false;

	isLoadingProgressBarShowing = false;

	isDrawerOpen = false;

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

		this.refreshWarehouses();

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

	refreshWarehouses() {
		this._likutWarehouse.updateWarehousesAll();
		if (!this.warehousesSubsripction) {
			this.warehousesSubsripction = this._likutWarehouse.warehousesAll$
				.asObservable()
				.pipe(takeUntil(this.destroy$))
				.subscribe(newValue => {
					this.warehouses$.next(newValue);
				});
		}
	}

	closeDrawer() {
		this.warehouseIDBeingEdited$.next(null);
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

		const { WarehouseID, WarehouseName } = this.form.value;

		const body = { WarehouseID, WarehouseName };

		const callbacks = this.handleAfterRequest();

		if (this.warehouseIDBeingEdited$.value) {
			this._likutWarehouse.updateWarehouse(this.warehouseIDBeingEdited$.value, body).subscribe(callbacks);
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

	openDrawer(formData: Required<typeof this.form.value> = { WarehouseID: '', WarehouseName: '' }) {
		this.showHideFilterPopup(true);
		this.form.setValue(formData);

		setTimeout(() => {
			this.form.updateValueAndValidity();
		}, 0);
	}

	handleEditWarehouse(warehouse: LikutWarehouse) {
		this.warehouseIDBeingEdited$.next(warehouse.WarehouseID);

		this.form.controls.WarehouseID.disable();
		this.openDrawer({ WarehouseID: warehouse.WarehouseID, WarehouseName: warehouse.WarehouseName });
	}

	async handleDeleteWarehouse(warehouseID: string) {
		if (this.isLoadingProgressBarShowing) return;

		const confirm = await this._alert.customConfirmAlert(`האם אתה בטוח שברצונך למחוק את מחסן ${warehouseID}?`);

		if (!confirm) return;

		this.isLoadingProgressBarShowing = true;

		this._likutWarehouse
			.deleteWarehouse(warehouseID)
			.pipe(map(res => (typeof res === 'string' ? throwError(() => new Error(res)) : res)))
			.subscribe({
				next: res => {
					this.isLoadingProgressBarShowing = false;

					this.refreshWarehouses();

					this._bottomPopup.show('מחסן נמחק בהצלחה', { action: '' });
				},
				error: err => {
					this.isLoadingProgressBarShowing = false;
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
				},
			});
	}

	BackToDohot() {
		history.back();
	}

	validateIsUniqueID(control: AbstractControl): ValidationErrors | null {
		const value = control.value;
		if (!value || typeof value !== 'string') return null;

		const isUnique = this.warehouses$.value.every(({ WarehouseID }) => WarehouseID !== value);

		return isUnique ? null : { isNotUnique: true };
	}

	isWarehouseNotEditable(warehouse: LikutWarehouse) {
		return warehouse.Type === '0';
	}

	getValidationErrorMessage(controlName: string) {
		if (this.form.controls[controlName].hasError('required')) {
			return 'שדה חובה';
		}

		if (this.form.controls[controlName].hasError('isNotUnique')) {
			return 'מחסן זה כבר קיים';
		}

		return '';
	}
}
