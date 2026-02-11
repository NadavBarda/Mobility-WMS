import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, first } from 'rxjs/operators';

import {
  DeliveryLine,
  TruckDistributionMainSQL,
  TruckDistributionUsers,
} from '@interfaces/truck-distribution';
import { RecordsetResponse } from '@interfaces/recordset-response';
import { HttpService } from 'src/app/shared/services/http.service';

@Injectable({
  providedIn: 'root',
})
export class AssignDriverService {
  private httpService = inject(HttpService);

  public loading$ = this.httpService.loading$.asObservable();

  private _assignments = new BehaviorSubject<TruckDistributionMainSQL[]>([]);
  private _drivers = new BehaviorSubject<TruckDistributionUsers[]>([]);
  private _deliveryLines = new BehaviorSubject<DeliveryLine[]>([]);
  private _selectedDriver = new BehaviorSubject<TruckDistributionUsers | null>(null);
  private _selectedDocIds = new BehaviorSubject<string[]>([]);

  public readonly assignments$ = this._assignments.asObservable();
  public readonly drivers$ = this._drivers.asObservable();
  public readonly deliveryLines$ = this._deliveryLines.asObservable();
  public readonly selectedDriver$ = this._selectedDriver.asObservable();
  public readonly selectedDocIds$ = this._selectedDocIds.asObservable();

  private baseUrl = '/mobil/truck-distribution';

  init() {
    this.refreshDrivers();
    this.refreshDeliveryLines();
    this.refreshAssignments();
  }

  // --- Data Fetching Methods ---

  refreshDrivers(): void {
    const url = `${this.baseUrl}/get-all-users-for-assignment-kanban`;
    this.refreshData<TruckDistributionUsers>(url, 'Failed to fetch drivers')
      .pipe(first()) // Automatically unsubscribes after the first emission
      .subscribe(({ recordset }) => {
        this._drivers.next(recordset || []);
      });
  }

  refreshDeliveryLines(): void {
    const url = `${this.baseUrl}/get-all-delivery-lines-for-assign`;
    this.refreshData<DeliveryLine>(url, 'Failed to fetch delivery lines')
      .pipe(first())
      .subscribe(({ recordset }) => {
        this._deliveryLines.next(recordset || []);
      });
  }

  refreshAssignments(): void {
    const url = `${this.baseUrl}/get-all-for-assignment-kanban`;
    this.refreshData<TruckDistributionMainSQL>(url, 'Failed to fetch assignments')
      .pipe(first())
      .subscribe(({ recordset }) => {
        const filtered = (recordset || []).filter(
          (item) => item.PODStatus === '0' && item.AssignTo === null
        );
        this._assignments.next(filtered);
      });
  }

  /**
   * Internal helper that maintains type safety through the whole pipe
   */
  private refreshData<T>(
    url: string,
    errorMessage = 'Failed to fetch data'
  ): Observable<RecordsetResponse<T>> {
    return this.httpService
      .get<RecordsetResponse<T>>(url)
      .pipe(catchError((err) => this.handleError<T>(err, errorMessage)));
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

  // --- Error Handling ---

  private handleError<T>(
    error: HttpErrorResponse,
    message: string
  ): Observable<RecordsetResponse<T>> {
    console.error(message, error);
    return of({ recordset: [] as T[] } as RecordsetResponse<T>);
  }
}
