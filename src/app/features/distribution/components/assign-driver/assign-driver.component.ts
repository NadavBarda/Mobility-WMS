import { Component, OnInit, inject, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AssignDriverService } from '../../services/assign-driver.service';
import { TabulatorTableComponent } from 'src/app/shared/components/tabulator-table/tabulator-table.component';
import { ASSIGN_DRIVER_COLUMNS } from './assign-driver.config';
import { TruckDistributionMainSQL } from '@interfaces/truck-distribution';
import { AssignDriverHeaderComponent } from '../assign-driver-header/assign-driver-header.component';
import { AssignDriverDialogComponent } from '../assign-driver-dialog/assign-driver-dialog.component';
import { AssignDriverFiltersComponent } from '../assign-driver-filters/assign-driver-filters.component';
import { AssignCarDialogComponent } from '../assign-car-dialog/assign-car-dialog.component';
import { Subject, BehaviorSubject } from 'rxjs';
import { map, startWith, takeUntil } from 'rxjs/operators';
import { CanvasPopupComponent } from 'src/app/components/canvas-popup/canvas-popup.component';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { DateEditDialogComponent } from '../date-edit-dialog/date-edit-dialog.component';

import { assignDriverRowFormatter } from './assign-driver.utils';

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
    CanvasPopupComponent,
  ],
  templateUrl: './assign-driver.component.html',
  styleUrls: ['./assign-driver.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignDriverComponent implements OnInit, OnDestroy {
  private assignDriverService = inject(AssignDriverService);
  private dialog = inject(MatDialog);
  private truckDistributionService = inject(TruckDistributionService);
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

  shouldShowPDFPopup$ = new BehaviorSubject<boolean>(false);
  pdfSRC$ = new BehaviorSubject<string>('');

  // Service Data
  loading$ = this.assignDriverService.loading$;
  assignments$ = this.assignDriverService.assignments$;
  selectedDriver$ = this.assignDriverService.selectedDriver$;
  selectedDocIds$ = this.assignDriverService.selectedDocIds$;
  deliveryLines$ = this.assignDriverService.deliveryLines$;

  rowFormatter = assignDriverRowFormatter;

  // Derived State
  filteredAssignments$ = this.assignDriverService.filteredAssignments$;

  driverButtonLabel$ = this.selectedDriver$.pipe(
    map((driver) => driver?.UserName?.trim() || 'בחר נהג')
  );

  ngOnInit(): void {
    this.initialFilter();
    this.assignDriverService.init();
  }

  // Sync form changes to service
  initialFilter() {
    this.filtersForm.valueChanges
      .pipe(startWith(this.filtersForm.value), takeUntil(this.destroy$))
      .subscribe((values) => {
        this.assignDriverService.updateFilters({
          term: values.search,
          lines: values.deliveryLines,
          dateRange: values.dateRange as any,
          ...values.dateRange,
        });
      });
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

  onCellClicked(data: { field: string; rowData: any }): void {
    if (data.field === 'DocNum') {
      this.openPDFPopup(data.rowData);
    }
    if (data.field === 'PODDate') {
      this.openDateEditDialog(data.rowData);
    }
  }

  openDateEditDialog(rowData: TruckDistributionMainSQL) {
    const dialogRef = this.dialog.open(DateEditDialogComponent, {
      data: { date: rowData.PODDate ? rowData.PODDate.substring(0, 10) : '' },
      width: '300px',
      direction: 'rtl',
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((newDate: string | undefined) => {
        if (newDate !== undefined) {
          this.assignDriverService.updatePODDate(rowData.DocID, newDate);
        }
      });
  }

  openPDFPopup(teuda: TruckDistributionMainSQL) {
    console.log(teuda);

    if (!teuda.OrgPDF) {
      alert('לא נמצא קובץ PDF');
      return;
    }

    this.shouldShowPDFPopup$.next(true);
    this.pdfSRC$.next(
      this.truckDistributionService.resolvePDFLink({ filename: teuda.OrgPDF, mode: 'OrgPDF' })
    );
  }

  closePDFPopup() {
    this.shouldShowPDFPopup$.next(false);
    this.pdfSRC$.next('');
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

        if (this.assignDriverService.hasCarsList) {
          const carDialogRef = this.dialog.open(AssignCarDialogComponent, {
            width: '400px',
            direction: 'rtl',
          });

          carDialogRef
            .afterClosed()
            .pipe(takeUntil(this.destroy$))
            .subscribe((selectedCar) => {
              if (selectedCar && selectedCar.CarNum) {
                this.assignDriverService.assignDriver(selectedCar.CarNum);
              } else {
                this.assignDriverService.setSelectedDriver(null);
              }
            });
        } else {
          this.assignDriverService.assignDriver();
        }
      });
  }

  onRefreshData() {
    this.assignDriverService.init();
  }
}
