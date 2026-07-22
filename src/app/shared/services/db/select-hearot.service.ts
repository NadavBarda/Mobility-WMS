import { Injectable } from '@angular/core';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { SelectHearaItem, SelectHearotPreparer } from './preparers/select-hearot.preparer';

@Injectable({
  providedIn: 'root',
})
export class SelectHearotDbService extends BaseOfflineRepository<SelectHearaItem, SelectHearaItem> {
  protected override readonly storeName = DbStores.SelectHearot;
  protected override readonly loggerTag = 'SelectHearot-DB';

  constructor() {
    super();
    this.preparer = new SelectHearotPreparer();
  }

  public async getAllSelectHearot(): Promise<SelectHearaItem[]> {
    return this.getAll();
  }
}
