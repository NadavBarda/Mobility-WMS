import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Subject, firstValueFrom, throwError, of } from 'rxjs';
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
import { DocTypesDefinitionsDbService } from '../shared/services/db/doc-types-definitions.service';
import { SelectHearotDbService } from '../shared/services/db/select-hearot.service';
import { MehironimDbService } from '../shared/services/db/mehironim.service';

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
  private _docTypesDefinitionsDbService = inject(DocTypesDefinitionsDbService);
  private _selectHearotDbService = inject(SelectHearotDbService);
  private _mehironimDbService = inject(MehironimDbService);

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
      await this.clearInitialStorage(manualUpdate);

      this.syncStatus$.next('מעדכן נתוני בסיס...');

      // We must await these first. syncProducts returns a required flag,
      // and syncCustomerAndSession updates the user/customer parameters
      // that are critical for the subsequent methods.
      const [getAllMGroups] = await Promise.all([
        this.syncProducts(date), //indepented
        this.syncCustomerAndSession(), //indepented
      ]);

      this.syncStatus$.next('מעדכן נתונים במקביל...');

      await Promise.all([
        this.syncDocTypes(), //independent
        this.syncMGroups(getAllMGroups), //indepented
        this.syncHearot(), //indepented
        this.syncPrices(), //indepented
        this.syncShirion(), //indepented
        this.syncDebts(), //indepented
        this.syncSpecPrices(), //independent
        this.syncMehironim(), //independent
        this.syncMigvan(), //independent
        this.syncMaslol(), //independent
        this.syncSelectHearot(), //independent
        this.syncGroupDiscounts(), //independent
        this.syncSpecials(allSpecials$),
        this.syncDocSpecialProducts(),
        this.syncAlerts(),
        this.syncStocksAndMinTeuda(),
        this.syncPacksAndReclamation(),
        this.syncPendingReceipts(),
        this.syncMustIncludeAndBanks(),
      ]);
    } finally {
      this.isSyncing$.next(false);
      this.syncStatus$.next('');
    }
  }

  // --- Sub-methods for granular sync (to be populated during implementation) ---

  private async clearInitialStorage(manualUpdate: string): Promise<void> {
    this.syncStatus$.next('מנקה זיכרון...');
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

  //indepented
  private async syncProducts(date: Date): Promise<boolean> {
    this.syncStatus$.next('מעדכן מוצרים...');
    try {
      const res = await firstValueFrom(this._ss.GetAllProducts(false));

      if (!isSuccessResponse(res) || !res.recordset?.[0]) {
        throw new Error('Invalid response format');
      }

      const recordset = res.recordset;
      const keys = Object.keys(recordset[0]);
      const getAllMGroups = keys.includes('MGroup');

      await this._productsDbService.saveAll(recordset);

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

  //indepented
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
        await this._docTypesDbService.saveAll(allDocTypesSave);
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
      console.log(res.recordset);

      localStorage.removeItem('DocTypesDefinitions');
      await this._docTypesDefinitionsDbService.saveAll(res.recordset);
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
  //independent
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
  //independent
  private async syncPrices() {
    try {
      const res = await firstValueFrom(
        this._ss.GetAllProductsandpricesnew().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get product prices'));
          })
        )
      );
      if (!isSuccessResponse(res) || !res.recordset) {
        return;
      }

      const allProductsPrices = res.recordset;
      this._ss.V_AllProducts2CompWithoutNumOfTimesSpecialPrices = allProductsPrices;
      await this._productsPricesDbService.saveAll(allProductsPrices);
    } catch (error) {
      console.error('Error syncing product prices:', error);
    }
  }
  //independent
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
  //independent
  private async syncDebts() {
    try {
      const res = await firstValueFrom(
        this._ss.GetAllClientsInfoDebt().pipe(
          catchError((err) => {
            console.error('[DebtsSync] Error fetching debts from API:', err);
            return throwError(() => new Error('Failed to get client debts'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        await this._debtsDbService.saveAll(res.recordset);
      }
    } catch (error) {
      console.error('[DebtsSync] Error saving debts to IndexedDB:', error);
    }
  }
  //independent
  private async syncSpecPrices() {
    try {
      const res = await firstValueFrom(
        this._ss.GetAllPricesAll().pipe(
          catchError((err) => {
            console.error('GetAllPricesAll Error: \n', err);
            return throwError(() => new Error('Failed to get client special prices'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        this._ss.V_AllProducts2CompWithNumOfTimes = res.recordset;
        await this._specPricesDbService.saveAll(res.recordset);
      }
    } catch (error) {
      console.error('Error saving special prices to DB:', error);
    }
  }
  //independent
  private async syncMehironim() {
    try {
      const res = await firstValueFrom(
        this._ss.GetPricesNew().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get price lists'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        this._ss.Mehironim = res.recordset;
        localStorage.removeItem('_ss.Mehironim');
        await this._mehironimDbService.saveAll(res.recordset as any[]);
      }
    } catch (error) {
      console.error('Error syncing Mehironim:', error);
    }
  }
  //independent
  private async syncMigvan() {
    try {
      const res = await firstValueFrom(
        this._ss.GetMigvanFilterNew().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get Migvan filters'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        await this._filterMigvanDbService.saveAll(res.recordset);
        this._ss.FilterMigvan = res.recordset;
      }
    } catch (error) {
      console.error('Error syncing Migvan:', error);
    }
  }

  //independent
  private async syncMaslol() {
    try {
      const res = await firstValueFrom(
        this._ss.GetMaslol().pipe(
          catchError(() => {
            return throwError(() => new Error('Failed to get routes'));
          })
        )
      );

      if (isSuccessResponse(res) && res.recordset) {
        localStorage.setItem('Maslul', compress(JSON.stringify(res.recordset)));
      }
    } catch (error) {
      console.error('Error syncing Maslul:', error);
    }
  }

  private async syncCustomerAndSession() {
    await this.syncCustomerInfo();
    await this.refreshAgentSession();
  }

  private async syncCustomerInfo() {
    if (!this._ss.CustomerInformation?.CustNum) return;

    try {
      const res = (await firstValueFrom(
        this._ss
          .GetCustInfo({ CustomerNumber: this._ss.CustomerInformation.CustNum, bypassMFA: true })
          .pipe(catchError(() => throwError(() => new Error('Failed to get customer info'))))
      )) as any;

      if (isSuccessResponse(res) && 'recordset' in res && res.recordset?.[0]) {
        this._ss.CustomerInformation = res.recordset[0];
        localStorage.setItem(
          'CustomerInformation',
          compress(JSON.stringify(this._ss.CustomerInformation))
        );
        this._receipts.refreshReceiptsParameters();
        this._text.refreshCustomerParameters();
      }
    } catch (error) {
      console.error('Error syncing customer info:', error);
    }
  }

  private async refreshAgentSession() {
    const agentId = localStorage.getItem('AgentId');
    const password = localStorage.getItem('Password');

    if (!agentId || !password) return;

    try {
      const loginRes = await firstValueFrom(
        this._ss
          .loginService(agentId, password)
          .pipe(catchError(() => throwError(() => new Error('Failed to login service'))))
      );

      if (isSuccessResponse(loginRes) && loginRes.recordset?.[0]) {
        const verifiedUser = loginRes.recordset[0];

        this._ss.UserNameConnected = verifiedUser.UserName;
        this._ss.AgentIdConnected = verifiedUser.AgentID;

        localStorage.setItem('HasMultipleCompanys', verifiedUser.AgentExtra2);
        localStorage.setItem('UserName', verifiedUser.UserName);
        localStorage.setItem('SeeTotalPrice', verifiedUser.AgentExtra1);
        localStorage.setItem('OrderStatus', verifiedUser.AgentPhoneMobile);
        localStorage.setItem('Admin', verifiedUser.Admin);
        localStorage.setItem('HasMainGroup', String(verifiedUser.HasMainGroup));
        localStorage.setItem('IsHistFirst', String(verifiedUser.IsHistFirst));
        localStorage.setItem('hazaon', String(verifiedUser.hazaon));
        localStorage.setItem('ordon', String(verifiedUser.ordon));
        localStorage.setItem('reton', String(verifiedUser.reton));
        localStorage.setItem('ShowProfit', String(verifiedUser.ShowProfit));
        localStorage.setItem('AddProduct', String(verifiedUser.AddProduct));
        localStorage.setItem('CustNum', String(verifiedUser.CustNum));
        localStorage.setItem('IgnorMinPrice', String(verifiedUser.IgnorMinPrice));

        if (verifiedUser.Email) {
          localStorage.setItem('AgentEmail', verifiedUser.Email);
          this._user.updateEmail(verifiedUser.Email);
        }
      }
    } catch (error) {
      console.error('Error refreshing agent session:', error);
    }
  }

  //independent
  private async syncSelectHearot() {
    try {
      const res = await firstValueFrom(
        this._ss
          .SelectHearot(this._ss.CompanyNum)
          .pipe(catchError(() => throwError(() => new Error('Failed to get select Hearot'))))
      );

      if (isSuccessResponse(res) && res.recordset) {
        this._ss.selectHearotForTeuda = res.recordset;

        localStorage.removeItem('SelectHearot');
        await this._selectHearotDbService.saveAll(res.recordset);
      }
    } catch (error) {
      console.error('Error syncing SelectHearot:', error);
    }
  }

  //independent
  private async syncGroupDiscounts() {
    try {
      const res = await firstValueFrom(
        this._ss
          .GetGroupDiscounts()
          .pipe(catchError(() => throwError(() => new Error('Failed to get group discounts'))))
      );

      if (isSuccessResponse(res) && res.recordset) {
        localStorage.setItem('allGroupDiscounts', compress(JSON.stringify(res.recordset)));
      }
    } catch (error) {
      console.error('Error syncing GroupDiscounts:', error);
    }
  }
  private async syncSpecials(allSpecials$: BehaviorSubject<any[]>) {
    try {
      const specialsRes = await firstValueFrom(
        this._ss
          .getAllSpecials()
          .pipe(catchError(() => throwError(() => new Error('Failed to get specials'))))
      );

      if (isSuccessResponse(specialsRes) && specialsRes.recordset) {
        this._ss.allSpecials = specialsRes.recordset;
        allSpecials$.next(this._ss.allSpecials);
        localStorage.setItem('allSpecials', compress(JSON.stringify(this._ss.allSpecials)));
      }

      const fatherRes = await firstValueFrom(
        this._ss
          .getAllFatherSpecials()
          .pipe(catchError(() => throwError(() => new Error('Failed to get father specials'))))
      );

      if (isSuccessResponse(fatherRes) && fatherRes.recordset) {
        this._ss.allFatherSpecials = fatherRes.recordset;
        localStorage.setItem(
          'allFatherSpecials',
          compress(JSON.stringify(this._ss.allFatherSpecials))
        );
      }

      const sonRes = await firstValueFrom(
        this._ss
          .getAllSonSpecials()
          .pipe(catchError(() => throwError(() => new Error('Failed to get son specials'))))
      );

      if (isSuccessResponse(sonRes) && sonRes.recordset) {
        this._ss.allSonSpecials = sonRes.recordset;
        localStorage.setItem('allSonSpecials', compress(JSON.stringify(this._ss.allSonSpecials)));
      }
    } catch (error) {
      console.error('Error syncing specials:', error);
    }
  }
  private async syncDocSpecialProducts() {
    try {
      const res = await firstValueFrom(
        this._ss
          .getDocSpecialProducts()
          .pipe(catchError(() => throwError(() => new Error('Failed to get doc special products'))))
      );

      if (isSuccessResponse(res) && res.recordset) {
        localStorage.setItem('DocSpecialProducts', compress(JSON.stringify(res.recordset)));
      }
    } catch (error) {
      console.error('Error syncing DocSpecialProducts:', error);
    }
  }

  private async syncAlerts() {
    try {
      const res = await firstValueFrom(
        this._ss
          .getAlerts()
          .pipe(catchError(() => throwError(() => new Error('Failed to get alerts'))))
      );

      if (isSuccessResponse(res) && res.recordset) {
        this._alert.Alerts = res.recordset.map((alert: any) => ({
          ...alert,
          JSON: typeof alert.JSON === 'string' ? JSON.parse(alert.JSON) : alert.JSON,
        }));
        localStorage.setItem('Alerts', compress(JSON.stringify(this._alert.Alerts)));
      }
    } catch (error) {
      console.error('Error syncing alerts:', error);
    }
  }
  private async syncStocksAndMinTeuda() {
    try {
      if (this._ss.CustomerInformation?.GetOriginalStock === '1') {
        this.syncStatus$.next('מעדכן מלאי...');
        const stockRes = await firstValueFrom(
          this._ss
            .getStockFromStockTable()
            .pipe(catchError(() => throwError(() => new Error('Failed to get original stock'))))
        );

        if (isSuccessResponse(stockRes) && stockRes.recordset) {
          localStorage.setItem('StockOriginal', compress(JSON.stringify(stockRes.recordset)));
        }
      }

      if (this._ss.CustomerInformation?.ConcentratedProducts === '1') {
        this.syncStatus$.next('מעדכן מוצרים מרכזים...');
        const concentrateRes = await firstValueFrom(
          this._ss
            .getConcentrateProducts()
            .pipe(
              catchError(() => throwError(() => new Error('Failed to get concentrated products')))
            )
        );

        if (isSuccessResponse(concentrateRes) && concentrateRes.recordset) {
          localStorage.setItem('Concentrate', compress(JSON.stringify(concentrateRes.recordset)));
        }
      }

      if (this._ss.CustomerInformation?.HasDocMinTeuda === '1') {
        this.syncStatus$.next('מעדכן מינימום תעודה...');
        const minTeudaRes = await firstValueFrom(
          this._ss
            .getAllDocMinTeuda()
            .pipe(catchError(() => throwError(() => new Error('Failed to get min doc teuda'))))
        );

        if (isSuccessResponse(minTeudaRes) && minTeudaRes.recordset) {
          this._docMin.storeMinDocTeuda(minTeudaRes.recordset);
        }
      }
    } catch (error) {
      console.error('Error syncing Stocks and MinTeuda:', error);
    }
  }
  private async syncPacksAndReclamation() {
    try {
      if (this._ss.CustomerInformation?.ProductWeightType === '1') {
        this.syncStatus$.next('מעדכן כמויות לאריזה/קופסה...');
        const packsRes = await firstValueFrom(
          this._ss
            .getItemPacks()
            .pipe(catchError(() => throwError(() => new Error('Failed to get item packs'))))
        );

        if (isSuccessResponse(packsRes) && packsRes.recordset) {
          localStorage.setItem('ItemPacks', compress(JSON.stringify(packsRes.recordset)));
        }
      }

      if (this._ss.CustomerInformation?.HasRallyanceReclamation === '1') {
        this.syncStatus$.next('מעדכן סיבות רקלמציה...');
        const reclamationRes = await firstValueFrom(
          this._reclamation
            .getAllReclamationReasons()
            .pipe(
              catchError(() => throwError(() => new Error('Failed to get reclamation reasons')))
            )
        );

        if (isSuccessResponse(reclamationRes) && reclamationRes.recordset) {
          localStorage.setItem(
            this._reclamation.reasonsStorageName,
            compress(JSON.stringify(reclamationRes.recordset))
          );
        }
      }
    } catch (error) {
      console.error('Error syncing Packs and Reclamation:', error);
    }
  }

  private async syncPendingReceipts() {
    if (!this._receipts.sendAllOpenReceiptsOnMorningDBUpdate) return;

    this.syncStatus$.next('שולח קבלות פתוחות...');

    const ls = localStorage['receiptsToSend'];
    if (!ls) return;

    try {
      this._receipts.receiptsWaitingToBeSent = JSON.parse(decompress(ls));
    } catch (e) {
      console.error('Error parsing receiptsToSend:', e);
      return;
    }

    for (const rcpt of this._receipts.receiptsWaitingToBeSent) {
      const rcptWithoutName = { ...rcpt };
      delete rcptWithoutName.Client_Name;

      try {
        await firstValueFrom(
          this._receipts.postNewReceipt(rcptWithoutName).pipe(
            catchError((http) => {
              if (http.error?.msg === 'duplicate docnum detected') {
                return of(null);
              }
              return throwError(() => http);
            })
          )
        );

        rcpt.failed = false;

        this._receipts.receiptsWaitingToBeSent = this._receipts.receiptsWaitingToBeSent.filter(
          (rcp) => rcp.DocNum !== rcpt.DocNum
        );

        if (this._receipts.receiptsWaitingToBeSent.length) {
          const compressed = compress(JSON.stringify(this._receipts.receiptsWaitingToBeSent));
          localStorage['receiptsToSend'] = compressed;
        } else {
          localStorage.removeItem('receiptsToSend');
          this._receipts.chequesArray = [];
        }
      } catch (err) {
        rcpt.failed = true;
      }
    }
  }
  private async syncMustIncludeAndBanks() {
    try {
      if (this._ss.CustomerInformation?.MustIncludeProducts === '1') {
        this.syncStatus$.next('מעדכן מוצרי חובה...');
        const res = await firstValueFrom(
          this._mustIncludeProducts.getMustIncludeProducts().pipe(catchError(() => of(null)))
        );

        if (
          res &&
          res !== 'ConnectionError' &&
          res !== 'RequestError' &&
          'recordset' in res &&
          res.recordset.length
        ) {
          this._mustIncludeProducts.replaceStoredMustIncludeProducts(res.recordset);
        }
      }

      if (this._ss.CustomerInformation?.HasProductMinimumQuantity === '1') {
        this.syncStatus$.next('מעדכן כמות מינימום...');
        const res = await firstValueFrom(
          this._ss.getProductsMinimumQuantity().pipe(catchError(() => of(null)))
        );

        if (
          res &&
          res !== 'ConnectionError' &&
          res !== 'RequestError' &&
          'recordset' in res &&
          res.recordset.length
        ) {
          localStorage.setItem('ProductsMinimumQuantity', compress(JSON.stringify(res.recordset)));
        }
      }

      if (this._receipts.useBanksList) {
        this.syncStatus$.next('מוריד רשימת בנקים...');
        const res = await firstValueFrom(
          this._receipts
            .getBanksList()
            .pipe(catchError(() => throwError(() => new Error('Failed to get bank list'))))
        );

        if (isSuccessResponse(res) && res.recordset) {
          localStorage.setItem('Banks', compress(JSON.stringify(res.recordset)));
        }
      }
    } catch (error) {
      console.error('Error syncing MustInclude and Banks:', error);
    }
  }
}
