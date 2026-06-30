import { Injectable } from '@angular/core';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { DocTypesPreparer } from './preparers/doc-types.preparer';

@Injectable({
  providedIn: 'root',
})
export class DocTypesDbService extends BaseOfflineRepository<any, any> {
  protected override readonly storeName = DbStores.DocTypes;
  protected override readonly loggerTag = 'DocTypes-DB';

  constructor() {
    super();
    this.preparer = new DocTypesPreparer();
  }

  public async getAllDocTypes(): Promise<any[]> {
    return this.getAll();
  }
}
