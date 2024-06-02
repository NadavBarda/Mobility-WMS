import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { AllProducts, AllProductsLikut } from '../Interfaces/SQL-morning-responses';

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

const getImageNameAndNumber = (file: File) => ({ number: file.name.split('-')[1][0] });

@Injectable({ providedIn: 'root' })
export class IndexedDBService extends Dexie {
	private allProducts: Table<Data<AllProductsLikut[]>, number>;

	fetchingFromStorage = false;

	constructor() {
		super('Mobility');

		// Define the database schema
		this.version(6).stores({
			truckDistributionTasks: '++id,storageKey',
			images: '++id, taskIdentifier',
			truckDistribution: '++id',
			allProducts: '++id',
		});
	}

	// Image
	async storeImage(details: { taskIdentifier: string; imageFile: File; uploaded: boolean }) {
		const { imageFile, taskIdentifier, uploaded } = details;
	}
	async getImage(taskIdentifier: string) {}

	async deleteImage(taskIdentifier: string) {
		const task = await this.getImage(taskIdentifier);
	}

	async deleteAllImages() {}

	async storeTruckDistributionDB() {}

	async getTruckDistributionDB(table?: 'PODMain' | 'PODSub') {}

	async deleteTruckDistributionDB() {}

	//AllProducts

	async storeAllProductsDB(storage: AllProductsLikut[]) {}

	async getAllProductsDB() {}

	async deleteAllProductsDB() {}

	// TruckTask
	async storeTruckDistributionTask() {}
	async getTruckDistributionTask() {}
	async getAllTruckDistributionTasks() {}

	async deleteTruckDistributionTask(storageKey: string) {}

	async deleteAllTruckDistributionTasks() {}
}
