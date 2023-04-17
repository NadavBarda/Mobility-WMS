import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class UtilService {
	constructor() {}

	sortArr = [true];

	// sort(valueToSortBy: string, arrayToSort: any[]) {
	// 	// Morph array to get sorted by value provided
	// 	const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };
	// 	let bool: boolean, i: number;

	// 	switch (valueToSortBy) {
	// 		case 'tot':
	// 		case 'Tot':
	// 		case 'total':
	// 		case 'tsum':
	// 		case 'DocPrice':
	// 		case 'pr':
	// 		case 'sum1':
	// 		case 'itn':
	// 			i = 0;
	// 			break;
	// 		case 'currentYearGoal':
	// 		case 'dn':
	// 		case 'pn':
	// 		case 'cn':
	// 		case 'DocItemName':
	// 		case 'agn':
	// 		case 'it':
	// 			i = 1;
	// 			break;
	// 		case 'growthPercentage':
	// 		case 'dd':
	// 		case 'prc':
	// 		case 'DocQuantity':
	// 		case 'qt':
	// 			i = 2;
	// 			break;
	// 		case 'ltot':
	// 		case 'Ltot':
	// 		case 'lastYearTotal':
	// 		case 'qu':
	// 		case 'DocPackQuantity':
	// 		case 'pk':
	// 			i = 3;
	// 			break;
	// 		case 'ahuz':
	// 		case 'Ahuz':
	// 		case 'advancementPercentage':
	// 		case 'ds':
	// 		case 'td':
	// 		case 'DocDiscount':
	// 		case 'tn':
	// 		case 'unt':
	// 			i = 4;
	// 			break;
	// 		case 'cm':
	// 			i = 5;
	// 			break;
	// 		case 'ag':
	// 		case 'AgentCode':
	// 		case 'mm':
	// 		case 'MM':
	// 		case 'DocItemCode':
	// 		case 'Cl':
	// 		case 'cl':
	// 		case 'DocTotalRow':
	// 			i = 6;
	// 			break;

	// 		default:
	// 			console.log('I should never return');
	// 			return;
	// 	}

	// 	bool = this.sortArr[i];
	// 	this.sortArr = this.sortArr.map(_ => false);

	// 	this.sortArr[0] = bool;

	// 	if (bool) {
	// 		arrayToSort.sort((a, b) => new Intl.Collator('he', opt).compare(b[valueToSortBy], a[valueToSortBy]));
	// 	} else {
	// 		arrayToSort.sort((a, b) => new Intl.Collator('he', opt).compare(a[valueToSortBy], b[valueToSortBy]));
	// 	}

	// 	this.sortArr[i] = !bool;
	// }

	sortWithIndex(valueToSortBy: string, i:number, arrayToSort: any[]) {
		// Morph array to get sorted by value provided
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };
		let bool: boolean;

		bool = this.sortArr[i];
		this.sortArr = this.sortArr.map(_ => false);

		this.sortArr[0] = bool;

		if (bool) {
			arrayToSort.sort((a, b) => new Intl.Collator('he', opt).compare(b[valueToSortBy], a[valueToSortBy]));
		} else {
			arrayToSort.sort((a, b) => new Intl.Collator('he', opt).compare(a[valueToSortBy], b[valueToSortBy]));
		}

		this.sortArr[i] = !bool;
	}

	reduceArrayToNumber(arr: any[], propertyName: string): number {
		return arr.reduce((p, c) => p + (c[propertyName] || 0), 0);
	}

	removeProblematicCharacters(str: string): string {
		// Remove problematic characters for SQL JSON extraction. Used to sanitize user input.
		return str.replace(/[&%,"\/\\<>=*]/g, '');
	}

	async getPasswordPIN(AgentID: string, CompanyNumber: string, company: number, action: number): Promise<string> {
		// Convert date to UTC YYYYMMDD format
		const dateStr = new Date().toISOString().slice(0, 10);

		// Combine variables into a single string
		const inputStr = AgentID + CompanyNumber + company.toString() + dateStr + action;

		// Calculate a hash value using SHA-256 algorithm
		const msgUint8 = new TextEncoder().encode(inputStr);
		const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
		const hashArray = Array.from(new Uint8Array(hashBuffer));
		const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

		// Extract first 4 digits from the hash value
		const pin = parseInt(hashHex.slice(0, 4), 16);

		// Return the pin as a string with leading zeros
		return pin.toString().padStart(6, '0');
	}

	switchOppositeRoundBrackets(str:string){
		const regex = /\)([^()]+)\(/g;
		return str.replace(regex, (match) =>   match[match.length - 1] + match.slice( 1, match.length-1) + match[0]);
	}
}
