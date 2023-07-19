export interface NewReceiptBody {
	DocNum: string;
	CreateDate: Date;
	DocTotal: number;
	ClientID: string;
	AgentID: string;
	receiptArray: ReceiptArray[];
	failed?: boolean;
	ClientEmail: string;
	Company: number;
	TeudaStatus: number;
}

export interface ReceiptArray {
	Sug: number;
	CheckNum: string;
	Bank: string;
	Snif: string;
	AccountNum: string;
	PayTotal: number;
	PayDate: Date;
	PayRemark: string;
	DocRemark: string;
	HeshNum: string;
	HeshType: string;
	HexhSUm: number;
}

export interface NewReceiptBodyWithClientName extends NewReceiptBody {
	Client_Name: string;
	failed?: boolean;
}
