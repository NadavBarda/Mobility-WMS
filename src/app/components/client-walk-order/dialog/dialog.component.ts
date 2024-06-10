import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ClientWalkOrder, ClientWalkOrderPossibleDays } from 'src/app/Interfaces/reports';
import { dayToHebrewDay } from 'src/app/Utility/functions';

@Component({
	selector: 'app-dialog',
	templateUrl: './dialog.component.html',
	styleUrls: ['./dialog.component.scss'],
})
export class ClientWalkDialogComponent implements OnInit {
	constructor(@Inject(MAT_DIALOG_DATA) public data: { day: ClientWalkOrderPossibleDays; row: ClientWalkOrder }, public dialogRef: MatDialogRef<ClientWalkDialogComponent>, private _fb: FormBuilder) {}

	form = this._fb.nonNullable.group({
		dayValue: ['', [Validators.required, Validators.pattern('^\\d{1}$')]],
		walkOrder: ['', [Validators.required, Validators.pattern('^\\d{1,3}$')]],
	});

	title = '';

	ngOnInit(): void {
		this.title = `${this.data.row.ClientID} - ${this.data.row.ClientName} - ${dayToHebrewDay(this.data.day)}`
	}

	onFormSubmit() {
		this.dialogRef.close(this.form.value);
	}

	getErrorMessage(control: 'dayValue' | 'walkOrder') {
		if (control === 'dayValue') {
			if (this.form.controls.dayValue.hasError('pattern')) {
				return 'הקלד ספרה בודדת';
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
