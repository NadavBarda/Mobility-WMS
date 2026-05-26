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
            catchError((err) => {
              Logger.error('[Debts-DB] Bulk save failed:', err);
              return throwError(() => err);
            })
          )
        );
      }
      Logger.log(
        `[Debts-DB] Successfully saved ${debts.length} individual debts grouped into ${preparedDebts.length} keys in IndexedDB.`
      );
    } catch (error) {
      Logger.error('[Debts-DB] Fatal error during debts save:', error);
    }
  }

  private prepareDebts(debts: AllDebts[]): any[] {
    const idToDebtsMap = new Map<string, any>();
    for (const d of debts) {
      if (!d.DebtCustCode || !d.DebtDocNum) continue;
      const compId = d.Company || NO_COMPANY_SYMBOL;
      const docType = d.DebtDocType || 0;
      const uniqueId = `${compId}_${d.DebtCustCode}_${d.DebtDocNum}_${docType}`;

      if (!idToDebtsMap.has(uniqueId)) {
        idToDebtsMap.set(uniqueId, {
          UniqueId: uniqueId,
          DebtCustCode: d.DebtCustCode,
          Company: d.Company,
          debts: [],
        });
      }
      idToDebtsMap.get(uniqueId).debts.push(d);
    }
    return Array.from(idToDebtsMap.values());
  }

  private async clearDebtsStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.Debts).pipe(
        catchError((err) => {
          Logger.error('[Debts-DB] Failed to clear Debts store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  public getAllDebts(): Observable<AllDebts[]> {
    return this.dbService.getAll<any>(DbStores.Debts).pipe(
      map((groupedList) => {
        const flat: AllDebts[] = [];
        for (const item of groupedList) {
          if (item && Array.isArray(item.debts)) {
            flat.push(...item.debts);
          } else if (item) {
            flat.push(item);
          }
        }
        return flat;
      })
    );
  }

  public getDebtsByClient(clientId: string, company: number): Observable<AllDebts[]> {
    return this.dbService
      .getAllByIndex<any>(DbStores.Debts, 'DebtCustCode', IDBKeyRange.only(clientId))
      .pipe(
        map((groupedList) => {
          const flat: AllDebts[] = [];
          for (const item of groupedList) {
            if (item && Number(item.Company) === Number(company)) {
              if (Array.isArray(item.debts)) {
                flat.push(...item.debts);
              } else {
                flat.push(item);
              }
            }
          }
          return flat;
        })
      );
  }
}
