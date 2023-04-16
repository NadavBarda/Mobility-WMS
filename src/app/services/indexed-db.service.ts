import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { Order } from '../Interfaces/order';

interface Data<T> {
  id?:number;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class IndexedDBService extends Dexie {
  myData: Table<Data<any>, number>;
  ordersTable: Table<Data<Order>, number>;


  constructor() {
    super('myDatabase');

    // Define the database schema
    this.version(5).stores({
      myData: '++id, data',
      orders:'++id, data'
    });

    // Get a reference to the 'myData' table
    this.myData = this.table('myData');
    this.ordersTable = this.table('orders');
  }

  async saveData(data: any) {
    return this.myData.put({ data });
  }

  async getData(id: number) {
    return this.myData.get(id);
  }

  async updateData(id: number, newData: any) {
    return this.myData.update(id, { data: newData });
  }

  async deleteData(id: number) {
    return this.myData.delete(id);
  }

  async clearData() {
    return this.myData.clear();
  }

  async getDataById(id: number) {
    return this.myData.get(id);
  }

  async getDataByValue(value: any) {
    return this.myData.where('data').equals(value).toArray();
  }

  async getDataByRange(min: number = 0, max: number = Infinity) {
    return this.myData.where('id').between(min, max).toArray();
  }

  async getDataByIndex(index: string, value: any) {
    return this.myData.where(index).equals(value).toArray();
  }

}
