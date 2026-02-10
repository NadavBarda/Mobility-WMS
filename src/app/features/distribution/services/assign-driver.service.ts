import { Injectable, inject } from '@angular/core';
import {
  DeliveryLine,
  TruckDistributionMainSQL,
  TruckDistributionUsers,
} from '@interfaces/truck-distribution';
import { RecordsetResponse } from '@interfaces/recordset-response';

import { HttpService } from 'src/app/shared/services/http.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AssignDriverService {
  private httpService = inject(HttpService);
  public loading$ = this.httpService.loading$.asObservable();
  public assignments = new BehaviorSubject<TruckDistributionMainSQL[]>([]);
  public drivers = new BehaviorSubject<TruckDistributionUsers[]>([]);
  public deliveryLines = new BehaviorSubject<DeliveryLine[]>([]);

  private baseUrl = '/mobil/truck-distribution';

  init() {
    this.fetchDrivers();
    this.fetchDeliveryLines();
    this.fetchAllAssignment();
  }

  fetchDrivers() {
    const url = `${this.baseUrl}/get-all-users-for-assignment-kanban`;

    this.httpService
      .get<RecordsetResponse<TruckDistributionUsers>>(url)
      .subscribe(({ recordset }) => {
        this.drivers.next(recordset);
      });
  }

  fetchDeliveryLines() {
    const url = `${this.baseUrl}/get-all-delivery-lines-for-assign`;

    this.httpService.get<RecordsetResponse<DeliveryLine>>(url).subscribe(({ recordset }) => {
      this.deliveryLines.next(recordset);
    });
  }

  fetchAllAssignment() {
    const url = `${this.baseUrl}/get-all-for-assignment-kanban`;

    this.httpService
      .get<RecordsetResponse<TruckDistributionMainSQL>>(url)
      .subscribe(({ recordset }) => {
        const filtered = recordset.filter(
          (item) => item.PODStatus === '0' && item.AssignTo === null
        );
        this.assignments.next(filtered);
      });
  }
}
