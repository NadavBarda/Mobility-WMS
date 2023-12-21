import { FormGroup, ValidationErrors, FormControl } from '@angular/forms';
import { validateIsraeliId } from 'israeli-id-helper';

export const cardsExpectedProperties = {
	mastercard: {
		length: 16,
		startsWith: '5',
	},
	visa: {
		length: 16,
		startsWith: '4',
	},
	americanExpress: {
		length: 15,
		startsWith: '3',
	},
	diners: {
		length: 14,
		startsWith: '3',
	},
	isracardDebit: {
		length: 9,
	},
	isracardDirect: {
		length: 9,
	},
};

// Credit Card Validators
export function validateCreditExpiryMonth(group: FormGroup): ValidationErrors | null {
	const month = group.get('month')?.value;
	const year = group.get('year')?.value;

	if (month < new Date().getMonth() + 1 && year === new Date().getFullYear().toString().slice(-2)) {
		return { month: true };
	}
	return null;
}

export function validateCreditCardNumber(group: FormGroup): ValidationErrors | null {
	const cardType = group.get('cardType')?.value;
	const number = group.get('number')?.value;

	const expectedLength = cardsExpectedProperties[cardType].length;
	const startsWith = cardsExpectedProperties[cardType]?.startsWith;

	if (number?.length !== expectedLength) {
		return { cardNumber: true };
	}

	if (!validateShouldStartWith(cardType, number, startsWith)) {
		return { cardNumber: true };
	}

	return null;
}

function validateShouldStartWith(cardType: string, number: string, startsWith: string) {
	if (cardType === 'isracardDebit' || cardType === 'isracardDirect') {
		return isValidIsracardNumber(number);
	}
	return number.startsWith(startsWith);
}

function isValidIsracardNumber(possibleIsracardNumber: number | string | null | undefined) {
	const strNum = String(possibleIsracardNumber);
	if (typeof possibleIsracardNumber !== 'string' && typeof possibleIsracardNumber !== 'number') {
		return false;
	}

	let sum = 0;
	for (let i = 0; i < strNum.length; i++) {
		sum += +strNum[8 - i] * (i + 1);
	}

	return sum % 11 === 0;
}

export function validateIsraeliIDControlValidator(control: FormControl): ValidationErrors | null {
	if (validateIsraeliId(control.value)) {
		return null;
	}

	return { israeliID: true };
}

// General Validators
export function ValidateArrayLength(control: FormControl): ValidationErrors {
	if (!control.value.length) {
		return { invalidArray: true };
	}
	return null;
}

export function validateThatIsNumber(control: FormControl): ValidationErrors | null {
	if (isNaN(+control.value)) {
		return { notANumber: true };
	}
	return null;
}