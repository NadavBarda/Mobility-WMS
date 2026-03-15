import { inject, Injectable } from '@angular/core';
import { AllProducts } from '@interfaces/SQL-morning-responses';
import { firstValueFrom } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DbStores } from '../../../DB/db-stores.enum';
import { Observable } from 'rxjs';
import { ResponseFromExpress } from '@interfaces/SQL-interfaces';

@Injectable({
  providedIn: 'root',
})
export class ProductsDbService {
  dbService = inject(NgxIndexedDBService);

  public async loadProductsToDB(obs: Observable<ResponseFromExpress<AllProducts>>) {
    try {
      const productsResponse = await firstValueFrom(obs);
      if (
        productsResponse &&
        typeof productsResponse === 'object' &&
        'recordset' in productsResponse
      ) {
        await firstValueFrom(this.dbService.clear(DbStores.Products));
        await firstValueFrom(this.dbService.bulkAdd(DbStores.Products, productsResponse.recordset));
      }
    } catch (error) {
      console.error('Error loading products to DB:', error);
    }
  }
}
