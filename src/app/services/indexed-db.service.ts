import { Injectable } from '@angular/core';
import Dexie, { Table, Transaction } from 'dexie';
import { AllProducts, AllDocTypes, AllProductsPricess, ShirionProducts } from '../Interfaces/SQL-morning-responses';
import { Order } from '../Interfaces/order';
import { Teuda } from '../Interfaces/teuda';

type Tables = AllProducts | AllDocTypes | AllProductsPricess | ShirionProducts;

type DBStore = {
	[K in Exclude<TTables, 'orders'>]: Tables[];
};
const TABLES = ['allProducts', 'orders', 'allDocTypes', 'allProductsPricess', 'shirionProducts'

, 'allHovotHeaders' ,'specPriceSs' ,'_ss.Mehironim' ,'_ss.FilterMigvan' ,'maslul' ,'customerInformation' ,'allGroupDiscounts' ,'selectHearot' ,'allSpecials' ,'docSpecialProducts' ,'alerts'
] as const;
type TTables = typeof TABLES[number];
type Data<T> = T & {
	idbID?: number;
};

export interface OrderData {
	idbID: number;
	allorder: Order[];
	teudaInfo: Teuda;
	DocType: number;
	Company: number;
	ClientId: string;
}

type lastUpdatedObjectType = {
	[key in Exclude<TTables, 'orders'>]: null | Date | string;
};

const TableID = {
	"allProducts": 0,
	"orders": 1,
	"allDocTypes": 2,
	"allProductsPricess": 3,
	"shirionProducts": 4,
	"allHovotHeaders": 5,
	"specPriceSs": 6,
	"_ss.Mehironim": 7,
	"_ss.FilterMigvan": 8,
	"maslul": 9,
	"customerInformation": 10,
	"allGroupDiscounts": 11,
	"selectHearot": 12,
	"allSpecials": 13,
	"docSpecialProducts": 14,
	"alerts": 15
} as const;
// const TableID = {
// 	allProducts: 0,
// 	allDocTypes: 1,
// 	allProductsPricess: 2,
// 	shirionProducts: 3,
// } as const;

@Injectable({ providedIn: 'root' })
export class IndexedDBService extends Dexie {
	DBStore: Table<Data<DBStore>, number>;
	orders: Table<OrderData, number>;

	lastUpdatedObject: lastUpdatedObjectType = TABLES.reduce((prev, curr) => {
		if (curr !== 'orders') prev[curr] = null;
		return prev;
	}, {} as lastUpdatedObjectType);

	constructor() {
		super('Mobility');

		// Define the database schema
		this.version(3).stores({
			DBStore: 'idbID, ' + TABLES.filter(t => t !== 'orders').join(', '),
			orders: '++idbID, allorder, teudaInfo, ClientId, Company, DocType',
		});

		this.DBStore = this.table('DBStore');
		this.orders = this.table('orders');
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

	async getOrderById(id: number) {
		return this.orders.get(id);
	}

	async updateOrder(id: number, newData: any) {
		return await this.orders.update(id, newData);
	}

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

	async getOrders() {
		return await this.orders.toArray();
	}

	async clearAndSaveNewSQLResponse(table: Exclude<TTables, 'orders'>, res: Tables[]) {
		let result;

		// TODO refactor this into one function, no need to transaction. and fix the typescript to fit the use.
		try {
			//@ts-ignore
			result = await this.DBStore.add({ idbID: TableID[table], [table]: res });
		} catch (error) {}

		let transaction: Transaction;
		const transactionFunction = async (trans: Transaction) => {
			const exists = await trans.table('DBStore').get(TableID[table]);
			console.log(exists, TableID[table]);
			if (exists) {
				await trans.table('DBStore').update(TableID[table], { [table]: res });
			} else {
				await trans.table('DBStore').put(res, TableID[table]);
			}
			return trans;
		};
		try {
			transaction = await this.transaction('readwrite', this.DBStore, transactionFunction);
			console.log('transaction succeeded');
			this.lastUpdatedObject[table] = new Date().toISOString();
			localStorage.setItem('lastUpdateIDB', JSON.stringify(this.lastUpdatedObject));
		} catch (error) {
			if (transaction) {
				transaction.abort();
			} else {
				console.log('caught but no transaction', error);
			}
		}
	}
}
