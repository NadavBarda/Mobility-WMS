import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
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
  @Input() public deliveryLineControl!: FormControl<string[]>;
  @Input() public dateRange!: FormGroup;
  @Input() public deliveryLines: DeliveryLine[] | null = null;

  clearFilters(): void {
    this.deliveryLineControl.reset([]);
    this.dateRange.reset();
  }
}
