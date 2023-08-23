type Product = {
	IC: string;
	qt: number;
	discount: number;
	company: number;
	Stock: number;
	Product_Name: string;
	ProductId: string;
	BP: number;
	BD: number;
	BS: number;
	BM: number;
	ItemBarcode: string;
	IGC: string;
	IDGR: string;
	ItemPack: number;
	ItemPicName: string;
	MinPrice: number;
	Price: number;
	RE: string;
	BB: number;
	ItemExtra1: string;
	ItemExtra2?: number | string;
	ItemExtra3?: number | string;
	ItemExtra4?: number | string;
	ItemExtra5?: number | string;
	PKD: number;
	CPP: number;
	NetPrice: number;
	IsMainProduct?: 0 | 1;
};

export interface GetAllPricesAll {
	IC: string;
	qt: number;
	ClientId: string;
	NumOfTimes: number;
	DocPrice: number;
	DocDiscount: number;
	docquantity: number;
	discount: number;
	company: number;
	Stock: number;
	Product_Name: string;
	ProductId: string;
	BP: number;
	BD: number;
	BS: number;
	SpecByLevel: number;
	IDGR: string;
	BM: number;
	ItemBarcode: string;
	IGC: string;
	ItemPack: number;
	ItemPicName: string;
	MinPrice: number;
	Price: number;
	RE: string;
	BB: number;
	ItemExtra1: string;
	ItemExtra2: string;
	ItemExtra3: string;
	ItemExtra4: string;
	ItemExtra5: string;
	PKD: number;
	CPP: number;
	NetPrice: number;
	DocNetPrice: number;
	DocCreateDateDisplay: string;
}

export interface AllDocTypes {
	CheckMinPrice: number;
	NoObligoCheck: number;
	OpenBodd: number;
	MustCustRem1: number;
	MustCustRem2: number;
	MustCustRem3: number;
	MustCustRem4: number;
	AgentID: string;
	ClientID: string;
	DocType: number;
	DocName: string;
	IsShrion: number;
	Company: number;
	Show: number;
}

export interface AllProducts extends Product {}

export interface AllProductsPricess {
	ClientId: string;
	dsc: number;
	cm: number;
	it: string;
	mn: number;
	prof: number;
	prc: number;
	Price: number;
}

export interface ShirionProducts extends Product {
	ClientId: string;
	NumOfTimes: number;
	DocPrice: number;
	DocDiscount: number;
	docquantity: number;
	DocCreateDateDisplay: string;
}

export interface AllDebts {
	AgentId: string;
	DebtCustCode: string;
	DebtDocNum: string;
	DebtDocType: number;
	DebtDocCreateDate: string;
	DebtDocToPayDate: string;
	DebtDocTotal: number;
	DebtDocOpenToPay: number;
	DebtRemark: string;
	DebtColor: string;
	Company: number;
	DocTypeName: string;
}

export interface AllProductsLikut {
	ProductId: string;
	ItemGroupCode: string;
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
	Stock: number;
	ArizotPrice: number;
	ERPCreateDate: string;
	DefaultOrderBY: string;
	ItemCompany: number;
	RowNumber: number;
}
export interface StockOriginal {
	StockWareHouse: string;
	StockItemCode: string;
	Stock: number;
	StockOrder: number;
	StockBatch: string;
	StockOpen: number;
	Level: number;
}

export interface AllClients {
	AM: number;
	AO: number;
	DSP: number;
	BCU: number;
	BCO: number;
	CPL: string;
	DocTypeName: string;
	DocType: number;
	ClientId: string;
	Client_Name: string;
	Ldt?: any;
	CustCity: string;
	Address: string;
	CustDiscount: number;
	CMC: number;
	Cm: string;
	COC: number;
	COD: number;
	PTN: string;
	CustVat: number;
	HM: number;
	CE1: string;
	CE2: string;
	CE3: string;
	CE4: string;
	CE5: string;
	Hearot: string;
	Phone: string;
	company: number;
	CC: string;
	CustEMail?: string;
	CustEmail?: string;
	CustMobile?: string;
	AddObligo?: number;
	Failed?: boolean;
	Azmana?: string;
	Ahzara?: string;
	Azaha?: string;
}

export interface ProductGroups {
	GroupId: string;
	GroupName: string;
	company: number;
}

export type ConcentratedProducts = {
	AgentID: string;
	company: number;
	MainProductID: string;
	ProductID: string;
	ItemColor: string;
	ItemSize: string;
};
