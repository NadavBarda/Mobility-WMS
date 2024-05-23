import { Injectable } from '@angular/core';
import { filter, fromEvent, map, Observable, scan, takeUntil } from 'rxjs';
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

	createBarcodeStream(): Observable<string> {
		return fromEvent<KeyboardEvent>(window, 'keydown').pipe(
			filter(e => !(e.target instanceof HTMLInputElement)),
			scan(
				(acc, curr) => {
					console.log(curr);
					if (curr.key.toLowerCase() === 'shift') return acc;
					if (!acc.done) {
						if (curr.key === this.barcodePrefixCharacter && !acc.capture) {
							return { capture: true, keys: '', done: false };
						}
						if (curr.key === this.barcodeSuffixCharacter && acc.capture) {
							return { capture: false, keys: acc.keys, done: true };
						}
					}
					if (acc.capture) {
						return { capture: true, keys: acc.keys + curr.key, done: false };
					}
					return acc;
				},
				{ capture: false, keys: '', done: false },
			),
			filter(acc => !acc.capture && acc.done),
			map(acc => {
				acc.done = false;
				return acc.keys;
			}),
		);
	}
}
