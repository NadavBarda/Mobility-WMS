export interface ByDate {
	Client_Name: string;
	AgentId: string;
	company: number;
	DebtCustCode: string;
	yy: number;
	mm: number;
	tothov: number;
}

export interface ByDateDisplay extends Partial<ByDate> {
	date: string;
	tothov: number;
}

export interface ByClient {
	id: string;
	name: string;
	tothov: number;
}

export interface BizoimGviaResponse {
	cm: number;
	yy1: string;
	tsum: number;
	cash: number;
}
