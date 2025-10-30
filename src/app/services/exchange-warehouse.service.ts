import { Injectable, inject, OnDestroy } from '@angular/core';
// Fix: Reverting to original '@services' path aliases
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { LikutScanService } from '@services/likut-scan.service';
import { Subject } from 'rxjs';

/**
 * This service is provided at the component level (in WarehouseComponent)
 * to manage the state and data-fetching logic specific to that component instance.
 * It will be created when the component is created and destroyed when the component is destroyed.
 */
@Injectable()
export class ExchangeWarehouseService implements OnDestroy {
  // Injected services for logic
  private _likut: LikutService;
  private _likutScan: LikutScanService;
  private _ss: StoreService;

  // State is managed as a simple boolean for Angular 15
  public isFetching = true;

  // Subject to manage subscriptions within this service instance
  private destroy$ = new Subject<void>();

  constructor() {
    // Inject services in the constructor for Angular 15 compatibility
    this._likut = inject(LikutService);
    this._likutScan = inject(LikutScanService);
    this._ss = inject(StoreService);

    console.log('ExchangeWarehouseService instance created.');
  }

  /**
   * Main initialization logic called by the component.
   */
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
    console.log('ExchangeWarehouseService instance destroyed.');
  }
}
