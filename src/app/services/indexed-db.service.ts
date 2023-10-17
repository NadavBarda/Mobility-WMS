import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { AllProducts } from '../Interfaces/SQL-morning-responses';
import { Order } from '../Interfaces/order';
import { Teuda } from '../Interfaces/teuda';
import { ImageStored } from '../Interfaces/truck-distribution';

// type columnType =

export const columnNamesArray = ['product'] as const;

// interface Data<T> extends T{
// 	idbID?: number;
// }

type Data<T> = T & {
	id?: number;
};

export interface OrderData<T1, T2> {
	idbID: number;
	allorder: T1;
	teudaInfo: T2;
	DocType: number;
	Company: number;
	ClientId: string;
}

const TABLES = ['allProducts', 'orders'] as const;
type TTables = typeof TABLES[number];

@Injectable({ providedIn: 'root' })
export class IndexedDBService extends Dexie {
	// allProducts: Table<Data<AllProducts>, number>;
	// orders: Table<OrderData<Order[], Teuda>, number>;
	// tasks: Table<any, number>;
	images: Table<Data<ImageStored>, number>;

	constructor() {
		super('Mobility');

		// Define the database schema
		this.version(2).stores({
			// allProducts:
			// 	'++idbID, IC, qt, discount, company, Stock, Product_Name, ProductId, BP, BD, BS, BM, ItemBarcode, IGC, IDGR, ItemPack, ItemPicName, MinPrice, Price, RE, BB, ItemExtra1, ItemExtra2, ItemExtra3, ItemExtra4, ItemExtra5, PKD, CPP, NetPrice',
			// orders: '++idbID, allorder,teudaInfo,ClientId,Company,DocType',
			// tasks: '++id,taskIdentifier,uploaded',
			images: '++id, taskIdentifier, imageFile, uploaded',
		});

		// this.allProducts = this.table('allProducts');
		// this.orders = this.table('orders');
	}

	getTasks() {
		return this.table('tasks');
	}

	async saveData(table: TTables, data: any, ...arg: any) {
		return this[table].put({ ...data, ...arg });
	}

	async getData(table: TTables, id: number) {
		return this[table].get(id);
	}

	async updateData(table: TTables, id: number, newData: any, ...arg: any) {
		return this[table].update(id, { ...newData, ...arg });
	}

	async deleteData(table: TTables, id: number) {
		return this[table].delete(id);
	}

	async clearData(table: TTables) {
		return this[table].clear();
	}

	async getDataById(table: TTables, id: number) {
		return this[table].get(id);
	}

	// async getOrderById(id: number) {
	// 	return this.orders.get(id);
	// }

	// async updateOrder(id: number, newData: any) {
	// 	return await this.orders.update(id, newData);
	// }

	async getDataByValue(table: TTables, value: any) {
		return this[table].where('data').equals(value).toArray();
	}

	async getDataByRange(table: TTables, min: number = 0, max: number = Infinity) {
		let key = 'id';
		if (table === 'orders') {
			key = 'idbID';
		}
		return this[table].where(key).between(min, max).toArray();
	}

	async getDataByIndex(table: TTables, index: string, value: any) {
		return this[table].where(index).equals(value).toArray();
	}

	// async getOrders() {
	// 	return await this.orders.toArray();
	// }

	async storeImage(details: { taskIdentifier: string; imageFile: File; uploaded: boolean }) {
		const { imageFile, taskIdentifier, uploaded } = details;

		const doesExist = await this.getImage(taskIdentifier);

		if (doesExist.length) {
			return await this.images.update(doesExist[0], { imageFile: [...doesExist[0].imageFile, imageFile] });
		}

		return await this.images.add({ imageFile: [imageFile], taskIdentifier, uploaded });
	}
	async getImage(taskIdentifier: string) {
		return await this.images.where('taskIdentifier').equals(taskIdentifier).toArray();
	}

	async deleteImage(taskIdentifier: string) {
		const task = await this.getImage(taskIdentifier);
		if (task) {
			return await this.images.delete(task[0].id);
		}
	}

	async deleteAllImages() {
		if (!this.images) return;

		try {
			await this.images.toCollection().delete();
		} catch (error) {}
	}
}
