import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ClientWalkOrder, ClientWalkOrderPossibleDays, clientWalkOrderValues } from 'src/app/Interfaces/reports';
import { dayToHebrewDay } from 'src/app/Utility/functions';

@Component({
	selector: 'app-dialog',
	templateUrl: './dialog.component.html',
	styleUrls: ['./dialog.component.scss'],
})
export class ClientWalkDialogComponent implements OnInit {
	constructor(@Inject(MAT_DIALOG_DATA) public data: { day: ClientWalkOrderPossibleDays; row: ClientWalkOrder }, public dialogRef: MatDialogRef<ClientWalkDialogComponent>, private _fb: FormBuilder) {}

	form = this._fb.nonNullable.group({
		dayValue: ['', [Validators.pattern('^\\d{1,2}$'), Validators.max(12)]],
		walkOrder: ['', [Validators.pattern('^\\d{1,3}$')]],
	});

	title = '';

	selectValues = clientWalkOrderValues;

	ngOnInit(): void {
		if (this.data.row) {
			this.form.patchValue({
				dayValue: this.data.row[this.data.day],
				walkOrder: this.data.row.WalkOrder,
			});
		}
		this.title = `${this.data.row.ClientID} - ${this.data.row.ClientName} - ${dayToHebrewDay(this.data.day)}`;
	}

	onFormSubmit() {
		// const { dayValue, walkOrder } = this.form.value;
		const { dayValue, walkOrder } = this.form.controls;
		const output = {};
		if (dayValue.valid || !dayValue.value) {
			output['dayValue'] = dayValue.value || '0';
		}
		if (walkOrder.valid || !walkOrder.value) {
			output['walkOrder'] = walkOrder.value || '0';
		}
		this.dialogRef.close(output);
	}

	getErrorMessage(control: 'dayValue' | 'walkOrder') {
		if (control === 'dayValue') {
			if (this.form.controls.dayValue.hasError('pattern') || this.form.controls.dayValue.hasError('max')) {
				return 'ערך חייב להיות מספר בין 1 ל-12';
			}
		}

		if (control === 'walkOrder') {
			if (this.form.controls.walkOrder.hasError('pattern')) {
				return 'ניתן להקליד עד 3 ספרות';
			}
		}

		return 'שדה חובה';
	}
}
