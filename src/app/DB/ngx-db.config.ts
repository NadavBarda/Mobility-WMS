import { DBConfig } from 'ngx-indexed-db';
import { environment } from 'src/environments/environment';

export const dbConfig: DBConfig = {
  name: 'MobilityDB',
  version: 12,
  objectStoresMeta: [
    {
      store: 'clientStore',
      // in development mode the keyPath is 'id' but in production mode the keyPath is 'ClientId'
      storeConfig: { keyPath: environment.development ? 'id' : 'ClientId', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: 'userStore',
      storeConfig: { keyPath: 'id', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: 'clientMivzaStore',
      storeConfig: { keyPath: 'clientId', autoIncrement: false },
      storeSchema: [],
    },
    {
      store: 'imageStore',
      storeConfig: { keyPath: 'url', autoIncrement: false },
      storeSchema: [
        { name: 'base64', keypath: 'base64', options: { unique: false } },
        { name: 'timestamp', keypath: 'timestamp', options: { unique: false } },
      ],
    },
    {
      store: 'productStore',
      storeConfig: { keyPath: 'ProductId', autoIncrement: false },
      storeSchema: [],
    },
  ],
};
