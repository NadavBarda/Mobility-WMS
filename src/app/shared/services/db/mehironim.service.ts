import { Injectable } from '@angular/core';
import { BaseOfflineRepository } from './base-offline.repository';
import { DbStores } from '../../../DB/db-stores.enum';
import { MehironItem, MehironimPreparer } from './preparers/mehironim.preparer';

@Injectable({
  providedIn: 'root',
})
export class MehironimDbService extends BaseOfflineRepository<any, any> {
  protected override readonly storeName = DbStores.Mehironim;
  protected override readonly loggerTag = 'Mehironim-DB';

  constructor() {
    super();
    this.preparer = new MehironimPreparer();
  }

  public async getAllMehironim(): Promise<any[]> {
    return this.getAll();
  }
}
