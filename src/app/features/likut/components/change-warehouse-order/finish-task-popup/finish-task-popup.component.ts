import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { OrderProduct } from 'src/app/Interfaces/likut/change-warehouse';

@Component({
  selector: 'app-finish-task-popup',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  templateUrl: './finish-task-popup.component.html',
  styleUrls: ['./finish-task-popup.component.scss'],
})
export class FinishTaskPopupComponent {
  constructor(
    public dialogRef: MatDialogRef<FinishTaskPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: OrderProduct[]
  ) {}

  onClose(result: boolean): void {
    this.dialogRef.close(result);
  }
}
