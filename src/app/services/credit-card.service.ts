import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import creditCardType, { getTypeInfo, types as CardType } from 'credit-card-type';
import { AllCards, CardProperties, CardTypes, CreditParameters, PaymentLevel } from '../Interfaces/credit-payment';
import { StoreService } from './store.service';
import { validateCreditCardNumber, validateCreditExpiryMonth, validateIsraeliIDControlValidator } from '../Utility/FormValidators';
import { ccExpiryYears } from '../Utility/constants';

@Injectable({
	providedIn: 'root',
})
export class CreditCardService {
	constructor(private http: HttpClient, private _ss: StoreService, private _fb: FormBuilder) {
		console.log(
			'CreditCardService',
			// creditCardType('4111111111111111'),
			// creditCardType('375510390507767'),
			creditCardType('548363145'),
		);

		if (this.hasParameters(this.parameters)) {
			// this.parameters.apiEndpoint
		}
	}
	parameters: CreditParameters | {} = {};

	cardLevels: Record<typeof AllCards[number], PaymentLevel[]> = {} as Record<typeof AllCards[number], PaymentLevel[]>;

	creditForm = this._fb.nonNullable.group(
		{
			cardType: new FormControl<typeof AllCards[number] | null>('mastercard', { nonNullable: true }),
			number: new FormControl('', { validators: [Validators.required, Validators.maxLength(16), Validators.minLength(9)], nonNullable: true }),
			expiry: new FormGroup({
				month: new FormControl<string>(null, { validators: [Validators.required, validateCreditExpiryMonth], nonNullable: true }),
				year: new FormControl(ccExpiryYears[0], { validators: [Validators.required], nonNullable: true }),
			}),
			amount: new FormControl('', { validators: [Validators.required], nonNullable: true }),
			CVV: new FormControl('', { nonNullable: true }),
			creditCardID: new FormControl('', { nonNullable: true }),
		},
		{ validators: [validateCreditCardNumber] },
	);

	setupCreditForm() {
		if (!this.hasParameters(this.parameters)) {
			return;
		}

		// this.creditForm.reset();

		const { needsToProvideCVVAndIsraeliID } = this.parameters;

		const parameters = this.parameters as CreditParameters;

		this.cardLevels = AllCards.filter(card => parameters.cardTypes[card]?.allowed).reduce((acc, card) => {
			acc[card] = (parameters.cardTypes[card] as CardProperties & { allowed: true }).customPaymentLevels ?? parameters.defaultPaymentLevels;
			return acc;
		}, {} as Record<typeof AllCards[number], PaymentLevel[]>);

		// if (needsToProvideCVVAndIsraeliID) {
		// 	this.creditForm.controls.CVV.setValidators([Validators.required, Validators.maxLength(4), Validators.minLength(3)]);
		// 	this.creditForm.controls.creditCardID.setValidators([validateIsraeliIDControlValidator]);
		// } else {
		// 	this.creditForm.controls.CVV.clearValidators();
		// 	this.creditForm.controls.creditCardID.clearValidators();
		// }
	}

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
