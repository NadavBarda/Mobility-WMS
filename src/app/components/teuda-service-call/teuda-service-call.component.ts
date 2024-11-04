import { DialogRef } from '@angular/cdk/dialog';
import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SerialNumSQL } from '@interfaces/service-call';
import { ServiceCallService } from '@services/service-call.service';

@Component({
	selector: 'app-teuda-service-call',
	templateUrl: './teuda-service-call.component.html',
	styleUrls: ['./teuda-service-call.component.scss'],
})
export class TeudaServiceCallComponent implements OnInit {
	private _serviceCall = inject(ServiceCallService);
	private fb = inject(FormBuilder);
	private dialogRef = inject(DialogRef);
	imagePrefix = '';

	title = 'פתיחת קריאת שירות';
	serialsLoading$ = this._serviceCall.loading$;
	serialNumbers$ = this._serviceCall.serialNumbers$;
	taskSendLoading$ = this._serviceCall.newServiceCallLoading$;
	taskID$ = this._serviceCall.serviceCallID$;
	uploadImageToServerCallback = (file: File) => this._serviceCall.uploadImageToServer(file);

	form = this.fb.group({
		serialNumber: [<SerialNumSQL>null],
		remark: ['', [Validators.maxLength(68), Validators.required]],
	});

	constructor(@Inject(MAT_DIALOG_DATA) public data: { clientid: string }) {}

	ngOnInit(): void {
		this._serviceCall.init();
		this.imagePrefix = this._serviceCall.serviceCallID$.value;
		if (!this.data.clientid) {
			this.dialogRef.close();
			throw new Error('no client id');
		}
		this._serviceCall.handleGetSerialNumbers(this.data.clientid);
	}

	addImageNameToUploadedImages(imageName: string) {
		this._serviceCall.addImageToUploadedImages(imageName);
	}

	getErrorMessage() {
		if (this.form.controls.remark.hasError('required')) {
			return 'שדה חובה';
		}
		if (this.form.controls.remark.hasError('maxlength')) {
			return 'לא ניתן לשלוח הערה עם יותר מ68 תווים';
		}

		return '';
	}

	onSubmit() {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}

		let { serialNumber, remark } = this.form.value;

		if (!serialNumber) {
			serialNumber = { ClientId: '', SerNum: '', ProductId: '', ProductName: '' };
		}

		this._serviceCall.handleSubmitNewServiceCall({ serialNumber, remark });
	}

	backFromTaskError() {
		this._serviceCall.newServiceCallLoading$.next('idle');
	}
}
