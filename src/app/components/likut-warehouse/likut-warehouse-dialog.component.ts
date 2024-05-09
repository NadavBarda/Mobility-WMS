import { Component, OnInit, inject, OnDestroy, Inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, combineLatest, filter, map, shareReplay, startWith, Subject, switchMap, take, takeUntil } from 'rxjs';
import { LikutPalletProducts } from 'src/app/Interfaces/likut';
import { LoadingStatuses } from 'src/app/Interfaces/util';
import { BarcodeService } from 'src/app/services/barcode.service';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { StoreService } from 'src/app/services/store.service';
import { UtilService } from 'src/app/services/util.service';

type PageModes = 'reprint' | 'create-chooseProduct' | 'create-createPallet';

@Component({
	selector: 'app-reprint-dialog',
	templateUrl: './likut-warehouse-dialog.component.html',
	styles: [
		`
			:host {
				display: grid;
				place-items: center;
				gap: 1rem;
				position: relative;
			}
		`,
	],
})
export class LikutWarehouseDialogComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		public _likutWarehouse: LikutWarehouseService,
		private _fb: FormBuilder,
		private _barcode: BarcodeService,
		private snackbar: MatSnackBar,
		@Inject(MAT_DIALOG_DATA)
		private data: {
			titleToDisplay: string;
			mode: PageModes;
			buttonText: string;
		},
		private _utility: UtilService,
	) {}

	title$ = new BehaviorSubject<string>(this.data.titleToDisplay || '');
	buttonText$ = new BehaviorSubject<string>(this.data.buttonText || 'שלח');

	dialogMode$ = new BehaviorSubject<PageModes>(this.data.mode);

	chooseProductForm = this._fb.nonNullable.group({
		product: [<string>'', this._likutWarehouse.validateLikutPalletProduct.bind(this._likutWarehouse)],
	});
	filteredProducts$ = this.chooseProductForm.controls.product.valueChanges.pipe(
		startWith(''),
		map(value => this._filter<LikutPalletProducts>(value || '', this._likutWarehouse.products$.value, 'ProductName')),
	);

	chosenProduct$ = new BehaviorSubject<LikutPalletProducts | null>(null);

	createPalletForm = this._fb.group({
		date: [new Date(), Validators.required],
		warehouse: [''],
		// warehouse: ['', Validators.required],
		palletNum: [1, Validators.required],
		packsPerPallet: [<number | null>null, Validators.required],
		printer: [''],
		// printer: ['', Validators.required],
	});

	readonly dateRange = {
		min: new Date(),
		max: new Date(new Date().setFullYear(new Date().getFullYear() + 50)),
	};

	reprintForm = this._fb.group({
		pallet: [<string | null>null, Validators.required],
		printer: [<number | null>null, Validators.required],
	});

	isReprintFormValid$ = this.reprintForm.statusChanges.pipe(
		startWith(this.reprintForm.status),
		map(status => status === 'VALID'),
	);

	isCreateChooseProductFormValid$ = this.chooseProductForm.statusChanges.pipe(
		startWith(this.chooseProductForm.status),
		map(status => status === 'VALID'),
	);

	isCreatePalletFormValid$ = this.createPalletForm.statusChanges.pipe(
		startWith(this.createPalletForm.status),
		map(status => status === 'VALID'),
	);

	isSubmitButtonDisabled$ = combineLatest([this.dialogMode$, this.isReprintFormValid$, this.isCreatePalletFormValid$, this.isCreateChooseProductFormValid$]).pipe(
		map(([mode, isReprintValid, isCreatePalletValid, isCreateChooseProductValid]) => {
			switch (mode) {
				case 'reprint':
					return !isReprintValid;
				case 'create-chooseProduct':
					return !isCreateChooseProductValid;
				case 'create-createPallet':
					return !isCreatePalletValid;

				default:
					return false;
			}
		}),
	);

	destroy$ = new Subject<void>();

	loadingState$ = new BehaviorSubject<LoadingStatuses>('idle');

	imageUrl = this._ss.CustomerInformation.CustImageDomain;

	ngOnInit(): void {
		this._barcode.updateCharacters();
		// if (this._likutWarehouse.lastPrinterSelected$.value) {
		// 	this.form.get('printer')?.setValue(this._likutWarehouse.lastPrinterSelected$.value.PrinterID);
		// }
		// this.dialogMode$
		// 	.pipe(
		// 		filter(mode => mode === 'reprint'),
		// 		switchMap(() => this._likutWarehouse.printers$),
		// 	)
		// 	.subscribe(printers => {
		// 		this.reprintForm.controls.printer.setValue(printers[0].PrinterID);
		// 	});
		this.dialogMode$.pipe(takeUntil(this.destroy$)).subscribe(mode => {
			switch (mode) {
				case 'reprint':
					this._barcode
						.createBarcodeStream(this.destroy$)
						.pipe(takeUntil(this.chosenProduct$))
						.subscribe(barcode => {
							this.reprintForm.controls.pallet.setValue(barcode);
						});
					break;
				case 'create-chooseProduct':
					this.chooseProductForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(formValues => {
						const { product } = formValues;
						const productObject = this._likutWarehouse.products$.value.find(p => p.ProductId === product);
						if (productObject) {
							this.chosenProduct$.next(productObject);
						}
					});
					// todo handle barcode scanner
					break;
				case 'create-createPallet':
					// TODO handle barcode scanner
					this.title$.next('משטח חדש');
					this.buttonText$.next('צור משטח');
					break;

				default:
					break;
			}
		});

		// this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(formValues => {
		// 	const { printer, pallet } = formValues;
		// 	if (printer){
		// 		this._likutWarehouse.lastPrinterSelected$.next(this._likutWarehouse.printers$.value.find(p => p.PrinterID === printer) || null);
		// 	}
		// });
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	sendReprintRequest() {
		const { printer, pallet } = this.reprintForm.value;
		this.loadingState$.next('loading');
		this._likutWarehouse
			.sendReprintRequest(pallet, String(printer))
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: () => {
					this.reprintForm.controls.pallet.reset();
					this.reprintForm.controls.pallet.markAsUntouched();

					this.loadingState$.next('success');

					setTimeout(() => {
						this.loadingState$.next('idle');
					}, 3000);
				},
				error: () => {
					this.loadingState$.next('error');
				},
			});
	}

	handleDialogSubmit() {
		switch (this.dialogMode$.value) {
			case 'reprint':
				this.sendReprintRequest();
				return;
			case 'create-createPallet':
				// this.sendCreatePalletRequest();
				return;
			case 'create-chooseProduct':
				this.dialogMode$.next('create-createPallet');
				this.chosenProduct$.pipe(take(1)).subscribe(product => {
					console.log(product);

					if (product) {
						this.createPalletForm.controls.packsPerPallet.setValue(product.PackPerPallet);
						const tokef = isFinite(+product.Tokef) ? +product.Tokef : 0;
						const date = new Date();
						const month = date.getMonth();
						date.setDate(0);
						date.setMonth(month + tokef);
						this.createPalletForm.controls.date.setValue(date);
					}
				});
				return;

			default:
				break;
		}
	}

	// handleChooseProduct() {
	// 	this.dialogMode$.next('create-createPallet');
	// }

	private _filter<T>(value: string | number, array: T[], key: keyof T extends string ? keyof T : never): T[] {
		const filterValue = String(value).toLowerCase();

		return array.filter(item => String(item[key]).toLowerCase().includes(filterValue));
	}
}
