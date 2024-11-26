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
	Sug: TReceiptArraySug;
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
// TODO map values to enum
export type TReceiptArraySug = 1 | 2 | 3 | 4;

export type TReceiptSQLResponse = {
	DocNum: string;
	DocType: number;
	CreateDate: Date;
	DocTotal: number;
	ClientID: string;
	Sug: TReceiptArraySug;
	CheckNum: string;
	Bank: string;
	Snif: string;
	AccountNum: string;
	PayTotal: number;
	PayDate: Date;
	PayRemark: string;
	DocRemark: string;
	DocNewNum: string;
	AgentID: string;
	HeshNum: string;
	HeshType: string;
	HexhSUm: number;
	TeudaStatus: number;
};

export interface NewReceiptBodyWithClientName extends NewReceiptBody {
	Client_Name: string;
	failed?: boolean;
}
