import { Injectable } from '@angular/core';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { FilterMigvanPreparer } from './preparers/filter-migvan.preparer';

@Injectable({
  providedIn: 'root',
})
export class FilterMigvanDbService extends BaseOfflineRepository<any, any> {
  protected override readonly storeName = DbStores.FilterMigvan;
  protected override readonly loggerTag = 'FilterMigvan-DB';

  constructor() {
    super();
    this.preparer = new FilterMigvanPreparer();
  }
}
