import { Component, Inject, inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Alert } from 'src/app/Interfaces/alerts';
import { StoreService } from 'src/app/services/store.service';
import { GalleryImage } from '@interfaces/gallery';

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
export class AlertDialogImageComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<AlertDialogImageComponent>);
  private _ss = inject(StoreService);

  imageGallery: GalleryImage[] = [];

  constructor(@Inject(MAT_DIALOG_DATA) public data: AlertDialogData) {}

  ngOnInit(): void {
    this.setImages();
  }

  setImages() {
    this.imageGallery = this.data.alerts.map((alert) => ({
      src: `${this._ss.CustomerInformation.CustServer}/alerts/${alert.ID}.jpg`,
      thumb: `${this._ss.CustomerInformation.CustServer}/alerts/${alert.ID}.jpg`,
      alt: alert.Name,
    }));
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
