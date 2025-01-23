export interface BizoimClientResponse {
	CustAgentCode: string;
	AgentId: string;
	ClientId: string;
	ProductId: string;
	ItemGroupCode: string;
	GroupName: string;
	ItemDiscountGroupID: string;
	Product_Name: string;
	ItemBarcode: string;
	ItemPack: number;
	ItemVat: number;
	ItemRemark: string;
	ItemPicName: string;
	ItemOrderInList: string;
	ItemParams: number;
	ItemExtra1: string;
	ItemExtra2: string;
	ItemExtra3: string;
	ItemExtra4: string;
	ItemExtra5: string;
	ItemColor: string;
	Price: number;
	discount: number;
	SpecPrice: any;
	SpecPricediscount: any;
	Stock: number;
	ArizotPrice: number;
	ERPCreateDate: string;
	DefaultOrderBY: string;
	DocPrice: number;
	DocDiscount: number;
	DocQuantity: number;
	DocPackQuantity: number;
	DocCreateDate: string;
	DocDocNum: string;
	DocDocType: number;
	numoftimes: number;
	StopBuy: number;
	RowNum: number;
	Company: number;
	RowNumALL: number;
	Client_Name: string;
	DocTypeName: string;
	totqty?: number;
	totsum?: number;
}

type BizoimBase = {
	totqty: number;
	totsum: number;
	AgentId?: string;
};
export interface Bizoim extends BizoimBase {
	ProductId: string;
	Product_Name: string;
}

export interface BizoimClient extends BizoimBase {
	ClientId: string;
	Client_Name: string;
}

export interface BizoimConcentrated {
	ProductName: string;
	ProductId: string;
	totavg: number;
	AvgPrice: number;
	TeudaAgent?: string;
}
export interface BizoimConcentratedClients {
	Client_Name: string;
	Client_Id: string;
	totavg: number;
	AvgPrice: number;
	TeudaAgent?: string;
}

export type AgentSalesBizoimClientReponse = {
	DocDate: string;
	DocNum: string;
	doctype: number;
	DocTypeName: string;
	ClientId: string;
	Client_Name: string;
	totqty: number;
	totpackqty: number;
	totsum: number;
	itempack: number;
};
