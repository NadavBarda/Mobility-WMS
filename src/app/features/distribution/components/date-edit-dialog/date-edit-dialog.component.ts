import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-date-edit-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule, FormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <div dir="rtl" style="padding: 20px;">
      <h2 style="margin-bottom: 20px;">עדכון תאריך אספקה</h2>
      <mat-form-field appearance="fill" style="width: 100%;">
        <mat-label>תאריך חדש</mat-label>
        <input matInput type="date" [(ngModel)]="newDate" />
      </mat-form-field>
      <div style="margin-top: 15px; display: flex; justify-content: flex-end; gap: 10px;">
        <button mat-button (click)="cancel()">ביטול</button>
        <button mat-raised-button color="primary" (click)="confirm()">שמור</button>
      </div>
    </div>
  `,
})
export class DateEditDialogComponent {
  data = inject(MAT_DIALOG_DATA);
  newDate = this.data?.date || '';
  dialogRef = inject(MatDialogRef);

  confirm() {
    this.dialogRef.close(this.newDate);
  }
  cancel() {
    this.dialogRef.close(undefined);
  }
}
