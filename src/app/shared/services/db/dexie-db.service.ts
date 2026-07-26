import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { mobilityDexieDb } from '../../../DB/mobility-dexie.db';

@Injectable({
  providedIn: 'root',
})
export class DexieDbService {
  /**
   * Clears the store.
   */
  clear(storeName: string): Observable<boolean> {
    return from(
      mobilityDexieDb
        .table(storeName)
        .clear()
        .then(() => true)
    );
  }

  /**
   * Adds or updates multiple entries in the store in a single native transaction.
   * Leverages bulkPut for maximum write speed.
   */
  bulkAdd<T>(storeName: string, values: T[]): Observable<any> {
    return from(mobilityDexieDb.table(storeName).bulkPut(values));
  }

  /**
   * Retrieves all items from the store.
   */
  getAll<T>(storeName: string): Observable<T[]> {
    return from(mobilityDexieDb.table(storeName).toArray() as Promise<T[]>);
  }

  /**
   * Retrieves all items from the store ordered by an index using Dexie's orderBy.
   */
  getAllOrdered<T>(storeName: string, indexName: string): Observable<T[]> {
    return from(mobilityDexieDb.table(storeName).orderBy(indexName).toArray() as Promise<T[]>);
  }

  /**
   * Retrieves a single entry by its key.
   */
  getByKey<T>(storeName: string, key: any): Observable<T> {
    return from(mobilityDexieDb.table(storeName).get(key) as Promise<T>);
  }

  /**
   * Counts the number of entries in the store.
   */
  count(storeName: string): Observable<number> {
    return from(mobilityDexieDb.table(storeName).count());
  }

  /**
   * Retrieves entries by an index match.
   */
  getAllByIndex<T>(storeName: string, indexName: string, keyRange: IDBKeyRange): Observable<T[]> {
    // In Dexie, only() queries are performed using table.where(index).equals(value).toArray()
    const value = keyRange.lower;
    return from(
      mobilityDexieDb.table(storeName).where(indexName).equals(value).toArray() as Promise<T[]>
    );
  }

  /**
   * Updates an entry in the store.
   */
  update<T>(storeName: string, value: T): Observable<T> {
    return from(
      mobilityDexieDb
        .table(storeName)
        .put(value)
        .then(() => value)
    );
  }

  /**
   * Adds an entry to the store.
   */
  add<T>(storeName: string, value: T): Observable<T> {
    return from(
      mobilityDexieDb
        .table(storeName)
        .add(value)
        .then(() => value)
    );
  }
}
