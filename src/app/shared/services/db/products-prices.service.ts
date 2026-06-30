import { Injectable } from '@angular/core';
import { AllProductsPricess } from '@interfaces/SQL-morning-responses';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { ProductsPricesPreparer } from './preparers/products-prices.preparer';

@Injectable({
  providedIn: 'root',
})
export class ProductsPricesDbService extends BaseOfflineRepository<AllProductsPricess> {
  protected override readonly storeName = DbStores.ProductsPrices;
  protected override readonly loggerTag = 'ProductsPrices-DB';

  constructor() {
    super();
    this.preparer = new ProductsPricesPreparer();
  }
}
