import { Injectable } from '@angular/core';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class BarcodeService {
	constructor(private _ss: StoreService) {}

	barcodePrefixCharacter = '*';
	barcodeSuffixCharacter = '*';

	updateCharacters() {
		if (!this._ss.CustomerInformation) {
			return;
		}

		this.barcodePrefixCharacter = this._ss.CustomerInformation.BarcodePrefixCharacter || this.barcodePrefixCharacter;

		this.barcodeSuffixCharacter = this._ss.CustomerInformation.BarcodeSuffixCharacter || this.barcodeSuffixCharacter;
	}
}
