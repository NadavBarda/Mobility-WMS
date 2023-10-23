import { Injectable } from '@angular/core';
import { compress } from 'lz-string';
import { CustomerInformation } from '../Interfaces/SQL-morning-responses';
import { LoginUser } from '../Interfaces/users';
import { IndexedDBService } from './indexed-db.service';

@Injectable({
	providedIn: 'root',
})
export class StorageService {
	constructor(private _IDB: IndexedDBService) {}

	async clearAllSavedData() {
		this.clearAllLocalstorage();
		await this.clearAllTruckDistributionFromIndexDB();
	}

	private clearAllLocalstorage() {
		localStorage.clear();
	}

	private async clearAllTruckDistributionFromIndexDB() {
		try {
			await this._IDB.deleteAllImages();
			await this._IDB.deleteAllProductsDB();
			await this._IDB.deleteTruckDistributionDB();
			await this._IDB.deleteAllTruckDistributionTasks();
		} catch (error) {}
	}

	async storeUserParameters(data: { verifiedUser: LoginUser; webclientInfo: CustomerInformation }) {
		const { verifiedUser, webclientInfo } = data;
		localStorage.setItem('CustomerInformation', compress(JSON.stringify(webclientInfo)));
		localStorage.setItem('HasMultipleCompanys', verifiedUser.AgentExtra2);
		localStorage.setItem('UserName', verifiedUser.UserName);
		localStorage.setItem('AgentId', verifiedUser.AgentID);
		localStorage.setItem('SeeTotalPrice', verifiedUser.AgentExtra1);
		localStorage.setItem('OrderStatus', verifiedUser.AgentPhoneMobile);
		localStorage.setItem('Admin', verifiedUser.Admin);
		localStorage.setItem('HasMainGroup', String(verifiedUser.HasMainGroup));
		localStorage.setItem('IsHistFirst', String(verifiedUser.IsHistFirst));
		localStorage.setItem('hazaon', String(verifiedUser.hazaon));
		localStorage.setItem('ordon', String(verifiedUser.ordon));
		localStorage.setItem('reton', String(verifiedUser.reton));
		localStorage.setItem('ShowProfit', String(verifiedUser.ShowProfit));
		localStorage.setItem('AddProduct', String(verifiedUser.AddProduct));
		localStorage.setItem('CustNum', String(verifiedUser.CustNum));
		localStorage.setItem('IgnorMinPrice', String(verifiedUser.IgnorMinPrice));
		localStorage.setItem('Password', verifiedUser.Password);

		if (verifiedUser.Email) {
			localStorage.setItem('AgentEmail', verifiedUser.Password);
		}
	}
}
