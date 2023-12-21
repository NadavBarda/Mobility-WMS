import { FormGroup, ValidationErrors, FormControl } from '@angular/forms';
import { validateIsraeliId } from 'israeli-id-helper';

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

	switch (cardType) {
		case 'mastercard':
			if (number.length !== 16 || !number.startsWith('5')) {
				return { cardNumber: true };
			}
			break;
		case 'visa':
			if (number.length !== 16 || !number.startsWith('4')) {
				return { cardNumber: true };
			}
			break;
		case 'isracard':
			if (!isIsracardNumberHasAndValidLength(number)) {
				return { cardNumber: true };
			}
			break;
		case 'isracard':
			if (!isIsracardNumberHasAndValidLength(number)) {
				return { cardNumber: true };
			}
			break;
		default:
			break;
	}

	return null;
}

function isIsracardNumberHasAndValidLength(possibleIsracardNumber: number | string | null | undefined) {
	const strNum = String(possibleIsracardNumber);
	if (strNum.length !== 9 || (typeof possibleIsracardNumber !== 'string' && typeof possibleIsracardNumber !== 'number')) {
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
