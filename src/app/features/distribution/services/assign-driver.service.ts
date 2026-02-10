import { Injectable, inject } from '@angular/core';
import {
  DeliveryLine,
  TruckDistributionMainSQL,
  TruckDistributionUsers,
} from '@interfaces/truck-distribution';
import { RecordsetResponse } from '@interfaces/recordset-response';
import { HttpService } from 'src/app/shared/services/http.service';
import { BehaviorSubject, Observable, catchError, of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssignDriverService {
  private httpService = inject(HttpService);

  // Loading State
  public loading$ = this.httpService.loading$.asObservable();

  // Data Subjects (Private)
  private _assignments = new BehaviorSubject<TruckDistributionMainSQL[]>([]);
  private _drivers = new BehaviorSubject<TruckDistributionUsers[]>([]);
  private _deliveryLines = new BehaviorSubject<DeliveryLine[]>([]);
  private _selectedDriver = new BehaviorSubject<TruckDistributionUsers | null>(null);

  // Exposed Observables (Read-only)
  public readonly assignments$ = this._assignments.asObservable();
  public readonly drivers$ = this._drivers.asObservable();
  public readonly deliveryLines$ = this._deliveryLines.asObservable();
  public readonly selectedDriver$ = this._selectedDriver.asObservable();

  private baseUrl = '/mobil/truck-distribution';

  init() {
    this.refreshDrivers();
    this.refreshDeliveryLines();
    this.refreshAssignments();
  }

  // --- Data Fetching Methods (Refresh Pattern) ---

  refreshDrivers(): void {
    const url = `${this.baseUrl}/get-all-users-for-assignment-kanban`;
    this.httpService
      .get<RecordsetResponse<TruckDistributionUsers>>(url)
      .pipe(catchError((err) => this.handleError(err, 'Failed to fetch drivers')))
      .subscribe(({ recordset }) => {
        this._drivers.next(recordset || []);
      });
  }

  refreshDeliveryLines(): void {
    const url = `${this.baseUrl}/get-all-delivery-lines-for-assign`;
    this.httpService
      .get<RecordsetResponse<DeliveryLine>>(url)
      .pipe(catchError((err) => this.handleError(err, 'Failed to fetch delivery lines')))
      .subscribe(({ recordset }) => {
        this._deliveryLines.next(recordset || []);
      });
  }

  refreshAssignments(): void {
    const url = `${this.baseUrl}/get-all-for-assignment-kanban`;
    this.httpService
      .get<RecordsetResponse<TruckDistributionMainSQL>>(url)
      .pipe(catchError((err) => this.handleError(err, 'Failed to fetch assignments')))
      .subscribe(({ recordset }) => {
        const filtered = (recordset || []).filter(
          (item) => item.PODStatus === '0' && item.AssignTo === null
        );
        this._assignments.next(filtered);
      });
  }

  // --- State Updates ---

  setSelectedDriver(driver: TruckDistributionUsers | null): void {
    this._selectedDriver.next(driver);
  }

  // --- Error Handling ---

  private handleError(error: HttpErrorResponse, message: string): Observable<any> {
    console.error(message, error);
    // You could also add a toast notification service here if available
    return of({ recordset: [] }); // Return empty specific structure to prevent breaks, or throwError() based on preference
  }
}
