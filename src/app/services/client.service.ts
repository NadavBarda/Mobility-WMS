import { inject, Injectable } from '@angular/core';
import { AllClients } from '../Interfaces/SQL-morning-responses';
import { StoreService } from './store.service';

type ObligoCheckOptions = {
	client?: AllClients;
	addToCalculation?: number;
};

@Injectable({
	providedIn: 'root',
})
export class ClientService {
	private _ss = inject(StoreService);

	constructor() {}

	canPassObligoCheck(options: ObligoCheckOptions = { client: this._ss.OneClientInfo, addToCalculation: 0 }): boolean {
		const client = options.client ?? this._ss.OneClientInfo;
		const addToCalculation = options.addToCalculation ?? 0;

		// Check against number different than client's actual debt showing.
		// Added for Tubul
		const shouldUseAlternativeObligoCalculation = client && 'UsedObligo' in client;
		if (!client) return false;

		return client.BCO === 0 || (shouldUseAlternativeObligoCalculation ? +client.UsedObligo : +client.COD + +client.COC) + addToCalculation + (+client.AddObligo || 0) < client.CMC;
	}
}
