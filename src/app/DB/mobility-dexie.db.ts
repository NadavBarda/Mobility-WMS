import Dexie, { Table } from 'dexie';
import { DbStores } from './db-stores.enum';
import { DocTypeDefinitions } from '../Interfaces/SQL-morning-responses';

export class MobilityDexieDB extends Dexie {
  [DbStores.Clients]!: Table<any, string>;
  [DbStores.Users]!: Table<any, string>;
  [DbStores.ClientMivzas]!: Table<any, string>;
  [DbStores.Images]!: Table<any, string>;
  [DbStores.Products]!: Table<any, string>;
  [DbStores.SpecPrices]!: Table<any, string>;
  [DbStores.ProductsPrices]!: Table<any, string>;
  [DbStores.Debts]!: Table<any, string>;
  [DbStores.DocTypes]!: Table<any, string>;
  [DbStores.FilterMigvan]!: Table<any, string>;
  [DbStores.DocTypesDefinitions]!: Table<DocTypeDefinitions, number>;
  [DbStores.SelectHearot]!: Table<any, number>;
  [DbStores.Mehironim]!: Table<any, string>;

  constructor() {
    super('MobilityDB');
    // Using version 36 to add OriginalIndex index for Products store native ordering
    this.version(36).stores({
      [DbStores.Clients]: 'UniqueId',
      [DbStores.Users]: 'id',
      [DbStores.ClientMivzas]: 'UniqueId',
      [DbStores.Images]: 'url, base64, timestamp',
      [DbStores.Products]: 'UniqueId, OriginalIndex',
      [DbStores.SpecPrices]: 'UniqueId, ClientId',
      [DbStores.ProductsPrices]: 'UniqueId, ClientId',
      [DbStores.Debts]: 'UniqueId, DebtCustCode',
      [DbStores.DocTypes]: 'UniqueId',
      [DbStores.FilterMigvan]: 'UniqueId, mig, cm, it',
      [DbStores.DocTypesDefinitions]: 'DocType',
      [DbStores.SelectHearot]: 'id, ag, cm',
      [DbStores.Mehironim]: 'UniqueId, ag, cm, pl, it',
    });
  }
}

export const mobilityDexieDb = new MobilityDexieDB();
