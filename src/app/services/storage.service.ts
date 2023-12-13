import { Injectable } from '@angular/core';
import { compress, decompress } from 'lz-string';
import { CustomerInformation } from '../Interfaces/SQL-morning-responses';
import { LoginUser } from '../Interfaces/users';
import { normalizeNumberToFormattedString } from '../Utility/functions';
import { IndexedDBService } from './indexed-db.service';

export const DB_KEYS = [
	'AllClients',
	'SpecPriceSs',
	'AllProductsPricess',
	'_ss.FilterMigvan',
	'_ss.Mehironim',
	'AllProducts',
	'GroupName',
	'allSpecials',
	'AllDocTypesSave',
	'MGroups',
	'ShirionProducts',
	'AllHovotHeaders',
	'Maslul',
	'allGroupDiscounts',
	'SelectHearot',
	'DocSpecialProducts',
	'Alerts',
	'StockOriginal',
	'Concentrate',
	'ItemPacks',
	'receiptsToSend',
	'Banks',
	'LikutMekabelWarehouses',
	'LikutMekabelDoctypes',
	'AllOrder',
] as const;
export const LS_KEYS = [
	'CustomerInformation',
	'lastupdate',
	'Admin',
	'UserName',
	'Password',
	'AgentId',
	'Updating',
	'work',
	'res',
	'err',
	'HasMultipleCompanys',
	'refresh',
	'SaveMainGroups',
	'AllSavedMahlakot',
	'ShowCompanys',
	'ManualUpdate',
	'HasMainGroup',
	'SeeTotalPrice',
	'ordon',
	'OrderStatus',
	'IsHistFirst',
	'hazaon',
	'reton',
	'ShowProfit',
	'AddProduct',
	'CustNum',
	'IgnorMinPrice',
	'AgentEmail',
	'lastSearch',
	'SeedateOrNumOfTimes',
	'view',
] as const;

const localstorageSet = new Set(LS_KEYS);

export type TDB_KEYS = typeof DB_KEYS[number];
export type TLS_KEYS = typeof LS_KEYS[number];
type ALL_KEYS = TDB_KEYS | TLS_KEYS;

@Injectable({
	providedIn: 'root',
})
export class StorageService {
	constructor(private _IDB: IndexedDBService) {}

	private readonly indexDBKeys: Set<TDB_KEYS> = new Set(Object.keys(this._IDB._allTables) as TDB_KEYS[]);
	private _storageKeys: Set<TLS_KEYS> = new Set(Object.keys(localStorage) as TLS_KEYS[]);
	private lastKeysMapTimestamp: number = performance.now();
	private indexDBTablesWithValues: Set<TDB_KEYS> = new Set();
	private indexDBTablesWithoutValues: Set<TDB_KEYS> = new Set();

	private get storageKeys() {
		if (performance.now() - this.lastKeysMapTimestamp < 3000) return this._storageKeys;
		this.storageKeys = new Set(Object.keys(localStorage) as TLS_KEYS[]);
		return this._storageKeys;
	}

	private set storageKeys(value: Set<TLS_KEYS>) {
		// if (performance.now() - this.lastKeysMapTimestamp < 1000) return;
		this._storageKeys = new Set(value);
		this.lastKeysMapTimestamp = performance.now();
	}

	async mapIndexDBTablesWithValues(keys: TDB_KEYS[]) {
		for (const key of keys) {
			const anyValue = await this.getAndParseFromIndexDB(key);
			if (anyValue) {
				this.indexDBTablesWithValues.add(key);
			} else {
				this.indexDBTablesWithoutValues.add(key);
			}
		}
	}

	doesKeyExistInStorage(key: TLS_KEYS) {
		return this.storageKeys.has(key);
	}

	async doesIndexDBTableHaveValue(key: TDB_KEYS) {
		try {
			return await this._IDB.doesTableHaveAnyData(key);
		} catch (error) {
			return false;
		}
	}

	async clearAllSavedData() {
		this.clearAllLocalstorage();
		await this.clearAllIndexDB();
	}

	clearLocalstorageByKey(key: TLS_KEYS) {
		localStorage.removeItem(key);
		this.storageKeys.delete(key);
	}

	removeLocalDBUpdate(key: TLS_KEYS, useLocalStorage = true) {
		if (!useLocalStorage) {
			throw new Error('not implemented yet');
		}
		localStorage.removeItem(key);
		this.storageKeys.delete(key);
	}

	async removeLocalDBUpdateFromIndexDB(key: TDB_KEYS) {
		try {
			if (!this.isDBKey(key)) {
				throw new Error('key not found in indexDB');
			}
			await this._IDB._allTables[key].clear();
		} catch (error) {
			console.error(error);
		}
	}

	private clearAllLocalstorage() {
		localStorage.clear();
		this.storageKeys.clear();
	}

	private async clearAllIndexDB() {
		await this._IDB.clearAllTables();
	}

	private async clearAllTruckDistributionFromIndexDB() {
		try {
			await this._IDB.deleteAllImages();
			await this._IDB.deleteAllProductsDB();
			await this._IDB.deleteTruckDistributionDB();
			await this._IDB.deleteAllTruckDistributionTasks();
		} catch (error) {}
	}

	async storeUserParameters(data: { verifiedUser: LoginUser; webclientInfo: Partial<CustomerInformation> }) {
		const { verifiedUser, webclientInfo } = data;
		const options = { compressLZ: false, stringify: false };
		this.handleStoreLocalStorageByKey({ key: 'CustomerInformation', data: webclientInfo, stringify: true });
		this.handleStoreLocalStorageByKey({ key: 'HasMultipleCompanys', data: verifiedUser.AgentExtra2, ...options });
		this.handleStoreLocalStorageByKey({ key: 'UserName', data: verifiedUser.UserName, ...options });
		this.handleStoreLocalStorageByKey({ key: 'Password', data: verifiedUser.Password, ...options });
		this.handleStoreLocalStorageByKey({ key: 'AgentId', data: verifiedUser.AgentID, ...options });
		this.handleStoreLocalStorageByKey({ key: 'Admin', data: verifiedUser.Admin, ...options });
		this.handleStoreLocalStorageByKey({ key: 'HasMainGroup', data: verifiedUser.HasMainGroup, ...options });
		this.handleStoreLocalStorageByKey({ key: 'SeeTotalPrice', data: verifiedUser.AgentExtra1, ...options });
		this.handleStoreLocalStorageByKey({ key: 'ordon', data: String(verifiedUser.ordon), ...options });
		this.handleStoreLocalStorageByKey({ key: 'OrderStatus', data: verifiedUser.AgentPhoneMobile, ...options });
		this.handleStoreLocalStorageByKey({ key: 'IsHistFirst', data: String(verifiedUser.IsHistFirst), ...options });
		this.handleStoreLocalStorageByKey({ key: 'hazaon', data: String(verifiedUser.hazaon), ...options });
		this.handleStoreLocalStorageByKey({ key: 'reton', data: String(verifiedUser.reton), ...options });
		this.handleStoreLocalStorageByKey({ key: 'ShowProfit', data: String(verifiedUser.ShowProfit), ...options });
		this.handleStoreLocalStorageByKey({ key: 'AddProduct', data: String(verifiedUser.AddProduct), ...options });
		this.handleStoreLocalStorageByKey({ key: 'CustNum', data: String(verifiedUser.CustNum), ...options });
		this.handleStoreLocalStorageByKey({ key: 'IgnorMinPrice', data: String(verifiedUser.IgnorMinPrice), ...options });
		this.handleStoreLocalStorageByKey({ key: 'Password', data: verifiedUser.Password, ...options });

		if (verifiedUser.Email) {
			this.handleStoreLocalStorageByKey({ key: 'AgentEmail', data: verifiedUser.Password, ...options });
		}
	}

	/**
	 * @default
	 * ```ts
	 * options = {
	 * useLocalStorage: true
	 * stringify: true
	 * }
	 * ```
	 */
	async storeLocalDBUpdate(key: ALL_KEYS, data: any, options: storeLocalDBUpdateOptions = {}) {
		let useLocalStorage = options?.useLocalStorage ?? true;
		const stringify = options?.stringify ?? true;
		if (this.isDBKey(key)) {
			useLocalStorage = false;
		}
		if (!useLocalStorage) {
			try {
				if (!this.isDBKey(key)) {
					throw new Error('key not found in indexDB');
				}
				await this.storeLocalDBUpdateToIndexDB(key, data);
				return;
			} catch (error) {
				console.error(error);
			}
		}
		if (!this.isLocalStorageKey(key)) return null;
		this.handleStoreLocalStorageByKey({ key, data, stringify });
	}

	private async storeLocalDBUpdateToIndexDB(key: TDB_KEYS, data: any) {
		try {
			const db = await this._IDB.storeLocalDBUpdate({ key, data });
			if (!db) {
				throw new Error('key not found in indexDB');
			}
			return db;
		} catch (error) {
			return null;
		}
	}

	/**
	 *
	 * @default
	 * ```ts
	 * options = {
	 * 	onlyCheckIfExist: false
	 * 	useLocalStorage: true
	 * 	parseJSON: true
	 * }
	 * ```
	 * @returns {string | null} if `onlyCheckIfExist = true` -> `boolean`; else -> `null | JSON.parse(decompress(data)) | string`
	 */
	async getAndParseFromStorage(key: ALL_KEYS, options?: getAndParseFromStorageOptions) {
		let useLocalStorage = options?.useLocalStorage ?? true;
		const parseJSON = options?.parseJSON ?? true;

		if (this.isDBKey(key)) {
			useLocalStorage = false;
		}

		if (!useLocalStorage && this.isDBKey(key)) {
			try {
				const data = await this.getAndParseFromIndexDB(key);
				if (!data) {
					throw new Error('key not found in indexDB');
				}
				return data;
			} catch (error) {
				return null;
			}
			// throw new Error('not implemented yet');
		}
		const data = localStorage.getItem(key);
		if (!data) return data;

		return parseJSON ? JSON.parse(data) : data;
	}

	getAndParseFromLocalstorage(key: TLS_KEYS, options?: { parseJSON?: boolean }) {
		const parseJSON = options?.parseJSON ?? true;

		const data = localStorage.getItem(key);
		if (!data) return data;

		if (!parseJSON) return data;
		return JSON.parse(data);
	}

	private async getAndParseFromIndexDB(key: TDB_KEYS) {
		try {
			if (!this.isDBKey(key)) {
				throw new Error('key not found in indexDB');
			}
			const db = await this._IDB.getLocalDBUpdate(key);
			if (!db?.length) {
				throw new Error('key not found in indexDB');
			}
			return db[0];
		} catch (error) {
			return null;
		}
	}

	getAndParseCustomerInformation() {
		if (!this.doesKeyExistInStorage('CustomerInformation')) {
			return null;
		}
		return JSON.parse(decompress(localStorage.getItem('CustomerInformation')));
	}

	private handleStoreLocalStorageByKey({ key, data, stringify }: { key: TLS_KEYS; data: any; stringify: boolean }) {
		if (stringify) {
			data = JSON.stringify(data);
		}

		if (key === 'CustomerInformation') {
			data = compress(data);
		}

		localStorage.setItem(key, data);
		this.storageKeys.add(key);
	}

	handleStoreAllOrderLocalStorageByKey({ key, data }: { key: TLS_KEYS; data: any }) {
		data = JSON.stringify(data);

		localStorage.setItem(`AllOrder${key}`, data);
		this.storageKeys.add(key);
	}

	isDBKey(key: ALL_KEYS): key is TDB_KEYS {
		return this.indexDBKeys.has(key as TDB_KEYS);
	}

	async measureSpeedOfQueries() {
		const start = performance.now();
		const valueArray = [];
		for (const key of DB_KEYS) {
			valueArray.push(await this._IDB.getLocalDBUpdate(key));
		}
		console.log('total time read all', `${normalizeNumberToFormattedString((performance.now() - start) / 1000)}s`, valueArray);

		const start2 = performance.now();
		const valueArray2 = [];
		for (const key of DB_KEYS) {
			valueArray2.push({ key, value: await this._IDB.doesTableHaveAnyData(key) });
		}
		console.log('total time check all', `${normalizeNumberToFormattedString((performance.now() - start2) / 1000)}s`, valueArray2);
	}

	buildAllOrderRecordFromLocalStorage() {
		const keysOfOrders = [...this.storageKeys].filter(key => key.includes('AllOrder'));
		if (!keysOfOrders.length) return {};

		return keysOfOrders.reduce((acc, key) => {
			const data = JSON.parse(localStorage.getItem(key));
			this.clearLocalstorageByKey(key);
			return { ...acc, [key]: data };
		}, {});
	}

	async moveAllOrdersFromLocalStorageToIndexDB() {
		const record = this.buildAllOrderRecordFromLocalStorage();

		if (!Object.keys(record).length) return;

		await this._IDB.storeLocalDBUpdate({ key: 'AllOrder', data: record });
	}

	isLocalStorageKey(key: ALL_KEYS): key is TLS_KEYS {
		return localstorageSet.has(key as TLS_KEYS);
	}
}

type storeLocalDBUpdateOptions = { useLocalStorage?: boolean; stringify?: boolean };

type getAndParseFromStorageOptions = {
	useLocalStorage?: boolean;
	parseJSON?: boolean;
};
