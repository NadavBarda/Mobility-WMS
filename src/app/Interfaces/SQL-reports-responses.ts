export interface TotalAgentPerDay {
	ag: string;
	agn: string;
	sum1: number;
	td: string;
	cm: number;
}

export interface TeudaFromAllTeudot {
	TeudaNum: string;
	TeudaType: number;
	Client_Id: string;
	TeudaCreateDate: string;
	ProductId: string;
	TeudaLineNum: number;
	ProductName: string;
	TeudaQuantity: number;
	TeudaPackQuantity: number;
	TeudaBonusQuantity: number;
	TeudaBonusPackQuantity: number;
	TeudaPrice: number;
	TeudaItemNetPrice: number;
	TeudaItemProfit: number;
	TeudaItemDiscount: number;
	TeudaItemRemark: string;
	TeudaRemark: string;
	TeudaTotalRow: number;
	TeudaTotalSumBrouto: number;
	TeudaTotalSumBeforeVat: number;
	TeudaTotalSumVat: number;
	TeudaTotalSum: number;
	TeudaProfit: number;
	TeudaSupplyDate: string;
	TeudaVat: number;
	TeudaDiscount: number;
	TeudaAgent: string;
	CartId: number;
	Client_Name: string;
	Amount: number;
	Arizot: number;
	User_Name: string;
	TeudaStatus: number;
	PrintStatus: number;
	EmailStatus: number;
	CustEmail: string;
	RecordId: number;
	TeudaNumDupFrom: string;
	TuedaErpDocNum: string;
	TeuddaErpErrMessage: string;
	TeudaRemark1: string;
	TeudaRemark2: string;
	TeudaRemark3: string;
	TeudaRemark4: string;
	TeudaRemark5: string;
	TeudaDeliveryAddr: string;
	TeudaDeliveryCity: string;
	TeudaRef: string;
	TeudaCompany: number;
	TeudaUnitPerPack: number;
	IfChangePriceOrDisc: number;
	TotalLines: number;
	PicName: string;
	Stock: number;
	Latitude: string;
	Longitude: string;
	ItemPack: number;
}

export interface TDataOneStringTeuda {
	DATAString: string;
	TeudaNum: string;
	TeudaType: number;
	AgentID: string;
	TeudaDate: string;
	Status: number;
	Client_Name: string;
	TeudaTotalSum: number;
	TotalLines: number;
	TeudaRemark: string;
	Company: number;
	TeudaNewNum: string;
	TruckNum: string;
}
