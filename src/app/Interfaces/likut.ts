import { LIKUT_ADMIN_TYPES } from '../services/likut.service';

export type LikutStatus = '0' | '1' | '2' | '3' | '4' | '6';

export interface LikutFromSql extends LikutExclusiveColumns {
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

export type LikutExclusiveColumns = {
	LikutStatus: LikutStatus;
	LikutQty: number | null;
	MelaketName: string | null;
	CheckerName: string | null;
	LikutExtra1: string | null;
	LikutExtra2: string | null;
	LikutDate: string | null;
	LikutSignature: string | null;
	CheckerSignature: string | null;
	LikutCheckDate: string | null;
	LikutPackQty: number | null;
	OpenedBy: string | null;
	OrderBy: string | null;
	MelaketRemark: string | null;
	CheckerRemark: string | null;
	AssignedTo: string | null;
};

export type LikutPatchBody = Partial<LikutExclusiveColumns> & {
	TeudaNum: string[];
};

export type LikutFinishBody = { payload: Partial<LikutExclusiveColumns>; teudanum: string; productid: string };

export type LikutUsers = {
	Admin: typeof LIKUT_ADMIN_TYPES[number];
	melaketid: string;
	melaketname: string;
	pass: string;
};
