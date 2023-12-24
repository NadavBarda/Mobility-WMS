import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import creditCardType, { getTypeInfo, types as CardType } from 'credit-card-type';
import { AllCards, CreditParameters, PaymentLevel } from '../Interfaces/credit-payment';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class CreditCardService {
	constructor(private http: HttpClient, private _ss: StoreService) {
		// console.log(
		// 	'CreditCardService',
		// 	// creditCardType('4111111111111111'),
		// 	// creditCardType('375510390507767'),
		// 	creditCardType('548363145'),
		// );

		// if (this.hasParameters(this.parameters)) {
		// 	// this.parameters.apiEndpoint
		// }
	}
	parameters: CreditParameters | {} = {};

	cardLevels: Record<typeof AllCards[number], PaymentLevel[]> = {} as Record<typeof AllCards[number], PaymentLevel[]>;

	getCreditParameters() {
		return this.http.get<CreditParameters>(`${this._ss.CustomerInformation.CustServer}/mobil/payment/parameters`);
	}

	getCardType(cardNumber: string) {
		return creditCardType(cardNumber);
	}

	hasParameters(parameters): parameters is CreditParameters {
		return Object.keys(parameters).length > 0;
	}
}
