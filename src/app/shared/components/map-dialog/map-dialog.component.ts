import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MapComponent } from '../map/map.component';
import { MapMarker } from '../../../Interfaces/map';

export interface MapDialogData {
  coordinates?: MapMarker[];
  radius?: number;
}

@Component({
  selector: 'app-map-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MapComponent],
  template: `
    <div class="map-dialog-container">
      <div mat-dialog-title class="dialog-header">
        <button mat-icon-button (click)="close()" class="close-btn">
          <i class="material-icons">close</i>
        </button>
        <h2>מפת הלקוחות</h2>
      </div>
      <div mat-dialog-content class="dialog-content">
        <app-map-standalone
          [coordinates]="data.coordinates"
          [radius]="data.radius"
        ></app-map-standalone>
      </div>
    </div>
  `,
  styles: [
    `
      .map-dialog-container {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
      }
      .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px;
        margin: 0;
      }
      .dialog-header h2 {
        margin: 0;
        font-size: 1.25rem;
      }
      .close-btn {
        color: #666;
      }
      .dialog-content {
        flex: 1;
        padding: 0;
        margin: 0;
      }
      app-map-standalone {
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class MapDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<MapDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MapDialogData
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}
