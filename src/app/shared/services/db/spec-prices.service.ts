import { inject, Injectable } from '@angular/core';
import { GetAllPricesAll } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError, map, Observable, of } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DbStores } from '../../../DB/db-stores.enum';
import { StoreService } from '../../../services/store.service';
import { OnlineStatusService } from '../../../services/online-status.service';

import { calculateOptimalChunkSize } from '../../utils/db-chunking';

@Injectable({
  providedIn: 'root',
})
export class SpecPricesDbService {
  private dbService = inject(NgxIndexedDBService);
  private storeService = inject(StoreService);
  private onlineStatusService = inject(OnlineStatusService);

  public async saveSpecPricesToDB(specPrices: GetAllPricesAll[]) {
    try {
      const startTotal = performance.now();

      const startPrep = performance.now();
      const uniquePrices = this.prepareSpecPrices(specPrices);
      console.log(
        `[SpecPrices-DB] Preparation took: ${performance.now() - startPrep}ms for ${
          uniquePrices.length
        } items`
      );

      const startClear = performance.now();
      await this.clearSpecPricesStore();
      console.log(`[SpecPrices-DB] Clearing store took: ${performance.now() - startClear}ms`);

      const startSave = performance.now();
      await this.saveSpecPricesInBatches(uniquePrices);
      console.log(`[SpecPrices-DB] Batch saving took: ${performance.now() - startSave}ms`);

      console.log(`[SpecPrices-DB] Total save process took: ${performance.now() - startTotal}ms`);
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
    const totalCount = dataToSave.length;
    if (totalCount === 0) return;

    const MB = 1024 * 1024;

    const TARGET_CHUNK_SIZE_BYTES = 0.5 * MB;
    const chunkSize = calculateOptimalChunkSize(dataToSave, TARGET_CHUNK_SIZE_BYTES, 30);

    console.log(
      `[SpecPrices-DB] Sampling complete. Optimal chunk size: ${chunkSize} items per ~${TARGET_CHUNK_SIZE_BYTES}`
    );

    for (let i = 0; i < totalCount; i += chunkSize) {
      const chunkIndex = Math.floor(i / chunkSize) + 1;
      const chunk = dataToSave.slice(i, i + chunkSize);

      await firstValueFrom(
        this.dbService.bulkAdd(DbStores.SpecPrices, chunk).pipe(
          timeout(60000),
          catchError((err) => {
            console.error(`[SpecPrices-DB] Error in chunk ${chunkIndex}:`, err);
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

  public getSpecPricesObservable(clientId: string, company: number): Observable<GetAllPricesAll[]> {
    if (!clientId || !company) return of([]);

    const isOnline = this.onlineStatusService.networkStatus$.value;

    return isOnline
      ? this.fetchFromNetwork(clientId, company)
      : this.fetchFromDb(clientId, company);
  }

  private fetchFromNetwork(clientId: string, company: number): Observable<GetAllPricesAll[]> {
    return this.storeService.GetAllPrices({ client: clientId, company }).pipe(
      map((res: any) => {
        const data = res.recordset || [];
        return data;
      }),
      catchError((err) => {
        console.error('[SpecPrices-DB] Online request failed, falling back to DB:', err);
        return this.fetchFromDb(clientId, company);
      })
    );
  }

  private fetchFromDb(clientId: string, company: number): Observable<GetAllPricesAll[]> {
    return this.dbService
      .getAllByIndex<GetAllPricesAll>(DbStores.SpecPrices, 'ClientId', IDBKeyRange.only(clientId))
      .pipe(map((prices) => prices.filter((p) => Number(p.company) === Number(company))));
  }
}
