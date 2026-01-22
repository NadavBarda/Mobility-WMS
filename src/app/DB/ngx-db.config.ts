import { DBConfig } from 'ngx-indexed-db';

export const dbConfig: DBConfig = {
  name: 'MobilityDB',
  version: 4,
  objectStoresMeta: [
    {
      store: 'homeDocs',
      storeConfig: { keyPath: 'id', autoIncrement: true },
      storeSchema: [
        { name: 'key', keypath: 'key', options: { unique: true } },
        { name: 'value', keypath: 'value', options: { unique: false } },
      ],
    },
    {
      store: 'customerStore',
      storeConfig: { keyPath: 'id', autoIncrement: false },
      storeSchema: [
        { name: 'id', keypath: 'id', options: { unique: true } },
        { name: 'data', keypath: 'data', options: { unique: false } },
      ],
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
  ],
};
