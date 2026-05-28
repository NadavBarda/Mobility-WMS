import { inject, Injectable } from '@angular/core';
import { catchError, firstValueFrom, throwError } from 'rxjs';
import { DexieDbService } from './dexie-db.service';
import { DbStores } from '../../../DB/db-stores.enum';
import { Logger } from '../../utils/logger';

@Injectable({
  providedIn: 'root',
})
export class DocTypesDbService {
  private dbService = inject(DexieDbService);

  public async saveDocTypesToDB(docTypes: any[]) {
    try {
      const preparedDocTypes = this.prepareDocTypes(docTypes);
      await this.clearDocTypesStore();
      await this.saveDocTypesInBatches(preparedDocTypes);
    } catch (error) {
      Logger.error('[DocTypes-DB] Fatal error during doc types save:', error);
    }
  }

  private prepareDocTypes(docTypes: any[]) {
    console.log(docTypes);

    const preparedDocTypes: any[] = [];
    for (const d of docTypes) {
      if (d.DocType === undefined || !d.ClientID) continue;
      // Unique key for doc types includes Company, ClientID, and DocType
      const uniqueId = `${d.Company}_${d.ClientID}_${d.DocType}`;
      d.UniqueId = uniqueId;
      preparedDocTypes.push(d);
    }
    return preparedDocTypes;
  }

  public async clearDocTypesStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.DocTypes).pipe(
        catchError((err) => {
          Logger.error('[DocTypes-DB] Failed to clear DocTypes store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  private async saveDocTypesInBatches(dataToSave: any[]): Promise<void> {
    if (dataToSave.length === 0) return;

    await firstValueFrom(
      this.dbService.bulkAdd(DbStores.DocTypes, dataToSave).pipe(
        catchError((err) => {
          Logger.error('[DocTypes-DB] Error in bulk save:', err);
          return throwError(() => err);
        })
      )
    );
  }

  public async getAllDocTypes(): Promise<any[]> {
    let res: any[] = [];
    try {
      res = await firstValueFrom(this.dbService.getAll<any>(DbStores.DocTypes));
    } catch (error) {
      Logger.error('[DocTypes-DB] Error fetching doc types from DB:', error);
    }
    return res;
  }

  public async hasDocTypes(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(DbStores.DocTypes));
      return count > 0;
    } catch (error) {
      Logger.error('[DocTypes-DB] Error counting doc types:', error);
      return false;
    }
  }
}
