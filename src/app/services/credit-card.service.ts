import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import creditCardType, { getTypeInfo, types as CardType } from 'credit-card-type';
import { AllCards, CardProperties, CardPropertiesAllowed, CardTypes, CreditParameters, PaymentLevel } from '../Interfaces/credit-payment';
import { StoreService } from './store.service';
// import { CreditCardType } from 'credit-card-type/dist/types';
import { validateIsraeliId } from 'israeli-id-helper';

const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
const years = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() + i).toString().slice(-2));

function validateMonth(control: FormControl): ValidationErrors | null {
	if (months.includes(control.value)) {
		return null;
	}
	return { month: true };
}

function validateYear(control: FormControl): ValidationErrors | null {
	if (years.includes(control.value)) {
		return null;
	}
	return { year: true };
}

function validateIsraeliIDControlValidator(control: FormControl): ValidationErrors | null {
	if (validateIsraeliId(control.value)) {
		return null;
	}

	return { israeliID: true };
}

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

	creditForm = this._fb.nonNullable.group({
		cardType: new FormControl<typeof AllCards[number] | null>(AllCards[0], { nonNullable: true }),
		number: new FormControl('', { validators: [Validators.required, Validators.maxLength(16), Validators.minLength(8)], nonNullable: true }),
		expiry: new FormGroup({
			month: new FormControl(months[0], { validators: [Validators.required, validateMonth], nonNullable: true }),
			year: new FormControl(years[0], { validators: [Validators.required, validateYear], nonNullable: true }),
		}),
		amount: new FormControl('', { validators: [Validators.required], nonNullable: true }),
		CVV: new FormControl('', { nonNullable: true }),
		creditCardID: new FormControl('', { nonNullable: true }),
	});

	setupCreditForm() {
		if (!this.hasParameters(this.parameters)) {
			return;
		}

		this.creditForm.reset();

		const { needsToProvideCVVAndIsraeliID } = this.parameters;

		const parameters = this.parameters as CreditParameters;

		this.cardLevels = AllCards.filter(card => parameters.cardTypes[card].allowed).reduce((acc, card) => {
			acc[card] = (parameters.cardTypes[card] as CardPropertiesAllowed).customPaymentLevels;
			return acc;
		}, {} as Record<typeof AllCards[number], PaymentLevel[]>);

		if (needsToProvideCVVAndIsraeliID) {
			this.creditForm.controls.CVV.setValidators([Validators.required, Validators.maxLength(4), Validators.minLength(3)]);
			this.creditForm.controls.creditCardID.setValidators([validateIsraeliIDControlValidator]);
		} else {
			this.creditForm.controls.CVV.clearValidators();
			this.creditForm.controls.creditCardID.clearValidators();
		}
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
