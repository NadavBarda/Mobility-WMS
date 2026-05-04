import { inject, Injectable } from '@angular/core';
import { GetAllPricesAll } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DbStores } from '../../../DB/db-stores.enum';

@Injectable({
  providedIn: 'root',
})
export class SpecPricesDbService {
  dbService = inject(NgxIndexedDBService);

  public async saveSpecPricesToDB(specPrices: GetAllPricesAll[]) {
    try {
      const uniquePrices = this.prepareSpecPrices(specPrices);

      await this.clearSpecPricesStore();
      await this.saveSpecPricesInBatches(uniquePrices);
    } catch (error) {
      console.error('[SpecPrices-DB] Fatal error during spec prices save:', error);
    }
  }

  private prepareSpecPrices(specPrices: GetAllPricesAll[]) {
    const preparedPrices: GetAllPricesAll[] = [];
    const noCompanySymbol = '000';

    for (const p of specPrices) {
      if (!p.ProductId || !p.ClientId) continue;
      const compId = p.company || noCompanySymbol;
      // Unique key for special prices usually includes ClientId and ProductId
      const uniqueId = `${compId}_${p.ClientId}_${p.ProductId}`;

      (p as any).UniqueId = uniqueId;
      preparedPrices.push(p);
    }

    return preparedPrices;
  }

  private async clearSpecPricesStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.SpecPrices).pipe(
        timeout(20000),
        catchError((err) => {
          console.error('[SpecPrices-DB] Failed to clear SpecPrices store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  private async saveSpecPricesInBatches(dataToSave: GetAllPricesAll[]): Promise<void> {
    const chunkSize = 500;
    const totalCount = dataToSave.length;

    for (let i = 0; i < totalCount; i += chunkSize) {
      const currentChunkIndex = Math.floor(i / chunkSize) + 1;
      const chunk = dataToSave.slice(i, i + chunkSize);

      await firstValueFrom(
        this.dbService.bulkAdd(DbStores.SpecPrices, chunk).pipe(
          timeout(40000),
          catchError((err) => {
            console.error(`[SpecPrices-DB] Error in chunk ${currentChunkIndex}:`, err);
            return throwError(() => err);
          })
        )
      );
    }
  }

  public async getAllSpecPrices(): Promise<GetAllPricesAll[]> {
    let res: GetAllPricesAll[] = [];
    try {
      res = await firstValueFrom(this.dbService.getAll<GetAllPricesAll>(DbStores.SpecPrices));
    } catch (error) {
      console.error('[SpecPrices-DB] Error fetching spec prices from DB:', error);
    }
    return res;
  }

  public async hasSpecPrices(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(DbStores.SpecPrices));
      return count > 0;
    } catch (error) {
      console.error('[SpecPrices-DB] Error counting spec prices:', error);
      return false;
    }
  }
}
