import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import creditCardType, { getTypeInfo, types as CardType } from 'credit-card-type';
import { BehaviorSubject } from 'rxjs';
import { CreditFormValues } from '../components/credit-card-payment/credit-card-payment.component';
import { AllCards, CreditParameters, PaymentLevel, ReceiptBodyWithPayment } from '../Interfaces/credit-payment';
import { NewReceiptBody } from '../Interfaces/new-receipt-body';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class CreditCardService {
	constructor(private http: HttpClient, private _ss: StoreService) {}
	parameters$ = new BehaviorSubject<CreditParameters | {}>({});

	cardLevels: Record<typeof AllCards[number], PaymentLevel[]> = {} as Record<typeof AllCards[number], PaymentLevel[]>;

	creditCardFormValues$ = new BehaviorSubject<CreditFormValues>({});

	readonly apiEntry = () => `${this._ss.CustomerInformation.CustServer}/mobil/payment`;

	resetFormValues() {
		this.creditCardFormValues$.next({});
	}

	hasAnyFormValues() {
		return Object.keys(this.creditCardFormValues$.value).length > 0;
	}

	getCurrentAmount() {
		return this.creditCardFormValues$.value.amount ?? 0;
	}

	getCreditParameters() {
		return this.http.get<CreditParameters>(`${this.apiEntry()}/parameters`);
	}

	async handlePostNewReceiptWithCredit(body: ReceiptBodyWithPayment) {
		const response = await fetch(`${this.apiEntry()}/new/receipt`, {
			method: 'POST',
			body: JSON.stringify(body),
			headers: {
				'content-type': 'application/json',
			},
			mode: 'cors',
		});

		const data = await response.json();

		if (data.error) {
			throw new Error(data.error);
		}

		return data;
	}

	getCardType(cardNumber: string) {
		return creditCardType(cardNumber);
	}

	hasParameters(parameters = this.parameters$.value): parameters is CreditParameters {
		return Object.keys(parameters).length > 0;
	}
}
