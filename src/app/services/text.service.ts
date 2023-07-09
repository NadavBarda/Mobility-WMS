import { Injectable } from '@angular/core';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class TextService {
	constructor(private _ss: StoreService) {}

	packQuantityText = this._ss.CustomerInformation.PackQuantityText === '1' ? 'כמות' : 'אריזות';
}
