export interface Invoices {
	company: number;
	DocCustCode: string;
	DocDocNum: string;
	DocDocType: number;
	DocName: string;
	DocCreateDate: string;
	DocItemCode: string;
	DocLineNum: number;
	DocItemName: string;
	DocQuantity: number;
	DocPackQuantity: number;
	DocPrice: number;
	DocDiscount: number;
	DocItemRemark: string;
	DocRemark: string;
	DocTotalRow: number;
	DocTotalSum: number;
	DocTotalSumVat: number;
	DocSupplyDate: string;
	DocOrderBy: number;
	ClientId: string;
	Client_Name: string;
	AgentID: string;
	AgentName: string;
}

export interface InvoicesDisplay {
	ID: string;
	Invoice: Invoices[];
	date: string;
	sum: number;
	agent: string;
	agentname: string;
}

export interface InvoicesDisplay2 extends InvoicesDisplay {
	clientID: string;
	clientName: string;
	totalSum: number;
	invoiceID: string;
	invoiceType: number;
	invoiceTypeName: string;
}
