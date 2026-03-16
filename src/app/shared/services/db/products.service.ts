import { inject, Injectable } from '@angular/core';
import { AllProducts, AllProductsLikut } from '@interfaces/SQL-morning-responses';
import { firstValueFrom } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DbStores } from '../../../DB/db-stores.enum';
import { Observable } from 'rxjs';
import { ResponseFromExpress } from '@interfaces/SQL-interfaces';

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
      await firstValueFrom(this.dbService.clear(DbStores.Products));
      await firstValueFrom(this.dbService.bulkAdd(DbStores.Products, productsResponse));
    } catch (error) {
      console.error('Error saving products to DB:', error);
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
}
