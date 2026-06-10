import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, first } from 'rxjs/operators';

import {
  DeliveryLine,
  TruckDistributionMainSQL,
  TruckDistributionUsers,
  TruckDistributionAssignmentUpdateAgent,
  Car,
} from '@interfaces/truck-distribution';
import { RecordsetResponse } from '@interfaces/recordset-response';
import { HttpService } from 'src/app/shared/services/http.service';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';

import {
  FilterCriteria,
  applyAssignmentsFilters,
} from '../components/assign-driver/assign-driver.utils';

const initialFilterCriteria: FilterCriteria = {
  term: '',
  lines: [],
  dateRange: { start: null, end: null },
};

@Injectable({
  providedIn: 'root',
})
export class AssignDriverService {
  private httpService = inject(HttpService);
  private bottomPopupService = inject(BottomPopupService);

  public loading$ = this.httpService.loading$.asObservable();

  private _assignments = new BehaviorSubject<TruckDistributionMainSQL[]>([]);
  private _drivers = new BehaviorSubject<TruckDistributionUsers[]>([]);
  private _deliveryLines = new BehaviorSubject<DeliveryLine[]>([]);
  private _selectedDriver = new BehaviorSubject<TruckDistributionUsers | null>(null);
  private _selectedDocIds = new BehaviorSubject<string[]>([]);
  private _cars = new BehaviorSubject<Car[]>([]);

  private _filterCriteria$ = new BehaviorSubject<FilterCriteria>(initialFilterCriteria);

  public readonly assignments$ = this._assignments.asObservable();
  public readonly drivers$ = this._drivers.asObservable();
  public readonly deliveryLines$ = this._deliveryLines.asObservable();
  public readonly selectedDriver$ = this._selectedDriver.asObservable();
  public readonly selectedDocIds$ = this._selectedDocIds.asObservable();
  public readonly cars$ = this._cars.asObservable();
  public readonly filterCriteria$ = this._filterCriteria$.asObservable();

  public hasCarsList = false;

  public readonly filteredAssignments$ = combineLatest([
    this.assignments$,
    this.filterCriteria$,
  ]).pipe(map(([assignments, criteria]) => applyAssignmentsFilters(assignments, criteria)));

  private baseUrl = '/mobil/truck-distribution';

  init() {
    this.clearAll();
    this.refreshDrivers();
    this.refreshDeliveryLines();
    this.refreshAssignments();
    this.refreshCars();
  }

  clearAll() {
    this._selectedDriver.next(null);
    this._selectedDocIds.next([]);
    this._filterCriteria$.next(initialFilterCriteria);
  }

  // --- Data Fetching Methods ---

  refreshDrivers(): void {
    const url = `${this.baseUrl}/get-all-users-for-assignment-kanban`;
    this.refreshData<TruckDistributionUsers>(url, 'Failed to fetch drivers').subscribe(
      ({ recordset }) => {
        this._drivers.next(recordset || []);
      }
    );
  }

  refreshCars(): void {
    const url = `${this.baseUrl}/get-all-cars`;
    this.httpService
      .get<RecordsetResponse<Car>>(url)
      .pipe(first())
      .subscribe({
        next: ({ recordset }) => {
          this._cars.next(recordset || []);
          this.hasCarsList = true;
        },
        error: (err: HttpErrorResponse) => {
          console.error('Failed to fetch cars', err);
          if (err && err.status >= 400 && err.status < 500) {
            this.hasCarsList = false;
          } else {
            this.hasCarsList = true;
          }
        },
      });
  }

  refreshDeliveryLines(): void {
    const url = `${this.baseUrl}/get-all-delivery-lines-for-assign`;
    this.refreshData<DeliveryLine>(url, 'Failed to fetch delivery lines').subscribe(
      ({ recordset }) => {
        this._deliveryLines.next(recordset || []);
      }
    );
  }

  refreshAssignments(): void {
    const url = `${this.baseUrl}/get-all-for-assignment`;
    this.refreshData<TruckDistributionMainSQL>(url, 'Failed to fetch assignments').subscribe(
      ({ recordset }) => {
        const filtered = (recordset || []).filter(
          (item) => item.PODStatus !== '1' && item.AssignTo === null
        );
        this._assignments.next(filtered);
      }
    );
  }

  /**
   * Internal helper that maintains type safety through the whole pipe
   */
  private refreshData<T>(
    url: string,
    errorMessage = 'Failed to fetch data'
  ): Observable<RecordsetResponse<T>> {
    return this.httpService.get<RecordsetResponse<T>>(url).pipe(
      catchError((err) => this.handleError<T>(err, errorMessage)),
      first()
    );
  }

  // --- State Updates ---

  setSelectedDriver(driver: TruckDistributionUsers | null): void {
    this._selectedDriver.next(driver);
  }

  setSelectedDocIds(ids: string[]): void {
    this._selectedDocIds.next(ids);
  }

  clearSelection(): void {
    this._selectedDocIds.next([]);
  }

  getSelectedCount(): number {
    return this._selectedDocIds.value.length;
  }

  updateFilters(newCriteria: Partial<FilterCriteria>): void {
    this._filterCriteria$.next({ ...this._filterCriteria$.value, ...newCriteria });
  }

  assignDriver(carNum?: string) {
    const driver = this._selectedDriver.value;
    const docIDs = this._selectedDocIds.value;

    if (!driver || !docIDs.length) {
      console.warn('No driver or documents selected');
      return;
    }

    const docNums = this._assignments.value
      .filter((listing) => docIDs.includes(listing.DocID))
      .map((listing) => listing.DocNum);

    if (!docNums.length) {
      console.warn('No matching documents found for selected IDs');
      return;
    }

    if (this.hasCarsList && carNum) {
      const body = {
        AssignTo: driver.AgentID,
        CarNum: carNum,
        DocNum: docNums,
      };

      const url = `${this.baseUrl}/set-assignment-agent-and-car-Kanban`;

      this.httpService.patch<void>(url, body).subscribe({
        next: () => this.onSuccess(),
        error: (err) => console.error('Failed to assign driver and car', err),
      });
    } else {
      const body: TruckDistributionAssignmentUpdateAgent = {
        AssignTo: driver.AgentID,
        DocNum: docNums,
      };

      const url = `${this.baseUrl}/set-assignment-agent-kanban`;

      this.httpService.patch<void>(url, body).subscribe({
        next: () => this.onSuccess(),
        error: (err) => console.error('Failed to assign driver', err),
      });
    }
  }

  onSuccess() {
    this.refreshAssignments();
    this.clearSelection();
    this.bottomPopupService.show('הנהג שויך בהצלחה', {
      options: { duration: 1500 },
    });
  }

  updatePODDate(docId: string, newDate: string) {
    const formattedDate = new Date(newDate).toISOString();

    const body = {
      DocID: docId,
      PODDate: formattedDate,
      line: { DocID: docId, PODDate: formattedDate },
      lines: [{ DocID: docId, PODDate: formattedDate }],
    };

    const url = `${this.baseUrl}/update-poddate`;

    this.httpService.patch<void>(url, body).subscribe({
      next: () => {
        this.refreshAssignments();
        this.bottomPopupService.show('תאריך עודכן בהצלחה', {
          options: { duration: 2000 },
        });
      },
      error: (err) => {
        console.error('Failed to update date', err);
        this.bottomPopupService.show('שגיאה בעדכון תאריך', {
          options: { duration: 2000 },
        });
      },
    });
  }

  // --- Error Handling ---

  private handleError<T>(
    error: HttpErrorResponse,
    message: string
  ): Observable<RecordsetResponse<T>> {
    console.error(message, error);
    return of({ recordset: [] as T[] } as RecordsetResponse<T>);
  }
}
