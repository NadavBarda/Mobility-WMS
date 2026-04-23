import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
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
      .driver-option {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      }
      .driver-name {
        font-weight: 500;
      }
      .driver-id {
        color: #888;
        font-size: 13px;
        font-family: monospace;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignDriverDialogComponent {
  private dialogRef = inject(MatDialogRef<AssignDriverDialogComponent>);
  private assignDriverService = inject(AssignDriverService);

  drivers$ = this.assignDriverService.drivers$;
  selectedDriver$ = this.assignDriverService.selectedDriver$;
  selectedCount = this.assignDriverService.getSelectedCount();

  onSelectionChange(options: any): void {
    const driver = options[0]?.value || null;
    this.assignDriverService.setSelectedDriver(driver);
  }

  confirm(): void {
    this.dialogRef.close(true);
  }

  cancel(): void {
    this.assignDriverService.setSelectedDriver(null);
    this.dialogRef.close(false);
  }
}
