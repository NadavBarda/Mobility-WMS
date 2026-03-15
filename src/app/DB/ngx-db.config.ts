import { DBConfig } from 'ngx-indexed-db';
import { DbStores } from './db-stores.enum';

export const dbConfig: DBConfig = {
  name: 'MobilityDB',
  version: 14,
  objectStoresMeta: [
    {
      store: DbStores.Clients,
      storeConfig: { keyPath: 'ClientId', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: DbStores.Users,
      storeConfig: { keyPath: 'id', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: DbStores.ClientMivzas,
      storeConfig: { keyPath: 'clientId', autoIncrement: false },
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
      storeConfig: { keyPath: 'ProductId', autoIncrement: false },
      storeSchema: [],
    },
  ],
};
