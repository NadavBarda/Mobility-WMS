import {
  Component,
  OnInit,
  inject,
  ViewChild,
  ChangeDetectionStrategy,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AssignDriverService } from '../../services/assign-driver.service';
import { TabulatorTableComponent } from 'src/app/shared/components/tabulator-table/tabulator-table.component';
import { ASSIGN_DRIVER_COLUMNS } from './assign-driver.config';
import { TruckDistributionMainSQL, TruckDistributionUsers } from '@interfaces/truck-distribution';

import { AssignDriverHeaderComponent } from '../assign-driver-header/assign-driver-header.component';
import { AssignDriverDialogComponent } from '../assign-driver-dialog/assign-driver-dialog.component';
import { AssignDriverFiltersComponent } from '../assign-driver-filters/assign-driver-filters.component';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, startWith, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-assign-driver',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TabulatorTableComponent,
    MatButtonModule,
    AssignDriverHeaderComponent,
    AssignDriverFiltersComponent,
    MatFormFieldModule,
  ],
  templateUrl: './assign-driver.component.html',
  styleUrls: ['./assign-driver.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignDriverComponent implements OnInit, OnDestroy {
  @ViewChild(TabulatorTableComponent) tableComponent!: TabulatorTableComponent;

  private assignDriverService = inject(AssignDriverService);
  private dialog = inject(MatDialog);
  private destroy$ = new Subject<void>();

  readonly columnNames = ASSIGN_DRIVER_COLUMNS;

  // Local UI State
  filtersForm = new FormGroup({
    search: new FormControl<string>('', { nonNullable: true }),
    deliveryLines: new FormControl<string[]>([], { nonNullable: true }),
    dateRange: new FormGroup({
      start: new FormControl<Date | null>(null),
      end: new FormControl<Date | null>(null),
    }),
  });

  // Service Data
  loading$ = this.assignDriverService.loading$;
  assignments$ = this.assignDriverService.assignments$;
  selectedDriver$ = this.assignDriverService.selectedDriver$;
  selectedDocIds$ = this.assignDriverService.selectedDocIds$;
  deliveryLines$ = this.assignDriverService.deliveryLines$;

  // Derived State
  filteredAssignments$ = this.assignDriverService.filteredAssignments$;

  driverButtonLabel$ = this.selectedDriver$.pipe(
    map((driver) => driver?.UserName?.trim() || 'בחר נהג')
  );

  ngOnInit(): void {
    // Sync form changes to service
    this.filtersForm.valueChanges
      .pipe(startWith(this.filtersForm.value), takeUntil(this.destroy$))
      .subscribe((values) => {
        this.assignDriverService.updateFilters({
          term: values.search,
          lines: values.deliveryLines,
          dateRange: values.dateRange as any,
        });
      });

    // Initial data fetch
    this.assignDriverService.init();
  }

  ngOnDestroy(): void {
    this.assignDriverService.clearSelection();
    this.destroy$.next();
    this.destroy$.complete();
  }

  onRowSelectionChanged(selectedRows: TruckDistributionMainSQL[]): void {
    const ids = selectedRows.map((row) => row.DocID.toString());
    this.assignDriverService.setSelectedDocIds(ids);
  }

  openAssignDriverDialog(): void {
    const selectedCount = this.assignDriverService.getSelectedCount();
    if (selectedCount === 0) return;

    const dialogRef = this.dialog.open(AssignDriverDialogComponent, {
      width: '400px',
      direction: 'rtl',
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((confirm: boolean) => {
        if (!confirm) {
          return;
        }
        this.assignDriverService.assignDriver();
      });
  }

  onRefreshData() {
    this.assignDriverService.init();
  }
}
