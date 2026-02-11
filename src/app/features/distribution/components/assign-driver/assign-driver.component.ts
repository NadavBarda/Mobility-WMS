import {
  Component,
  OnInit,
  inject,
  ViewChild,
  ChangeDetectionStrategy,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { AssignDriverService } from '../../services/assign-driver.service';
import { TabulatorTableComponent } from 'src/app/shared/components/tabulator-table/tabulator-table.component';
import { ASSIGN_DRIVER_COLUMNS } from './assign-driver.config';
import { TruckDistributionMainSQL, TruckDistributionUsers } from '@interfaces/truck-distribution';

import { AssignDriverHeaderComponent } from '../assign-driver-header/assign-driver-header.component';
import { AssignDriverDialogComponent } from '../assign-driver-dialog/assign-driver-dialog.component';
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
  searchControl = new FormControl<string>('', { nonNullable: true });

  // Service Data
  loading$ = this.assignDriverService.loading$;
  assignments$ = this.assignDriverService.assignments$;
  selectedDriver$ = this.assignDriverService.selectedDriver$;
  selectedDocIds$ = this.assignDriverService.selectedDocIds$;

  // Derived State
  filteredAssignments$!: Observable<TruckDistributionMainSQL[]>;

  driverButtonLabel$ = this.selectedDriver$.pipe(
    map((driver) => driver?.UserName?.trim() || 'בחר נהג')
  );

  ngOnInit(): void {
    // Initialize derived state
    this.filteredAssignments$ = combineLatest([
      this.assignments$,
      this.searchControl.valueChanges.pipe(startWith(this.searchControl.value)),
    ]).pipe(map(([assignments, term]) => this.filterAssignments(assignments, term)));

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
      .subscribe((selectedDriver: TruckDistributionUsers | null) => {
        if (!selectedDriver) {
          return;
        }
        this.assignDriverService.setSelectedDriver(selectedDriver);
        console.log('Selected Driver:', selectedDriver);
        // Logic to save assignment can be triggered here or in the service
      });
  }

  private filterAssignments(
    assignments: TruckDistributionMainSQL[],
    term: string
  ): TruckDistributionMainSQL[] {
    const searchTerm = term.toLowerCase();
    if (!searchTerm) {
      return assignments;
    }
    return assignments.filter(
      (row) =>
        row.DocNum?.toString().toLowerCase().includes(searchTerm) ||
        row.ClientID?.toString().toLowerCase().includes(searchTerm)
    );
  }
}
