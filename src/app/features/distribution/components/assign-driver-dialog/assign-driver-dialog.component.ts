import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { AssignDriverService } from '../../services/assign-driver.service';
import { TruckDistributionUsers } from '@interfaces/truck-distribution';

@Component({
  selector: 'app-assign-driver-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatListModule],
  templateUrl: './assign-driver-dialog.component.html',
  styles: [
    `
      .driver-list-container {
        max-height: 400px;
        overflow-y: auto;
        min-width: 300px;
      }
      .selection-count {
        margin-bottom: 12px;
        color: #666;
        font-size: 14px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignDriverDialogComponent {
  private dialogRef = inject(MatDialogRef<AssignDriverDialogComponent>);
  private assignDriverService = inject(AssignDriverService);

  drivers$ = this.assignDriverService.drivers$;
  selectedDrivers: TruckDistributionUsers[] = [];
  selectedCount = this.assignDriverService.getSelectedCount();

  onSelectionChange(options: any): void {
    this.selectedDrivers = options.map((o: any) => o.value);
  }

  confirm(): void {
    if (this.selectedDrivers.length === 1) {
      this.dialogRef.close(this.selectedDrivers[0]);
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
