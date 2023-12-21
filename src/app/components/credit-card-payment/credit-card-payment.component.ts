import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { combineLatest, map, of, startWith, Subject, takeUntil } from 'rxjs';
import { AllCards, CardProperties, CreditParameters, PaymentLevel } from 'src/app/Interfaces/credit-payment';
import { CreditCardService } from 'src/app/services/credit-card.service';
import { ccExpiryMonths, ccExpiryYears } from 'src/app/Utility/constants';
import { cardsExpectedProperties, validateCreditCardNumber, validateCreditExpiryMonth, validateThatIsNumber } from 'src/app/Utility/FormValidators';

type FormValues = Partial<{
	cardType: typeof AllCards[number];
	number: string;
	expiry: {
		month: string;
		year: string;
	};
	amount: number;
	CVV: string;
	creditCardID: string;
}>;

@Component({
	selector: 'app-credit-card-payment',
	templateUrl: './credit-card-payment.component.html',
	styleUrls: ['./credit-card-payment.component.scss'],
})
export class CreditCardPaymentComponent implements OnInit, OnDestroy {
	constructor(public _CC: CreditCardService, private _fb: FormBuilder) {}

	@Output() submitted = new EventEmitter();
	@Input() formValues: FormValues = {};
	@Input() isEdittingExistingCard: boolean;
	@Input() needsToSpecifyAmount: boolean;
	@Input() maxAmount?: number;

	readonly years = [...ccExpiryYears];
	readonly months = [...ccExpiryMonths];

	maskedCardNumber = '';

	form = this._fb.nonNullable.group(
		{
			cardType: new FormControl<typeof AllCards[number] | null>(this.formValues.cardType || 'mastercard', { nonNullable: true }),
			number: new FormControl(this.formValues.number || '', { validators: [Validators.required, Validators.maxLength(16), Validators.minLength(16)], nonNullable: true }),
			expiry: new FormGroup(
				{
					month: new FormControl<string>(this.formValues.expiry?.month || '', { validators: [Validators.required], nonNullable: true }),
					year: new FormControl(this.formValues.expiry?.year || '', { validators: [Validators.required], nonNullable: true }),
				},
				{ validators: [validateCreditExpiryMonth] },
			),
			amount: new FormControl(this.formValues.amount || '', { nonNullable: true }),
			CVV: new FormControl(this.formValues.CVV || '', { nonNullable: true }),
			creditCardID: new FormControl(this.formValues.creditCardID || '', { nonNullable: true }),
		},

		{ validators: [validateCreditCardNumber] },
	);

	months$ = combineLatest([
		this.form
			.get('expiry')
			?.get('year')
			?.valueChanges.pipe(startWith(new Date().getFullYear().toString().slice(-2))),
		of(this.months),
	]).pipe(
		map(([year, months]) => {
			if (year === new Date().getFullYear().toString().slice(-2)) {
				return months.filter(month => +month >= new Date().getMonth() + 1);
			}
			return months;
		}),
	);

	needsToProvideCVVAndIsraeliID = false;

	cards: { type: typeof AllCards[number]; hebrewName: string }[] = [];
	cardLevels: Record<typeof AllCards[number], PaymentLevel[]> = {} as Record<typeof AllCards[number], PaymentLevel[]>;

	destroy$ = new Subject<void>();

	ngOnInit() {
		if (this._CC.hasParameters(this._CC.parameters)) {
			const parameters = this._CC.parameters as CreditParameters;
			this.needsToProvideCVVAndIsraeliID = this._CC.parameters.needsToProvideCVVAndIsraeliID;
			this.cards = Object.entries(this._CC.parameters.cardTypes).map(([card, { hebrewName }]) => ({ type: card as typeof AllCards[number], hebrewName }));
			this.cardLevels = AllCards.filter(card => parameters.cardTypes[card]?.allowed).reduce((acc, card) => {
				acc[card] = (parameters.cardTypes[card] as CardProperties & { allowed: true }).customPaymentLevels ?? parameters.defaultPaymentLevels;
				return acc;
			}, {} as Record<typeof AllCards[number], PaymentLevel[]>);
		}

		if (this.needsToSpecifyAmount) {
			this.form.get('amount')?.setValidators([Validators.required, Validators.pattern(/^[1-9]\d*\.?\d{0,3}$/), Validators.max(this.maxAmount ?? Infinity), validateThatIsNumber]);
		}

		if (this.isEdittingExistingCard) {
			const cardNumber = this.form.get('number')?.value;
			this.maskedCardNumber = '*'.repeat(cardNumber.length - 4) + cardNumber.slice(-4);
			this.form.get('number')?.disable();
		}

		this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			if (this.form.hasError('cardNumber')) {
				this.form.controls.number.setErrors({ cardNumber: true });
			} else {
				this.form.controls.number.setErrors(null);
			}
		});

		this.form.controls.cardType.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(cardType => {
			const { length } = cardsExpectedProperties[cardType];
			this.form.controls.number.setValidators([Validators.required, Validators.maxLength(16), Validators.minLength(length)]);
		});

		combineLatest([this.months$, this.form.get('expiry')?.get('month')?.valueChanges])
			.pipe(takeUntil(this.destroy$))
			.subscribe(([months, month]) => {
				if (!months.includes(month)) {
					this.form.get('expiry')?.get('month')?.setValue(months[0]);
				}
			});
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleCancel() {
		this.submitted.emit({ status: 'cancel' });
	}

	handleSubmit() {
		console.log('form valid:', this.form.valid);
		if (this.form.invalid) {
			console.log(this.form.errors);
			this.form.markAllAsTouched();
			return;
		}
		this.submitted.emit({ status: 'ok', value: this.form.value });
	}

	getErrorMessage(controlName: keyof typeof this.form.value) {
		const control = this.form.get(controlName);
		if (!control.errors) return '';
		switch (controlName) {
			case 'amount':
				if (control.errors['required']) return 'שדה חובה';
				if (control.errors['pattern']) return 'ערך לא תקין';
				if (control.errors['max']) return 'לא ניתן להזין סכום גבוה מסך כל החוב';

				break;

			case 'number':
				if (control.errors['required']) return 'שדה חובה';
				if (control.errors['minlength']) return 'מספר כרטיס אשראי לא תקין';
				if (control.errors['cardNumber']) return 'כרטיס אשראי לא תקין';
				break;

			default:
				break;
		}
		return '';
	}
}
