import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DeliveryLine } from 'src/app/Interfaces/truck-distribution';
@Component({
  selector: 'app-assign-driver-filters',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './assign-driver-filters.component.html',
  styleUrls: ['./assign-driver-filters.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignDriverFiltersComponent {
  @Input() public filtersForm!: FormGroup;
  @Input() public deliveryLines: DeliveryLine[] | null = null;
  @Input() public hasSelection: boolean | null = false;
  @Input() public driverButtonLabel: string | null = 'בחר נהג';
  @Output() public refreshData = new EventEmitter<void>();
  @Output() public assignDriver = new EventEmitter<void>();

  public isFiltersShown = true;

  toggleFilters(): void {
    this.isFiltersShown = !this.isFiltersShown;
  }

  clearFilters(): void {
    this.filtersForm.controls['deliveryLines'].reset([]);
    this.filtersForm.controls['dateRange'].reset();
  }

  handleRefreshData() {
    this.refreshData.emit();
  }

  handleAssignDriver() {
    this.assignDriver.emit();
  }
}
