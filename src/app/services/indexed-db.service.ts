import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { Order } from '../Interfaces/order';

interface Data<T> {
  id?:number;
  data: T;
}

const TABLES = ['myData', 'orders'] as const;
type TTables =  typeof TABLES[number]

@Injectable(
  // { providedIn: 'root' }
)
export class IndexedDBService extends Dexie {
  // myData: Table<Data<any>, number>;
  // orders: Table<Data<Order>, number>;


  constructor() {
    super('myDatabase');

    // Define the database schema
    this.version(5).stores({
      myData: '++id, data',
      orders:'++id, data'
    });

    // Get a reference to the 'myData' table
    // this.myData = this.table('myData');
    // this.orders = this.table('orders');
  }

  async saveData(table:TTables, data: any) {
    return this[table].put({ data });
  }

  async getData(table:TTables, id: number) {
    return this[table].get(id);
  }

  async updateData(table:TTables,id: number, newData: any) {
    return this[table].update(id, { data: newData });
  }

  async deleteData(table:TTables,id: number) {
    return this[table].delete(id);
  }

  async clearData(table:TTables) {
    return this[table].clear();
  }

  async getDataById(table:TTables,id: number) {
    return this[table].get(id);
  }

  async getDataByValue(table:TTables,value: any) {
    return this[table].where('data').equals(value).toArray();
  }

  async getDataByRange(table:TTables,min: number = 0, max: number = Infinity) {
    return this[table].where('id').between(min, max).toArray();
  }

  async getDataByIndex(table:TTables,index: string, value: any) {
    return this[table].where(index).equals(value).toArray();
  }

}
