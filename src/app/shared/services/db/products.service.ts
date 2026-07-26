import { Injectable } from '@angular/core';
import { AllProducts, AllProductsLikut } from '@interfaces/SQL-morning-responses';
import { firstValueFrom, Observable } from 'rxjs';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { ResponseFromExpress } from '@interfaces/SQL-interfaces';
import { Router } from '@angular/router';
import { StoreService } from 'src/app/services/store.service';
import { ProductsPreparer } from './preparers/products.preparer';

type ProductsTypes = AllProducts | AllProductsLikut;

@Injectable({
  providedIn: 'root',
})
export class ProductsDbService extends BaseOfflineRepository<ProductsTypes> {
  protected override readonly storeName = DbStores.Products;
  protected override readonly loggerTag = 'Products-DB';

  constructor() {
    super();
    this.preparer = new ProductsPreparer();
  }

  public async loadProductsToDB(obs: Observable<ResponseFromExpress<ProductsTypes>>) {
    try {
      const productsResponse = await firstValueFrom(obs);
      if (
        productsResponse &&
        typeof productsResponse === 'object' &&
        'recordset' in productsResponse
      ) {
        await this.saveAll(productsResponse.recordset);
      }
    } catch (error) {
      console.error('Error loading products to DB:', error);
    }
  }

  public async getAllProducts(): Promise<ProductsTypes[]> {
    try {
      // 1. Leverage Dexie DB native index ordering via OriginalIndex
      const orderedProducts = await this.getAllOrdered('OriginalIndex');
      if (orderedProducts && orderedProducts.length > 0) {
        return orderedProducts;
      }
    } catch (error) {
      console.warn('[Products-DB] Native index query failed, falling back to manual sort:', error);
    }

    // 2. Fallback if native index retrieval returned empty or failed
    const products = await this.getAll();
    return this.sortProductsByOriginalIndex(products);
  }

  private sortProductsByOriginalIndex(products: ProductsTypes[]): ProductsTypes[] {
    return products.sort((a: any, b: any) => {
      const idxA = a.OriginalIndex ?? Number.MAX_SAFE_INTEGER;
      const idxB = b.OriginalIndex ?? Number.MAX_SAFE_INTEGER;
      return idxA - idxB;
    });
  }

  public async getProductById(uniqueId: string) {
    let res: ProductsTypes | null = null;
    try {
      res = await this.getByKey(uniqueId);
    } catch (error) {
      console.error('Error fetching product by ID from DB:', error);
    }
    return res;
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
