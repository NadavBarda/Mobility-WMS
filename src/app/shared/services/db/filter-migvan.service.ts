import { inject, Injectable } from '@angular/core';
import { catchError, firstValueFrom, throwError } from 'rxjs';
import { DexieDbService } from './dexie-db.service';
import { DbStores } from '../../../DB/db-stores.enum';
import { Logger } from '../../utils/logger';

@Injectable({
  providedIn: 'root',
})
export class FilterMigvanDbService {
  private dbService = inject(DexieDbService);

  public async saveFilterMigvanToDB(items: any[]) {
    try {
      const preparedItems = this.prepareFilterMigvanItems(items);
      await this.clearFilterMigvanStore();
      await this.saveFilterMigvanInBatches(preparedItems);
    } catch (error) {
      Logger.error('[FilterMigvan-DB] Fatal error during FilterMigvan save:', error);
    }
  }

  private prepareFilterMigvanItems(items: any[]) {
    const preparedItems: any[] = [];
    const noCompanySymbol = '000';

    for (const item of items) {
      if (!item.it || item.mig === undefined) continue;
      const compId = item.cm || noCompanySymbol;
      // Unique key includes mig, cm, and product code (it)
      const uniqueId = `${compId}_${item.mig}_${item.it}`;

      item.UniqueId = uniqueId;
      preparedItems.push(item);
    }

    return preparedItems;
  }

  private async clearFilterMigvanStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.FilterMigvan).pipe(
        catchError((err) => {
          Logger.error('[FilterMigvan-DB] Failed to clear FilterMigvan store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  private async saveFilterMigvanInBatches(dataToSave: any[]): Promise<void> {
    if (dataToSave.length === 0) return;

    await firstValueFrom(
      this.dbService.bulkAdd(DbStores.FilterMigvan, dataToSave).pipe(
        catchError((err) => {
          Logger.error('[FilterMigvan-DB] Error in bulk save:', err);
          return throwError(() => err);
        })
      )
    );
  }

  public async getAllFilterMigvan(): Promise<any[]> {
    let res: any[] = [];
    try {
      res = await firstValueFrom(this.dbService.getAll<any>(DbStores.FilterMigvan));
    } catch (error) {
      Logger.error('[FilterMigvan-DB] Error fetching FilterMigvan from DB:', error);
    }
    return res;
  }

  public async hasFilterMigvan(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(DbStores.FilterMigvan));
      return count > 0;
    } catch (error) {
      Logger.error('[FilterMigvan-DB] Error counting FilterMigvan entries:', error);
      return false;
    }
  }
}
