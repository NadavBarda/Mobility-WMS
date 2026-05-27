import { inject, Injectable } from '@angular/core';
import { AllProductsPricess } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError } from 'rxjs';
import { DexieDbService } from './dexie-db.service';
import { DbStores } from '../../../DB/db-stores.enum';
import { Logger } from '../../utils/logger';

@Injectable({
  providedIn: 'root',
})
export class ProductsPricesDbService {
  private dbService = inject(DexieDbService);

  public async saveProductsPricesToDB(prices: AllProductsPricess[]) {
    try {
      const uniquePrices = this.prepareProductsPrices(prices);
      await this.clearProductsPricesStore();
      await this.saveProductsPricesInBatches(uniquePrices);
    } catch (error) {
      Logger.error('[ProductsPrices-DB] Fatal error during products prices save:', error);
    }
  }

  private prepareProductsPrices(prices: AllProductsPricess[]) {
    const preparedPrices: AllProductsPricess[] = [];
    const noCompanySymbol = '000';

    for (const p of prices) {
      if (!p.it || !p.ClientId) continue;
      const compId = p.cm || noCompanySymbol;
      // Unique key for products prices includes ClientId, ProductId (it), and Company (cm)
      const uniqueId = `${compId}_${p.ClientId}_${p.it}`;

      (p as any).UniqueId = uniqueId;
      preparedPrices.push(p);
    }

    return preparedPrices;
  }

  private async clearProductsPricesStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.ProductsPrices).pipe(
        catchError((err) => {
          Logger.error('[ProductsPrices-DB] Failed to clear ProductsPrices store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  private async saveProductsPricesInBatches(dataToSave: AllProductsPricess[]): Promise<void> {
    if (dataToSave.length === 0) return;

    await firstValueFrom(
      this.dbService.bulkAdd(DbStores.ProductsPrices, dataToSave).pipe(
        catchError((err) => {
          Logger.error('[ProductsPrices-DB] Error in bulk save:', err);
          return throwError(() => err);
        })
      )
    );
  }

  public async getAllProductsPrices(): Promise<AllProductsPricess[]> {
    let res: AllProductsPricess[] = [];
    try {
      res = await firstValueFrom(
        this.dbService.getAll<AllProductsPricess>(DbStores.ProductsPrices)
      );
    } catch (error) {
      Logger.error('[ProductsPrices-DB] Error fetching products prices from DB:', error);
    }
    return res;
  }

  public async hasProductsPrices(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(DbStores.ProductsPrices));
      return count > 0;
    } catch (error) {
      Logger.error('[ProductsPrices-DB] Error counting products prices:', error);
      return false;
    }
  }
}
