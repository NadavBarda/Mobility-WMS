import { Injectable } from '@angular/core';
import { AllDocTypes, DocTypesNumToName } from '../Interfaces/SQL-morning-responses';

@Injectable({
	providedIn: 'root',
})
export class DoctypeService {
	private doctypeNamesRecord: Record<number, string> = {};
	private doctypesPerClient: Record<string, number[]> = {};

	constructor() {}

	buildDoctypeNamesRecord(doctypes: AllDocTypes[]): void {
		if (!Object.keys(this.doctypesPerClient).length) {
			this.buildDoctypeNamesAndDoctypesPerClient(doctypes);
			return;
		}
		this.doctypeNamesRecord = doctypes.reduce((acc, doctype) => {
			acc[doctype.DocType] = doctype.DocName;
			return acc;
		}, {});
	}

	buildDoctypesPerClient(doctypes: AllDocTypes[]): void {
		if (!Object.keys(this.doctypeNamesRecord).length) {
			this.buildDoctypeNamesAndDoctypesPerClient(doctypes);
			return;
		}
		this.doctypesPerClient = doctypes.reduce((acc, doctype) => {
			acc[doctype.ClientID] ||= [];
			acc[doctype.ClientID].push(doctype.DocType);
			return acc;
		}, {});
	}

	buildDoctypeNamesAndDoctypesPerClient(doctypes: AllDocTypes[]): void {
		for (const doctype of doctypes) {
			this.doctypeNamesRecord[doctype.DocType] = doctype.DocName;
			this.doctypesPerClient[doctype.ClientID] ||= [];
			this.doctypesPerClient[doctype.ClientID].push(doctype.DocType);
		}
	}

	getDoctypesPerClient(clientId: string): DocTypesNumToName[] {
		return this.doctypesPerClient[clientId].map(doctype => ({ DocType: doctype, DocTypeName: this.doctypeNamesRecord[doctype] }));
	}

	getDoctypeName(doctypeId: number): string {
		return this.doctypeNamesRecord[doctypeId];
	}

	setDoctypeName(doctypeId: number, doctypeName: string): void {
		this.doctypeNamesRecord[doctypeId] = doctypeName;
	}

	resetDoctypeNames(): void {
		this.doctypeNamesRecord = {};
	}

	getAllDoctypeNames(doctypes: number[]): { doctype: number; name: string }[] {
		return doctypes.map(doctype => ({ doctype, name: this.getDoctypeName(doctype) }));
	}
}
