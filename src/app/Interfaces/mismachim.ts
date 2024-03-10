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

export type MismachimEachDuplicateResponse = {
	AgentId: string;
	TeudaNum: string;
	TeudaType: number;
	TeudaCreateDate: string;
	Client_Id: string;
	Company: number;
	ProductId: string;
	Product_Name: string;
	Stock: number;
	Price: number;
	Discount: number;
	TotalQty: number;
	NetPrice: number;
	TeudaQuantity: number;
	TeudaPackQuantity: number;
	ItemPack: number;
	TeudaBonusQuantity: number;
	ItemBarcode: string;
	ChangePrice: number;
	ItemPicName: string;
	BD: number;
	BM: number;
	BS: number;
	BP: number;
	MinPrice: number;
	qt: number;
	PKD: string;
	CPP: number;
	PriceInInput: number;
	PermPrice: number;
};
