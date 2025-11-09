import { Injectable, inject, OnDestroy } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { LikutScanService } from '@services/likut-scan.service';
import { Subject, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ExchangeWarehouseService implements OnDestroy {
  _likut = inject(LikutService);
  _likutScan = inject(LikutScanService);
  _ss = inject(StoreService);

  // State is managed as a simple boolean for Angular 15
  public isFetching = true;

  // Subject to manage subscriptions within this service instance
  private destroy$ = new Subject<void>();

  public init(): void {
    this._likut.refreshAllAdminTypes();
    void this.fetchBarcodeData();
  }

  /**
   * Fetches barcode data based on store settings.
   * Manages the isFetching state.
   */
  private async fetchBarcodeData(): Promise<void> {
    // Ensure we are fetching
    this.isFetching = true;
    try {
      if (this._ss.CustomerInformation.LikutScanner !== '0') {
        // Pass the service's destroy$ subject to handle unsubscription
        await this._likutScan.handleGetBarcodeDefinitions(this.destroy$);
        await this._likutScan.handleGetBarcodeToProducts(this.destroy$);
      }
    } catch (error) {
      console.error('Error fetching barcode data:', error);
      // Optionally set an error state here
    } finally {
      // Set fetching to false once complete (or on error)
      this.isFetching = false;
    }
  }

  /**
   * Cleans up subscriptions when the service (and component) is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
