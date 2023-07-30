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

export type LikutFinishBodyNewRoutes = {
	TeudaNum: string;
	TeudaType: number;
} & (LikutFinishBodyNewRoutesMainTable | LikutFinishBodyNewRoutesSubTable);

type LikutFinishBodyNewRoutesSubTable = {
	table: 'sub';
	ProductId: string;
	LStatus: string;
	LikutQty: number;
	LikutPackQty: number;
};

type LikutFinishBodyNewRoutesMainTable = {
	table: 'main';
	LikutStatus: string;
	MelaketName: string;
	CheckerName: string;
	LikutSignature: string;
	CheckerSignature: string;
	LikutCheckDate: string;
	LikutDate: string;
	MelaketRemark: string;
	CheckerRemark: string;
	QuantitiesMatch: boolean;
};

export type LikutUsers = {
	Admin: typeof LIKUT_ADMIN_TYPES[number];
	melaketid: string;
	melaketname: string;
	pass: string;
};

export type LikutMainSQL = {
	TeudaNum: string;
	TeudaType: number;
	Client_Id: string;
	TeudaCreateDate: string;
	TeudaSupplyDate: string;
	TeudaAgent: string;
	Client_Name: string;
	User_Name: string;
	TuedaErpDocNum: string;
	Address: string;
	City: string;
	TeudaCompany: number;
	LikutStatus: LikutStatus | null;
	MelaketName: string | null;
	CheckerName: string | null;
	LikutExtra1: string | null;
	LikutExtra2: string | null;
	LikutDate: string | null;
	LikutSignature: string | null;
	CheckerSignature: string | null;
	LikutCheckDate: string | null;
	OpenedBy: string | null;
	CheckerRemark: string | null;
	MelaketRemark: string | null;
	AssignedTo: string | null;
	TotalLines: number;
	QuantitiesMatch: boolean | null;
};

export type LikutSubSQL = {
	TeudaNum: string;
	TeudaType: number;
	ProductId: string;
	TeudaLineNum: number;
	ProductName: string;
	TeudaQuantity: number;
	TeudaPackQuantity: number;
	TeudaBonusQuantity: number;
	TeudaBonusPackQuantity: number;
	TeudaItemRemark: string;
	Amount: number;
	Arizot: number;
	TeudaUnitPerPack: number;
	PicName: string;
	Stock: number;
	ItemPack: number;
	LStatus: string | null;
	LikutQty: number | null;
	Extra1: string | null;
	Extra2: string | null;
	LikutPackQty: number | null;
};

type LikutDisplayBase = { clientName: string; clientid: string; totalRow: number; totalTeudot: number; status: string };
export type LikutDisplayTeuda = LikutDisplayBase & LikutFromTeuda;
export type LikutDisplayMain = LikutDisplayBase & LikutFromLikutMain;

type LikutFromLikutMain = { teudot: Record<string, LikutMainSQL[]>; address: string; city: string; quantitiesMatch: boolean };
type LikutFromTeuda = { teudot: Record<string, LikutFromSql[]> };
