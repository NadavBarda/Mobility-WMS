import { inject } from '@angular/core';
import { firstValueFrom, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DexieDbService } from './dexie-db.service';
import { DbStores } from '../../../DB/db-stores.enum';
import { Logger } from '../../utils/logger';

export interface IDataPreparer<TInput, TOutput> {
  prepare(data: TInput[]): TOutput[];
}

export interface IOfflineRepository<TModel, TInput = TModel> {
  clear(): Promise<void>;
  saveAll(data: TInput[]): Promise<void>;
  getAll(): Promise<TModel[]>;
  getAllOrdered(indexName: string): Promise<TModel[]>;
  getByKey(key: any): Promise<TModel>;
  isEmpty(): Promise<boolean>;
}

export abstract class BaseOfflineRepository<TModel, TInput = TModel>
  implements IOfflineRepository<TModel, TInput>
{
  protected dbService = inject(DexieDbService);

  protected abstract readonly storeName: DbStores;
  protected abstract readonly loggerTag: string;
  protected preparer?: IDataPreparer<TInput, TModel>;

  private readonly BATCH_SIZE = 5000;

  public async clear(): Promise<void> {
    try {
      await firstValueFrom(
        this.dbService.clear(this.storeName).pipe(
          catchError((err) => {
            Logger.error(`[${this.loggerTag}] Failed to clear store:`, err);
            return throwError(() => err);
          })
        )
      );
    } catch (error) {
      Logger.error(`[${this.loggerTag}] Error clearing store:`, error);
      throw error;
    }
  }

  public async saveAll(data: TInput[]): Promise<void> {
    if (!data || data.length === 0) return;
    try {
      const preparedData = this.prepareData(data);
      await this.clear();
      for (let i = 0; i < preparedData.length; i += this.BATCH_SIZE) {
        const batch = preparedData.slice(i, i + this.BATCH_SIZE);
        await this.saveBatch(batch);
      }
    } catch (error) {
      Logger.error(`[${this.loggerTag}] Fatal error during save operation:`, error);
    }
  }

  private prepareData(data: TInput[]): TModel[] {
    if (this.preparer) {
      return this.preparer.prepare(data);
    }
    return data as unknown as TModel[];
  }

  private async saveBatch(batch: TModel[]): Promise<void> {
    await firstValueFrom(
      this.dbService.bulkAdd(this.storeName, batch).pipe(
        catchError((err) => {
          Logger.error(`[${this.loggerTag}] Bulk save batch failed:`, err);
          return throwError(() => err);
        })
      )
    );
  }

  public async getAll(): Promise<TModel[]> {
    try {
      return await firstValueFrom(this.dbService.getAll<TModel>(this.storeName));
    } catch (error) {
      Logger.error(`[${this.loggerTag}] Error fetching all records:`, error);
      return [];
    }
  }

  public async getAllOrdered(indexName: string): Promise<TModel[]> {
    try {
      return await firstValueFrom(this.dbService.getAllOrdered<TModel>(this.storeName, indexName));
    } catch (error) {
      Logger.error(`[${this.loggerTag}] Error fetching ordered records by ${indexName}:`, error);
      return [];
    }
  }

  public async getByKey(key: any): Promise<TModel> {
    return firstValueFrom(this.dbService.getByKey<TModel>(this.storeName, key));
  }

  async isEmpty(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(this.storeName));
      return count === 0;
    } catch (error) {
      Logger.error(`[${this.loggerTag}] Error checking if store is empty:`, error);
      return true;
    }
  }
}
