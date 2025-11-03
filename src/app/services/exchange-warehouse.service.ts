import { Injectable, inject, OnDestroy } from '@angular/core';
// Fix: Reverting to original '@services' path aliases
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { LikutScanService } from '@services/likut-scan.service';
import { Subject } from 'rxjs';
import { BarcodeService } from '@services/barcode.service';

/**
 * This service is provided at the component level (in WarehouseComponent)
 * to manage the state and data-fetching logic specific to that component instance.
 * It will be created when the component is created and destroyed when the component is destroyed.
 */
@Injectable()
export class ExchangeWarehouseService implements OnDestroy {
  _likut = inject(LikutService);
  _likutScan = inject(LikutScanService);
  _ss = inject(StoreService);
  private _barcode = inject(BarcodeService);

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
