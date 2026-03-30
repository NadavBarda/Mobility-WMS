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
      const { uniqueProducts, duplicates } = this.deduplicateProducts(productsResponse);

      if (duplicates.length > 0) {
        console.warn(
          `[DB-Sync] Detected ${duplicates.length} duplicate ProductIds. These will be filtered out.`
        );
      }

      await this.clearProductsStore();
      await this.saveProductsInBatches(uniqueProducts);
    } catch (error) {
      console.error('[DB-Sync] Fatal error during products save:', error);
    }
  }

  private deduplicateProducts(productsResponse: ProductsTypes[]): {
    uniqueProducts: ProductsTypes[];
    duplicates: string[];
  } {
    const uniqueProducts: ProductsTypes[] = [];
    const seenIds = new Set<string>();
    const duplicates: string[] = [];

    const noCompanySymbol = '000';

    for (const p of productsResponse) {
      if (!p.ProductId) continue;
      const compId = (p as any).company || (p as any).ItemCompany || noCompanySymbol;
      const uniqueId = `${compId}_${p.ProductId}`;

      if (seenIds.has(uniqueId)) {
        duplicates.push(uniqueId);
        continue;
      }
      seenIds.add(uniqueId);
      (p as any).UniqueId = uniqueId;
      uniqueProducts.push(p);
    }

    return { uniqueProducts, duplicates };
  }

  private async clearProductsStore(): Promise<void> {
    await firstValueFrom(
      this.dbService.clear(DbStores.Products).pipe(
        timeout(20000),
        catchError((err) => {
          console.error('[DB-Sync] Failed to clear Products store:', err);
          return throwError(() => err);
        })
      )
    );
  }

  private async saveProductsInBatches(dataToSave: ProductsTypes[]): Promise<void> {
    const chunkSize = 500;
    const uniqueCount = dataToSave.length;

    for (let i = 0; i < uniqueCount; i += chunkSize) {
      const currentChunkIndex = Math.floor(i / chunkSize) + 1;
      const chunk = dataToSave.slice(i, i + chunkSize);

      await firstValueFrom(
        this.dbService.bulkAdd(DbStores.Products, chunk).pipe(
          timeout(40000),
          catchError((err) => {
            console.error(`[DB-Sync] Error in chunk ${currentChunkIndex}:`, err);
            return throwError(() => err);
          })
        )
      );
    }
  }

  public printProductsWithoutId(productsResponse: ProductsTypes[]) {
    try {
      const problematicProducts = productsResponse.filter((p) => !p.ProductId);
      if (problematicProducts.length > 0) {
        console.table(problematicProducts);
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

  public async getProductById(uniqueId: string) {
    let res: ProductsTypes | null = null;
    try {
      res = await firstValueFrom(this.dbService.getByKey(DbStores.Products, uniqueId));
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
