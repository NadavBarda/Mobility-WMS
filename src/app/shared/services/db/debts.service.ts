import { inject, Injectable } from '@angular/core';
import { AllDebts } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError, Observable, map } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DbStores } from '../../../DB/db-stores.enum';
import { Logger } from '../../utils/logger';

const NO_COMPANY_SYMBOL = '000';

@Injectable({
  providedIn: 'root',
})
export class DebtsDbService {
  private dbService = inject(NgxIndexedDBService);

  public async saveDebtsToDB(debts: AllDebts[]) {
    try {
      const preparedDebts = this.prepareDebts(debts);
      await this.clearDebtsStore();
      if (preparedDebts.length > 0) {
        await firstValueFrom(
          this.dbService.bulkAdd(DbStores.Debts, preparedDebts).pipe(
            timeout(30000),
            catchError((err) => {
              Logger.error('[Debts-DB] Bulk save failed:', err);
              return throwError(() => err);
            })
          )
        );
      }
      Logger.log(`[Debts-DB] Successfully saved ${preparedDebts.length} debts to IndexedDB.`);
    } catch (error) {
      Logger.error('[Debts-DB] Fatal error during debts save:', error);
    }
  }

  private prepareDebts(debts: AllDebts[]): AllDebts[] {
    const prepared: AllDebts[] = [];
    for (const d of debts) {
      if (!d.DebtCustCode || !d.DebtDocNum) continue;
      const compId = d.Company || NO_COMPANY_SYMBOL;
      const docType = d.DebtDocType || 0;
      // Generate a unique ID for each debt line item
      const uniqueId = `${compId}_${d.DebtCustCode}_${d.DebtDocNum}_${docType}`;
      (d as any).UniqueId = uniqueId;
      prepared.push(d);
    }
    return prepared;
  }

  private async clearDebtsStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.Debts).pipe(
        timeout(20000),
        catchError((err) => {
          Logger.error('[Debts-DB] Failed to clear Debts store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  public getAllDebts(): Observable<AllDebts[]> {
    return this.dbService.getAll<AllDebts>(DbStores.Debts);
  }

  public getDebtsByClient(clientId: string, company: number): Observable<AllDebts[]> {
    return this.dbService
      .getAllByIndex<AllDebts>(DbStores.Debts, 'DebtCustCode', IDBKeyRange.only(clientId))
      .pipe(map((debts) => debts.filter((d) => Number(d.Company) === Number(company))));
  }
}
