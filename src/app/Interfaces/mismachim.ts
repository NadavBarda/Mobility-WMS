export interface Mismachim {
	AgentId: string;
	Client_Name: string;
	dtorder: Date;
	DocRemark: string;
	DocCustCode: string;
	DocDocNum: string;
	DocDocType: number;
	DocCreateDate: string;
	DocTotalSum: number;
	DocTotalSumVat: number;
	DocSupplyDate: Date;
	Company: number;
	DocTypeName: string;
}

export interface MismachimEach extends Mismachim {
	DocLineNum: number;
	DocItemCode: string;
	DocItemName: string;
	DocQuantity: number;
	DocPackQuantity: number;
	DocPrice: number;
	DocDiscount: number;
	DocTotalRow: number;
	DocItemRemark: string;
	DocOrderBy: number;
	DocPicName: string;
	ItemPack?: number;
}
