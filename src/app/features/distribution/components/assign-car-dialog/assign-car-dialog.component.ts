import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { AssignDriverService } from '../../services/assign-driver.service';
import { Car } from '@interfaces/truck-distribution';

@Component({
  selector: 'app-assign-car-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatListModule],
  templateUrl: './assign-car-dialog.component.html',
  styles: [
    `
      .car-list-container {
        max-height: 400px;
        overflow-y: auto;
        min-width: 300px;
      }
      .selection-count {
        margin-bottom: 12px;
        color: #666;
        font-size: 14px;
      }
      .car-option {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      }
      .car-num {
        font-weight: 500;
      }
      .car-ton {
        color: #888;
        font-size: 13px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignCarDialogComponent {
  private dialogRef = inject(MatDialogRef<AssignCarDialogComponent>);
  private assignDriverService = inject(AssignDriverService);

  cars$ = this.assignDriverService.cars$;
  selectedCount = this.assignDriverService.getSelectedCount();
  selectedCar: Car | null = null;

  onSelectionChange(options: any): void {
    this.selectedCar = options[0]?.value || null;
  }

  confirm(): void {
    if (this.selectedCar) {
      this.dialogRef.close(this.selectedCar);
    }
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
