import { Component, Inject, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Alert } from 'src/app/Interfaces/alerts';
import { StoreService } from 'src/app/services/store.service';

export interface AlertDialogData {
  alerts: Alert[];
  confirmAction?: boolean;
  confirmActionWithoutCancel?: boolean;
}

@Component({
  selector: 'app-alert-dialog-image',
  templateUrl: './alert-dialog-image.component.html',
  styleUrls: ['./alert-dialog-image.component.scss'],
})
export class AlertDialogImageComponent {
  private dialogRef = inject(MatDialogRef<AlertDialogImageComponent>);
  private _ss = inject(StoreService);

  constructor(@Inject(MAT_DIALOG_DATA) public data: AlertDialogData) {}

  get imageUrl(): string {
    const imageName = this.data.alerts[0]?.JSON.imageName;
    const server = this._ss.CustomerInformation.CustServer;

    if (!imageName) return '';
    return `${server}/mobil/download-alerts-picture/${imageName}`;
  }

  get message(): string {
    return this.data.alerts[0]?.Msg || '';
  }

  get title(): string {
    return this.data.alerts[0]?.Name || 'הודעה חדשה';
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
