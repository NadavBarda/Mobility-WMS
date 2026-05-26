import { DBConfig } from 'ngx-indexed-db';
import { DbStores } from './db-stores.enum';

export const dbConfig: DBConfig = {
  name: 'MobilityDB',
  version: 29,
  objectStoresMeta: [
    {
      store: DbStores.Clients,
      storeConfig: { keyPath: 'UniqueId', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: DbStores.Users,
      storeConfig: { keyPath: 'id', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: DbStores.ClientMivzas,
      storeConfig: { keyPath: 'UniqueId', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: DbStores.Images,
      storeConfig: { keyPath: 'url', autoIncrement: false },
      storeSchema: [
        { name: 'base64', keypath: 'base64', options: { unique: false } },
        { name: 'timestamp', keypath: 'timestamp', options: { unique: false } },
      ],
    },
    {
      store: DbStores.Products,
      storeConfig: { keyPath: 'UniqueId', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: DbStores.SpecPrices,
      storeConfig: { keyPath: 'UniqueId', autoIncrement: false },
      storeSchema: [{ name: 'ClientId', keypath: 'ClientId', options: { unique: false } }],
    },
    {
      store: DbStores.ProductsPrices,
      storeConfig: { keyPath: 'UniqueId', autoIncrement: false },
      storeSchema: [{ name: 'ClientId', keypath: 'ClientId', options: { unique: false } }],
    },
    {
      store: DbStores.Debts,
      storeConfig: { keyPath: 'UniqueId', autoIncrement: false },
      storeSchema: [{ name: 'DebtCustCode', keypath: 'DebtCustCode', options: { unique: false } }],
    },
  ],
};
