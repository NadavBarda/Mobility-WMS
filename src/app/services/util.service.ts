import { Injectable } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Alert } from '../Interfaces/alerts';
import { StoreService } from '../services/store.service';

export type formatAsDateOptions = { isTrueISO?: boolean; onlyTime?: boolean };

export enum Time {
	minuteInMilliseconds = 60000, // 1000 * 60
	hour = minuteInMilliseconds * 60,
}

export enum Password {
	bypassBlockedClient = 1,
	generateLoginPassword = 2,
}

@Injectable({
	providedIn: 'root',
})
export class UtilService {
	constructor(private _ss: StoreService) {}

	sortArr = [true];

	// create new regex instance, since reusing the same one can lead to false negatives
	problematicCharactersRegex = () => new RegExp(/[&%,'"\/\\<>=*]/g);

	sortWithIndex(valueToSortBy: string, i: number, arrayToSort: any[]) {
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

	testProblematicCharacters(str: string): boolean {
		return this.problematicCharactersRegex().test(str);
	}

	removeProblematicCharacters(str: string): string {
		// Remove problematic characters for SQL JSON extraction. Used to sanitize user input.
		return str.replace(this.problematicCharactersRegex(), '');
	}

	// generate unique password PIN, with agent, company, custnum, action, and date - as seeds
	async getPasswordPIN(options?: { AgentID?: string; CompanyNumber?: string; company?: number; action?: number; length?: number }): Promise<string> {
		const AgentID = options.AgentID || '';
		const CompanyNumber = options.CompanyNumber || '';
		const company = options.company || '';
		const action = options.action || '';
		const length = options.length || 4;
		const inputStr = AgentID + CompanyNumber + company + new Date().toISOString().slice(0, 10) + action;

		// Calculate a hash value using SHA-256 algorithm
		const msgUint8 = new TextEncoder().encode(inputStr);
		// only available in https.
		// direct memory manipulation, gotta be careful
		const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
		const hashArray = Array.from(new Uint8Array(hashBuffer));
		const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

		const pin = parseInt(hashHex.slice(0, length), 16);

		return pin.toString().padStart(6, '0');
	}

	switchOppositeRoundBrackets(str: string) {
		const regex = /\)([^()]+)\(/g;
		return str.replace(regex, match => match[match.length - 1] + match.slice(1, match.length - 1) + match[0]);
	}

	translateDateForServer(date: string | Date): Date {
		if (isNaN(+new Date(date))) {
			throw Error('invalid date was supplied');
		}

		return new Date(new Date(date).getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds);
	}

	formatAsDate(
		value: string | number | Date,
		options: formatAsDateOptions = {
			isTrueISO: false,
			onlyTime: false,
		},
	): string {
		const timeZone = options.isTrueISO ? 'Asia/Jerusalem' : 'UTC';

		const intlOptions: Intl.DateTimeFormatOptions = options.onlyTime
			? { timeZone, hour: 'numeric', minute: 'numeric', second: 'numeric' }
			: { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' };

		return new Intl.DateTimeFormat('en-gb', intlOptions).format(new Date(value));
	}

	// yaron doesn't want to see shekel signs, so keep as is
	formatAsNormalNumber(input: string | number, group = true): string {
		return Intl.NumberFormat('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: group }).format(+input);
	}

	// alertJoinedArrayContent<T = Alert>(arr: T[], block = false, property?: keyof T) {
	// 	console.log(arr);
	// 	const propName = (property || 'Msg') as keyof T;
	// 	alert(arr.map(al => al[propName]).join());

	// 	if (block) {
	// 		history.back();
	// 	}
	// }

	returnIDBObjectForWhereClause(): { ClientId: string; Company: number; DocType: number } {
		return { ClientId: this._ss.OneClientInfo.ClientId, Company: this._ss.OneClientInfo.company, DocType: this._ss.DocType };
	}

	pipeASubjectDestoryer<T>(observable: Observable<T>, destroyer: Subject<void>) {
		return observable.pipe(takeUntil(destroyer));
	}

	reloadPage() {
		location.reload();
	}
}

export type ExcelObject = { data: any[]; headers?: string[]; filename: string; extension: 'csv' | 'xlsx' };

export class EmptyPromise extends Promise<void> {}

export class CustomMap<K extends string, V> {
	private data: Record<K, V> = {} as Record<K, V>;
	private size: number = 0;

	set(key: K, value: V): void {
		if (!this.has(key)) {
			this.size++;
		}
		this.data[key] = value;
	}

	get(key: K): V | undefined {
		return this.data[key];
	}

	delete(key: K): void {
		if (this.has(key)) {
			this.size--;
			delete this.data[key];
		}
	}

	has(key: K): boolean {
		return this.data.hasOwnProperty(key);
	}

	isEmpty(): boolean {
		return this.size === 0;
	}
}
