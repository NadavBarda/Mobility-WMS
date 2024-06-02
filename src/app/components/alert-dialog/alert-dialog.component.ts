import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Alert, MsgType, MsgTypeText } from 'src/app/Interfaces/alerts';
import { AlertService } from 'src/app/services/alert.service';

@Component({
	selector: 'app-alert-dialog',
	templateUrl: './alert-dialog.component.html',
	styles: [
		`
			* {
				direction: rtl;
			}
		`,
	],
})
export class AlertDialogComponent implements OnDestroy, OnInit {
	constructor(
		private dialogRef: MatDialogRef<AlertDialogComponent>,
		@Inject(MAT_DIALOG_DATA) public data: { alerts: Alert[]; confirmAction?: boolean; confirmActionWithoutCancel?: boolean },
		private _alert: AlertService,
	) {}

	ngOnInit(): void {
		if (this.shouldBlock) {
			this._alert.handleToggleBlurRootElement({ forceState: 'blur' });
		}
	}

	ngOnDestroy(): void {
		if (this.shouldBlock) {
			history.back();
		}
	}

	messages = this.data.alerts.map(alert => alert.Msg);

	shouldBlock = this.data.alerts.some(alert => alert.JSON.block);

	onNoClick(): void {
		this.dialogRef.close(false);
	}
	onYesClick(): void {
		this.dialogRef.close(true);
	}
}
