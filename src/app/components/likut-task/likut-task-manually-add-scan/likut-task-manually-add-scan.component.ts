import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LikutManualScanWeightToggle, LikutSubSQL, ScanHistoryItem, scanHistoryOriginSource } from '@interfaces/likut';
import { LikutScanService } from '@services/likut-scan.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { MAXIMUM_PACK_QUANTITY } from '@utils/constants-products';
import { validateNotSpecificValue } from '@utils/FormValidators';
import { formatNumberToMaxPrecision } from '@utils/functions';
import { Subject, map, combineLatest, takeUntil, BehaviorSubject } from 'rxjs';

@Component({
	selector: 'app-likut-task-manually-add-scan',
	templateUrl: './likut-task-manually-add-scan.component.html',
	styleUrls: [`./likut-task-manually-add-scan.component.scss`],
})
export class LikutTaskManuallyAddScanComponent implements OnInit, OnDestroy {
	_likutScan = inject(LikutScanService);
	private fb = inject(FormBuilder);
	private _ss = inject(StoreService);
	private dialogRef = inject(MatDialogRef<LikutTaskManuallyAddScanComponent>);

	constructor(@Inject(MAT_DIALOG_DATA) private data: LikutSubSQL) {}

	private readonly MAX_PRECISION = 3;
	private readonly pattern = `^[0-9]+(\.[0-9]{0,${this.MAX_PRECISION}})?$`;
	private readonly validators = [Validators.required, Validators.max(MAXIMUM_PACK_QUANTITY), Validators.pattern(this.pattern), validateNotSpecificValue('0')];

	form = this.fb.group({
		quantity: [<string>null, this.validators],
		weight: [<string>null],
		packages: [<string>null],
	});

	private readonly likut = this.data;

	toggleMode$ = new BehaviorSubject<'weight' | 'packages'>('weight');

	submitQuantity$ = new Subject<boolean>();

	shouldUseMultiplierCalculator = this._ss.CustomerInformation.LikutScanner_CalculatorToggle === '1';

	private readonly destroy$ = new Subject<void>();

	ngOnInit() {
		if (this.shouldUseMultiplierCalculator) {
			this.form.controls.quantity.disable();
			this.form.controls.quantity.clearValidators();
			this.form.controls.weight.setValidators(this.validators);
			this.form.controls.packages.setValidators(this.validators);
			console.log(this.form.controls.quantity.valid);
		}
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	close() {
		this.dialogRef.close();
	}

	// unused?
	errorMessage() {
		if (this.form.controls.quantity.hasError('required')) {
			return 'יש להזין כמות';
		}
		if (this.form.controls.quantity.hasError('pattern') || this.form.controls.quantity.hasError('max')) {
			return 'כמות לא תקינה';
		}

		return '';
	}

	onSubmit() {
		if (this.form.invalid) {
			return;
		}

		if (this.shouldUseMultiplierCalculator) {
			this.registerSubmitWithMultiplier();
		} else {
			this.registerSubmit();
		}

		this.updateQuantitySubmitted();
	}

	translateQuantityToFormattedNumber(controlName: 'quantity' | 'weight'): number {
		const quantity = +this.form.value[controlName];

		return +formatNumberToMaxPrecision(quantity, this.MAX_PRECISION);
	}

	cleanFormControl(controlName: keyof typeof this.form.controls) {
		this.form.controls[controlName].reset();
		this.form.controls[controlName].setErrors(null);
		this.form.controls[controlName].markAsPristine();
		this.form.controls[controlName].markAsUntouched();
	}

	registerSubmit() {
		const weight = this.translateQuantityToFormattedNumber('quantity');

		this._likutScan.addCustomBarcodeScan({ quantity: weight, task: this.likut, source: scanHistoryOriginSource.popupScreen_Manual, barcode: '' });

		this.cleanFormControl('quantity');
	}

	registerSubmitWithMultiplier() {
		const weight = this.translateQuantityToFormattedNumber('weight');

		for (let i = 0; i < +this.form.controls.packages.value; i++) {
			this._likutScan.addCustomBarcodeScan({ quantity: weight, task: this.likut, source: scanHistoryOriginSource.popupScreen_Manual, barcode: '' });
		}

		for (const control of ['weight', 'packages'] as const) {
			this.cleanFormControl(control);
		}
	}

	quantityChanged(newValue: string) {
		this.form.controls.quantity.setValue(newValue);
	}

	quantityWithWeightChanged(newValue: LikutManualScanWeightToggle) {
		this.form.controls.weight.setValue(newValue.weight);
		this.form.controls.packages.setValue(newValue.packages);
	}

	toggleBetweenModes(mode: 'weight' | 'packages') {
		this.toggleMode$.next(mode === 'weight' ? 'packages' : 'weight');
	}

	updateQuantitySubmitted() {
		this.submitQuantity$.next(true);
	}
}
