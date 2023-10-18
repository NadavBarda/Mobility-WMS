import { Injectable } from '@angular/core';
import { IndexedDBService } from './indexed-db.service';

@Injectable({
	providedIn: 'root',
})
export class StorageService {
	constructor(private _IDB: IndexedDBService) {}

	async clearAllSavedData() {
		this.clearAllLocalstorage();
		await this.clearAllImagesFromIndexDB();
	}

	private async clearAllImagesFromIndexDB() {
		try {
			await this._IDB.deleteAllImages();
		} catch (error) {}
	}

	private clearAllLocalstorage() {
		localStorage.clear();
	}

	private async clearAllTruckDistributionFromIndexDB() {
		try {
			// await this._IDB.deleteAllImages();
		} catch (error) {}
	}
}
