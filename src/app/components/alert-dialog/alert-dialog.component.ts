import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Alert, MsgType, MsgTypeText } from 'src/app/Interfaces/alerts';
import { AlertService } from 'src/app/services/alert.service';

@Component({
	selector: 'app-alert-dialog',
	template: `
		<div mat-dialog-content style="font-size: 16px; font-weight: 600">
			<p *ngFor="let msg of messages">{{ msg }}</p>
		</div>
		<div mat-dialog-actions>
			<ng-container *ngIf="confirmAction">
				<button mat-button (click)="onYesClick()" cdkFocusInitial>אישור</button>
				<button mat-button (click)="onNoClick()" cdkFocusInitial>בטל</button>
			</ng-container>
			<ng-container *ngIf="confirmActionWithoutCancel">
				<button mat-button (click)="onNoClick()" cdkFocusInitial>הבנתי</button>
			</ng-container>
			<ng-template #normalCloseBlock>
				<button mat-button mat-dialog-close cdkFocusInitial>סגור</button>
			</ng-template>
		</div>
	`,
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
		@Inject(MAT_DIALOG_DATA) private data: { alerts: Alert[]; confirmAction?: boolean; confirmActionWithoutCancel?: boolean },
		private _alert: AlertService,
	) {}

	confirmAction = this.data.confirmAction ?? false;
	confirmActionWithoutCancel = this.data.confirmActionWithoutCancel ?? false;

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
