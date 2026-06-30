import { inject, Injectable } from '@angular/core';
import { GetAllPricesAll } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError, map, Observable, of } from 'rxjs';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { StoreService } from '../../../services/store.service';
import { OnlineStatusService } from '../../../services/online-status.service';
import { Logger } from '../../utils/logger';

import { IDataPreparer } from './base-offline.repository';

@Injectable({
  providedIn: 'root',
})
export class SpecPricesDbService
  extends BaseOfflineRepository<GetAllPricesAll>
  implements IDataPreparer<GetAllPricesAll, GetAllPricesAll>
{
  protected override readonly storeName = DbStores.SpecPrices;
  protected override readonly loggerTag = 'SpecPrices-DB';

  private storeService = inject(StoreService);
  private onlineStatusService = inject(OnlineStatusService);

  constructor() {
    super();
    this.preparer = this;
  }

  public async saveSpecPricesToDB(specPrices: GetAllPricesAll[]) {
    try {
      await this.saveAll(specPrices);
    } catch (error) {
      Logger.error('[SpecPrices-DB] Fatal error during spec prices save:', error);
    }
  }

  public prepare(specPrices: GetAllPricesAll[]): GetAllPricesAll[] {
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

  public async hasSpecPrices(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(this.storeName));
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
      .getAllByIndex<GetAllPricesAll>(this.storeName, 'ClientId', IDBKeyRange.only(clientId))
      .pipe(map((prices) => prices.filter((p) => Number(p.company) === Number(company))));
  }
}
