import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { Component, inject, Inject } from '@angular/core';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { compress } from 'lz-string';
import { BehaviorSubject, startWith, map, combineLatest } from 'rxjs';
import { MaterialModule } from 'src/app/modules/material/material.module';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { StoreService } from 'src/app/services/store.service';

@Component({
	selector: 'app-customer-information-override-modal',
	templateUrl: './customerInformationPopup.component.html',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, FormsModule, MaterialModule, ScrollingModule],
	styles: [
		`
			.example-viewport {
				min-height: 50vh;
			}
		`,
	],
})
export class CustomerInformationOverrideModalComponent {
	_ss = inject(StoreService);
	fb = inject(FormBuilder);
	_bottomPopup = inject(BottomPopupService);
	dialogRef = inject(MatDialogRef<CustomerInformationOverrideModalComponent>);
	data = inject(MAT_DIALOG_DATA);

	headers = Object.keys(this.data);
	values: (string | number | null)[] = Object.values(this.data);

	isAddLocalPropertyToCustomerInformationInputShowing = false;

	searchControl = new FormControl('', { nonNullable: true });

	addPropertyControl = new FormControl('', { nonNullable: true });

	headersAndValues$ = new BehaviorSubject(this.headers.map((header, i) => ({ header, value: this.values[i] })));

	displayedValues$ = combineLatest([this.searchControl.valueChanges.pipe(startWith('')), this.headersAndValues$]).pipe(
		map(([search, values]) => {
			if (!search) return [...values];

			return [...values].filter(({ header, value }) => {
				const searchRegex = new RegExp(search, 'i');

				return searchRegex.test(header) || searchRegex.test(value as string);
			});
		}),
	);

	form = this.fb.nonNullable.group(this.headers.reduce((acc, curr, i) => ({ ...acc, [curr]: [<string>null] }), {}));

	onNoClick(): void {
		this.dialogRef.close();
	}

	onSubmit() {
		const newValues = this.form.value;
		for (const key in newValues) {
			if (!newValues[key]) {
				newValues[key] = this.data[key];
			}
		}
		this._ss.CustomerInformation = this.form.value;
		this.saveCustomerInfoAndShowUser(this.form.value);
	}

	handleFillValueIfEmpty(event: KeyboardEvent, controlName: string, placeholderValue: string | number) {
		if (event.key === '/' && !this.form.get(controlName).value) {
			event.preventDefault();
			this.form.controls[controlName].setValue(placeholderValue || '');
		}
	}

	onAddCustomPropertySubmit() {
		const newProperty = this.addPropertyControl.value;
		if (!newProperty) {
			return;
		}
		this._ss.CustomerInformation[newProperty] = '0';
		this.saveCustomerInfoAndShowUser(this._ss.CustomerInformation);
	}

	saveCustomerInfoAndShowUser(custInfo) {
		const compressed = compress(JSON.stringify(custInfo));
		localStorage.setItem('CustomerInformation', compressed);

		console.log(custInfo);

		this._bottomPopup.show('Customer Information Saved', { action: 'Ok', forgetDefaultOptions: true, options: { duration: 2000 } });
		this.dialogRef.close();
	}
}
