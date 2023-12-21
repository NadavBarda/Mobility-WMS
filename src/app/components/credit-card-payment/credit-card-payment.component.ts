import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AllCards } from 'src/app/Interfaces/credit-payment';
import { CreditCardService } from 'src/app/services/credit-card.service';
import { ccExpiryMonths, ccExpiryYears } from 'src/app/Utility/constants';
import { validateCreditCardNumber, validateCreditExpiryMonth } from 'src/app/Utility/FormValidators';

@Component({
	selector: 'app-credit-card-payment',
	templateUrl: './credit-card-payment.component.html',
	styleUrls: ['./credit-card-payment.component.scss'],
})
export class CreditCardPaymentComponent implements OnInit {
	constructor(public _CC: CreditCardService, private _fb: FormBuilder) {}

	@Output() submitted = new EventEmitter();
	@Input() formValues: typeof this._CC.creditForm.value = {};
	@Input() isEdittingExistingCard: boolean;
	@Input() needsToSpecifyAmount: boolean;

	readonly years = [...ccExpiryYears];
	readonly months = [...ccExpiryMonths];

	maskedCardNumber = '';

	form = this._fb.nonNullable.group({
		cardType: new FormControl<typeof AllCards[number] | null>(this.formValues.cardType || 'mastercard', { nonNullable: true }),
		number: new FormControl(this.formValues.number || '', { validators: [Validators.required, Validators.maxLength(16), Validators.minLength(9)], nonNullable: true }),
		expiry: new FormGroup(
			{
				month: new FormControl<string>(this.formValues.expiry?.month || '', { validators: [Validators.required, validateCreditExpiryMonth], nonNullable: true }),
				year: new FormControl(this.formValues.expiry?.year || this.years[0], { validators: [Validators.required], nonNullable: true }),
			},
			{ validators: [validateCreditCardNumber] },
		),
		amount: new FormControl(this.formValues.amount || '', { validators: [Validators.required], nonNullable: true }),
		CVV: new FormControl(this.formValues.CVV || '', { nonNullable: true }),
		creditCardID: new FormControl(this.formValues.creditCardID || '', { nonNullable: true }),
	});

	needsToProvideCVVAndIsraeliID = false;

	cards: { type: typeof AllCards[number]; hebrewName: string }[] = [];

	ngOnInit() {
		if (this._CC.hasParameters(this._CC.parameters)) {
			this.needsToProvideCVVAndIsraeliID = this._CC.parameters.needsToProvideCVVAndIsraeliID;
			if (this.needsToProvideCVVAndIsraeliID) console.log('hello');
			else console.log('goodbye');
			this.cards = Object.entries(this._CC.parameters.cardTypes).map(([card, { hebrewName }]) => ({ type: card as typeof AllCards[number], hebrewName }));
		}

		if (this.isEdittingExistingCard) {
			const cardNumber = this.form.get('number')?.value;
			this.maskedCardNumber = '*'.repeat(cardNumber.length - 4) + cardNumber.slice(-4);
			this.form.get('number')?.disable();
		}
	}

	handleSubmit() {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		this.submitted.emit(this.form.value);
	}
}
