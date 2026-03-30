import { inject, Injectable } from '@angular/core';
import { AllProducts, AllProductsLikut } from '@interfaces/SQL-morning-responses';
import { catchError, firstValueFrom, Observable, timeout, throwError } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DbStores } from '../../../DB/db-stores.enum';
import { ResponseFromExpress } from '@interfaces/SQL-interfaces';
import { Router } from '@angular/router';
import { StoreService } from 'src/app/services/store.service';

type ProductsTypes = AllProducts | AllProductsLikut;

@Injectable({
  providedIn: 'root',
})
export class ProductsDbService {
  dbService = inject(NgxIndexedDBService);

  public async loadProductsToDB(obs: Observable<ResponseFromExpress<ProductsTypes>>) {
    try {
      const productsResponse = await firstValueFrom(obs);
      if (
        productsResponse &&
        typeof productsResponse === 'object' &&
        'recordset' in productsResponse
      ) {
        this.printProductsWithoutId(productsResponse.recordset);
        await this.saveProductsToDB(productsResponse.recordset);
      }
    } catch (error) {
      console.error('Error loading products to DB:', error);
    }
  }

  public async saveProductsToDB(productsResponse: ProductsTypes[]) {
    try {
      const start = performance.now();
      const rawCount = productsResponse.length;
      console.log(`[DB-Sync] Received ${rawCount} items from server.`);

      // 1. Deduplicate the incoming data
      const uniqueProducts: ProductsTypes[] = [];
      const seenIds = new Set<string>();
      const duplicates: string[] = [];

      for (const p of productsResponse) {
        if (!p.ProductId) continue;
        const id = p.ProductId.toString();
        if (seenIds.has(id)) {
          duplicates.push(id);
          continue;
        }
        seenIds.add(id);
        uniqueProducts.push(p);
      }

      const dataToSave = uniqueProducts;
      const uniqueCount = dataToSave.length;
      const chunkSize = 500;
      const totalChunks = Math.ceil(uniqueCount / chunkSize);

      if (duplicates.length > 0) {
        console.warn(
          `[DB-Sync] Detected ${duplicates.length} duplicate ProductIds. These will be filtered out.`
        );
      }

      console.log(
        `[DB-Sync] Final Plan: Saving ${uniqueCount} unique products in ${totalChunks} chunks.`
      );

      // 2. Clear the store first
      await firstValueFrom(
        this.dbService.clear(DbStores.Products).pipe(
          timeout(20000),
          catchError((err) => {
            console.error('[DB-Sync] Failed to clear Products store:', err);
            return throwError(() => err);
          })
        )
      );

      // 3. Loop through the array and add in batches
      for (let i = 0; i < uniqueCount; i += chunkSize) {
        const currentChunkIndex = Math.floor(i / chunkSize) + 1;
        const chunk = dataToSave.slice(i, i + chunkSize);

        console.log(
          `[DB-Sync] Progress: Saving chunk ${currentChunkIndex} of ${totalChunks}... (Items ${
            i + 1
          } to ${Math.min(i + chunkSize, uniqueCount)})`
        );

        await firstValueFrom(
          this.dbService.bulkAdd(DbStores.Products, chunk).pipe(
            timeout(40000), // Safety timeout
            catchError((err) => {
              console.error(`[DB-Sync] Error in chunk ${currentChunkIndex}:`, err);
              return throwError(() => err);
            })
          )
        );

        console.log(`[DB-Sync] Progress: Saved chunk ${currentChunkIndex} of ${totalChunks}`);
      }

      const duration = ((performance.now() - start) / 1000).toFixed(2);
      console.log(
        `[DB-Sync] Success: All ${uniqueCount} products saved to IndexedDB in ${duration}s.`
      );
    } catch (error) {
      console.error('[DB-Sync] Fatal error during products save:', error);
    }
  }

  public async printProductsWithoutId(productsResponse: ProductsTypes[]) {
    try {
      const problematicProducts = productsResponse.filter((p) => !p.ProductId);
      if (problematicProducts.length > 0) {
        console.table(problematicProducts);
      } else {
        console.log('No products found missing ProductId');
      }
    } catch (error) {
      console.error('Error loading products to DB:', error);
    }
  }
  public async getAllProducts() {
    let res: ProductsTypes[] = [];
    try {
      res = await firstValueFrom(this.dbService.getAll<ProductsTypes>(DbStores.Products));
    } catch (error) {
      console.error('Error fetching products from DB:', error);
    }
    return res;
  }

  public async getProductById(productId: string) {
    let res: ProductsTypes | null = null;
    try {
      res = await firstValueFrom(this.dbService.getByKey(DbStores.Products, productId));
    } catch (error) {
      console.error('Error fetching product by ID from DB:', error);
    }
    return res;
  }

  public async hasProducts(): Promise<boolean> {
    try {
      const count = await firstValueFrom(this.dbService.count(DbStores.Products));
      return count > 0;
    } catch (error) {
      console.error('Error counting products:', error);
      return false;
    }
  }

  public async ensureProductsLoaded(
    router: Router,
    store: StoreService,
    navigatePath?: string[]
  ): Promise<ProductsTypes[]> {
    const products = await this.getAllProducts();
    if (products.length > 0) {
      store.AllProductsFromLocalStorage = products as AllProducts[];
      store.createAllProductsDictionary();
      return products;
    } else if (navigatePath) {
      router.navigate(navigatePath);
      return [];
    }
    return products;
  }
}
