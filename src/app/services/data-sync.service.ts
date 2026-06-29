import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Subject, firstValueFrom, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { compress, decompress } from 'lz-string';

// Services
import { StoreService } from './store.service';
import { DoctypeService } from './doctype.service';
import { ReceiptsService } from './receipts.service';
import { AlertService } from './alert.service';
import { UserService } from './user.service';
import { DocMinTeudaService } from './doc-min-teuda.service';
import { ReclamationService } from './reclamation.service';
import { MustIncludeProductsService } from './must-include-products.service';
import { B2bService } from './b2b.service';
import { TextService } from './text.service';
import { isSuccessResponse } from '../Interfaces/SQL-interfaces';

// Db Services
import { DocTypesDbService } from '../shared/services/db/doc-types.service';
import { ProductsPricesDbService } from '../shared/services/db/products-prices.service';
import { DebtsDbService } from '../shared/services/db/debts.service';
import { SpecPricesDbService } from '../shared/services/db/spec-prices.service';
import { FilterMigvanDbService } from '../shared/services/db/filter-migvan.service';
import { ProductsDbService } from '../shared/services/db/products.service';

@Injectable({
  providedIn: 'root',
})
export class DataSyncService {
  // Inject dependencies
  private _ss = inject(StoreService);
  private _doctype = inject(DoctypeService);
  private _receipts = inject(ReceiptsService);
  private _alert = inject(AlertService);
  private _user = inject(UserService);
  private _docMin = inject(DocMinTeudaService);
  private _reclamation = inject(ReclamationService);
  private _mustIncludeProducts = inject(MustIncludeProductsService);
  private _b2b = inject(B2bService);
  private _text = inject(TextService);
  private router = inject(Router);

  // Db Services
  private _docTypesDbService = inject(DocTypesDbService);
  private _productsPricesDbService = inject(ProductsPricesDbService);
  private _debtsDbService = inject(DebtsDbService);
  private _specPricesDbService = inject(SpecPricesDbService);
  private _filterMigvanDbService = inject(FilterMigvanDbService);
  private _productsDbService = inject(ProductsDbService);

  // State Observables for status reporting during sync
  public syncStatus$ = new BehaviorSubject<string>('');
  public isSyncing$ = new BehaviorSubject<boolean>(false);
  public docTypes$ = new Subject<any[]>();

  /**
   * Orchestrates the complete data synchronization process.
   * Extracted from ClientsComponent.updateAllLocalStorage.
   *
   * @param manualUpdate Whether this is a manual update or automatic check
   * @param date Current reference date
   * @param allSpecials$ Subject to emit new specials to
   */
  async syncAllData(
    manualUpdate: string,
    date: Date,
    allSpecials$: BehaviorSubject<any[]>
  ): Promise<void> {
    this.isSyncing$.next(true);
    try {
      this.syncStatus$.next('מנקה זיכרון...');
      await this.clearInitialStorage(manualUpdate);

      this.syncStatus$.next('מעדכן מוצרים...');
      const getAllMGroups = await this.syncProducts(date);

      this.syncStatus$.next('מעדכן סוגי תעודות...');
      await this.syncDocTypes();

      this.syncStatus$.next('מעדכן תת-מחלקות וקבוצות...');
      await this.syncMGroups(getAllMGroups);

      this.syncStatus$.next('מעדכן הערות...');
      await this.syncHearot();

      this.syncStatus$.next('מעדכן מחירים...');
      await this.syncPrices();

      this.syncStatus$.next('מעדכן שריונים...');
      await this.syncShirion();

      // Remaining sync steps will be added here sequentially...
      // - Client debts
      // - Special client prices
      // - Mehironim (Price lists)
      // - Migvan (Assortment filters)
      // - Maslul (Routes)
      // - Customer & user session information / Relogin
      // - Group discounts
      // - Document special products
      // - Alerts
      // - Original stock, Concentrated products, Min Teuda parameters
      // - Packs quantities and Reclamation reasons
      // - Pending open receipts delivery
      // - Required products and bank lists
    } finally {
      this.isSyncing$.next(false);
      this.syncStatus$.next('');
    }
  }

  // --- Sub-methods for granular sync (to be populated during implementation) ---

  private async clearInitialStorage(manualUpdate: string): Promise<void> {
    localStorage.removeItem('ManualUpdate');
    localStorage.removeItem('Updating');
    localStorage.removeItem('SelectHearot');
    localStorage.removeItem('SpecPriceSs');
    localStorage.removeItem('AllProductsPricess');

    if (manualUpdate === 'false') {
      localStorage.removeItem('DailyOrder');
      localStorage.removeItem('FinishBikor');
      localStorage.removeItem('LocalSaveTrucksSent');
    }
  }
  private async syncProducts(date: Date): Promise<boolean> {
    try {
      const res = await firstValueFrom(this._ss.GetAllProducts(false));

      if (!isSuccessResponse(res) || !res.recordset?.[0]) {
        throw new Error('Invalid response format');
      }

      const recordset = res.recordset;
      const keys = Object.keys(recordset[0]);
      const getAllMGroups = keys.includes('MGroup');

      await this._productsDbService.saveProductsToDB(recordset);

      const now = date.toISOString();
      localStorage.setItem('lastupdate', JSON.stringify(now));
      localStorage.setItem('refresh', JSON.stringify(now));

      return getAllMGroups;
    } catch (error) {
      alert('תקלה בשרת, לא עודכנו מוצרים חדשים');

      if (this._ss.isMovingToDohot) {
        const suffix = this._b2b.isB2BAgent$.value ? '-b2b' : '';
        this.router.navigate([`dohot${suffix}`], { replaceUrl: true });
      } else {
        window.location.reload();
      }
      throw error;
    }
  }
  private async syncDocTypes(): Promise<void> {
    localStorage.setItem('alerted', '{}');

    try {
      const res = await firstValueFrom(
        this._ss.GetDocTypePerClientAll().pipe(
          catchError((err) => {
            // Log or handle error locally if needed
            return throwError(() => new Error('Failed to get doc types'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        const allDocTypesSave = res.recordset;

        // Mutate or map the array cleanly
        allDocTypesSave.forEach((item: any) => (item.Show = 1));

        this._ss.allDoctypeNames = allDocTypesSave;
        this.docTypes$.next(allDocTypesSave);

        // Await the IndexedDB/DB save operation
        await this._docTypesDbService.saveDocTypesToDB(allDocTypesSave);
      }
    } catch (error) {
      // Handle the thrown error or failed promise resolution here
      console.error(error);
    }

    try {
      const res = await firstValueFrom(this._ss.GetAllDoctypesDefinitions());

      if (!isSuccessResponse(res) || !res.recordset) {
        return;
      }

      this._doctype.doctypesDefinitions = res.recordset;
      localStorage.setItem('DocTypesDefinitions', compress(JSON.stringify(res.recordset)));
    } catch (error) {
      console.error('Failed to load doctype definitions', error);
    }
  }
  private async syncMGroups(getAllMGroups: boolean) {
    if (!getAllMGroups) return;

    try {
      const res = await firstValueFrom(
        this._ss.getAllMGroups().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get MGroups'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        localStorage.setItem('MGroups', compress(JSON.stringify(res.recordset)));
      }
    } catch (error) {
      console.error('Error syncing MGroups:', error);
    }
  }
  private async syncHearot() {
    try {
      const res = await firstValueFrom(
        this._ss.GetHearotForTeuda().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get Hearot'));
          })
        )
      );

      if (!isSuccessResponse(res)) {
        return;
      }

      if (!res.recordset?.length) {
        this._ss.HearotHeadForTeuda = null;
        return;
      }

      this._ss.HearotHeadForTeuda = res.recordset;
      localStorage.setItem('HearotHeadForTeuda', compress(JSON.stringify(res.recordset)));
    } catch (error) {
      console.error('Error syncing Hearot:', error);
    }
  }
  private async syncPrices() {
    try {
      const res = await firstValueFrom(
        this._ss.GetAllProductsandpricesnew().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get product prices'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        const allProductsPrices = res.recordset;
        this._ss.V_AllProducts2CompWithoutNumOfTimesSpecialPrices = allProductsPrices;
        await this._productsPricesDbService.saveProductsPricesToDB(allProductsPrices);
      }
    } catch (error) {
      console.error('Error syncing product prices:', error);
    }
  }
  private async syncShirion() {
    try {
      const res = await firstValueFrom(
        this._ss.GetAllPricesShirionAll().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get Shirion products'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        localStorage.setItem('ShirionProducts', compress(JSON.stringify(res.recordset)));
      }
    } catch (error) {
      console.error('Error syncing Shirion products:', error);
    }
  }
  private async syncDebts(): Promise<void> {}
  private async syncSpecPrices(): Promise<void> {}
  private async syncMehironim(): Promise<void> {}
  private async syncMigvan(): Promise<void> {}
  private async syncMaslol(): Promise<void> {}
  private async syncCustomerAndSession(): Promise<void> {}
  private async syncGroupDiscounts(): Promise<void> {}
  private async syncSpecials(allSpecials$: BehaviorSubject<any[]>): Promise<void> {}
  private async syncDocSpecialProducts(): Promise<void> {}
  private async syncAlerts(): Promise<void> {}
  private async syncStocksAndMinTeuda(): Promise<void> {}
  private async syncPendingReceipts(): Promise<void> {}
  private async syncMustIncludeAndBanks(): Promise<void> {}
}
