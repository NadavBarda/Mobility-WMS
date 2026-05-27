import { inject, Injectable } from '@angular/core';
import { GetAllPricesAll } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError, map, Observable, of } from 'rxjs';
import { DexieDbService } from './dexie-db.service';
import { DbStores } from '../../../DB/db-stores.enum';
import { StoreService } from '../../../services/store.service';
import { OnlineStatusService } from '../../../services/online-status.service';
import { Logger } from '../../utils/logger';

@Injectable({
  providedIn: 'root',
})
export class SpecPricesDbService {
  private dbService = inject(DexieDbService);
  private storeService = inject(StoreService);
  private onlineStatusService = inject(OnlineStatusService);

  public async saveSpecPricesToDB(specPrices: GetAllPricesAll[]) {
    try {
      const uniquePrices = this.prepareSpecPrices(specPrices);
      await this.clearSpecPricesStore();
      await this.saveSpecPricesInBatches(uniquePrices);
    } catch (error) {
      Logger.error('[SpecPrices-DB] Fatal error during spec prices save:', error);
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
        catchError((err) => {
          Logger.error('[SpecPrices-DB] Failed to clear SpecPrices store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  private async saveSpecPricesInBatches(dataToSave: GetAllPricesAll[]): Promise<void> {
    if (dataToSave.length === 0) return;

    await firstValueFrom(
      this.dbService.bulkAdd(DbStores.SpecPrices, dataToSave).pipe(
        catchError((err) => {
          Logger.error('[SpecPrices-DB] Error in bulk save:', err);
          return throwError(() => err);
        })
      )
    );
  }

  public async getAllSpecPrices(): Promise<GetAllPricesAll[]> {
    let res: GetAllPricesAll[] = [];
    try {
      res = await firstValueFrom(this.dbService.getAll<GetAllPricesAll>(DbStores.SpecPrices));
    } catch (error) {
      Logger.error('[SpecPrices-DB] Error fetching spec prices from DB:', error);
    }
    return res;
  }

  public async hasSpecPrices(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(DbStores.SpecPrices));
      return count > 0;
    } catch (error) {
      Logger.error('[SpecPrices-DB] Error counting spec prices:', error);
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
        Logger.error('[SpecPrices-DB] Online request failed, falling back to DB:', err);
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
