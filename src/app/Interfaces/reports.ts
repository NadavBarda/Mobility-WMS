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

export type DebtSummedPerAgentAndClient = {
	AgentName: string;
	CustAgentCode: string;
	AM: number;
	AO: number;
	DSP: number;
	BCU: number;
	BCO: number;
	CPL: string;
	DocTypeName: string;
	DocType: number;
	ClientId: string;
	Client_Name: string;
	Ldt: string;
	CustCity: string;
	CustEMail?: string;
	Address: string;
	CustDiscount: number;
	CMC: number;
	Cm: string;
	COC: number;
	COD: number;
	PTN: string;
	CustVat: number;
	HM: number;
	CE1?: string;
	CE2?: string;
	CE3?: string;
	CE4?: string;
	CE5?: string;
	Hearot: string;
	Phone: string;
	company: number;
	CC: string;
};

export type TDashDocSub = {
	tn: string;
	dn: string;
	date1: string;
	qty: number;
	pack: number;
	prc: number;
	dsc: number;
};
