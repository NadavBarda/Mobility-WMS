import { Injectable } from '@angular/core';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { DocTypeDefinitions } from '../../../Interfaces/SQL-morning-responses';
import { DocTypesDefinitionsPreparer } from './preparers/doc-types-definitions.preparer';

@Injectable({
  providedIn: 'root',
})
export class DocTypesDefinitionsDbService extends BaseOfflineRepository<
  DocTypeDefinitions,
  DocTypeDefinitions
> {
  protected override readonly storeName = DbStores.DocTypesDefinitions;
  protected override readonly loggerTag = 'DocTypesDefinitions-DB';

  constructor() {
    super();
    this.preparer = new DocTypesDefinitionsPreparer();
  }

  public async getAllDocTypesDefinitions(): Promise<DocTypeDefinitions[]> {
    return this.getAll();
  }
}
