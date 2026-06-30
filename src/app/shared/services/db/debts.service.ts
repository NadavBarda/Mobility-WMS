import { inject, Injectable } from '@angular/core';
import { AllDebts } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, timeout, throwError, Observable, map } from 'rxjs';
import { BaseOfflineRepository, IDataPreparer } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { Logger } from '../../utils/logger';
import { DebtsPreparer } from './preparers/debts.preparer';

@Injectable({
  providedIn: 'root',
})
export class DebtsDbService extends BaseOfflineRepository<any, AllDebts> {
  protected override readonly storeName = DbStores.Debts;
  protected override readonly loggerTag = 'Debts-DB';

  constructor() {
    super();
    this.preparer = new DebtsPreparer();
  }

  public getAllDebts(): Observable<AllDebts[]> {
    return this.dbService.getAll<any>(this.storeName).pipe(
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
      .getAllByIndex<any>(this.storeName, 'DebtCustCode', IDBKeyRange.only(clientId))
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
