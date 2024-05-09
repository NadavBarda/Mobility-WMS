import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { LoadingStatuses } from 'src/app/Interfaces/util';
import { BarcodeService } from 'src/app/services/barcode.service';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';

@Component({
	selector: 'app-reprint-dialog',
	templateUrl: './likut-warehouse-reprint.component.html',
	styles: [
		`
			:host {
				display: grid;
				place-items: center;
				gap: 1rem;
			}
		`,
	],
})
export class ReprintDialogComponent implements OnInit, OnDestroy {
	constructor(public _likutWarehouse: LikutWarehouseService, private _fb: FormBuilder, private _barcode: BarcodeService, private snackbar: MatSnackBar) {}

	form = this._fb.group({
		printer: [<number | null>null, Validators.required],
		pallet: ['', Validators.required],
	});

	destroy$ = new Subject<void>();

	loadingState$ = new BehaviorSubject<LoadingStatuses>('idle');

	ngOnInit(): void {
		this._barcode.updateCharacters();
		// if (this._likutWarehouse.lastPrinterSelected$.value) {
		// 	this.form.get('printer')?.setValue(this._likutWarehouse.lastPrinterSelected$.value.PrinterID);
		// }

		this._barcode.createBarcodeStream(this.destroy$).subscribe(barcode => {
			this.form.get('pallet')?.setValue(barcode);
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
		const { printer, pallet } = this.form.value;
		this.loadingState$.next('loading');
		this._likutWarehouse
			.sendReprintRequest(pallet, String(printer))
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: () => {
					this.form.controls.pallet.reset();
					this.form.controls.pallet.markAsUntouched();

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
}
