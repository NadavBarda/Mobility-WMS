import Dexie, { Table } from 'dexie';
import { DbStores } from './db-stores.enum';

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

  constructor() {
    super('MobilityDB');
    // Using version 31 to prevent VersionError from downgrading existing v30 database
    this.version(31).stores({
      [DbStores.Clients]: 'UniqueId',
      [DbStores.Users]: 'id',
      [DbStores.ClientMivzas]: 'UniqueId',
      [DbStores.Images]: 'url, base64, timestamp',
      [DbStores.Products]: 'UniqueId',
      [DbStores.SpecPrices]: 'UniqueId, ClientId',
      [DbStores.ProductsPrices]: 'UniqueId, ClientId',
      [DbStores.Debts]: 'UniqueId, DebtCustCode',
      [DbStores.DocTypes]: 'UniqueId',
    });
  }
}

export const mobilityDexieDb = new MobilityDexieDB();
