export interface Receipt {
	Docnumber: string;
	ClientID: string;
	tftal: number;
	CheqNumber: string;
	BankNumber: string;
	Branch: string;
	BankAccNum: string;
	DocDate: string;
	ValueDate: string;
	SuF: number;
	Remark: string;
	Sug: number;
	AgentID: string;
	company: number;
}

export type ReceiptForGvia = Receipt & {
	orgagent: string;
	ignorecalcbizua: '0' | '1';
};
