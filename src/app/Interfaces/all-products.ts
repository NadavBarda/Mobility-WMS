export interface AllProducts {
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
	PKD: number;
	CPP: number;
	NetPrice: number;
}

export interface Product extends AllProducts {
	ChangeDiscount?: number;
	ChangePrice?: number;
	ShowPrice?: number;
	ItemExtra2?: number | string;
	ItemExtra3?: number | string;
	ItemExtra4?: number | string;
	ItemExtra5?: number | string;
	DocNetPrice: number | string;
	passedCustGroup?: boolean;
	SpecialID?: number;
	dontTouchPriceOrDiscount?: boolean;
	PermPrice?: number;
	DocDiscount?: number;
}

// new product interface
export interface Product2 extends Product {
	basePrice?: number;
	basePriceInputted?: number;
	netPrice?: number;
	netPriceInputted?: number;
	baseDiscount?: number;
	baseDiscountInputted?: number;
	state: Set<Base> | Set<Stateful>;
}

type Base = 'base';
type Stateful = 'price' | 'net' | 'discount' | 'bonus';

export interface AllOrder {
	Stock: number;
	ProductId: string;
	Product_Name: string;
	Price: number;
	ItemBarcode: string;
	ItemPack: number;
	ItemPicName: string;
	BD: number;
	BP: number;
	BM: number;
	MinPrice: number;
	qt: number;
	BS: number;
	PKD: number;
	CPP: number;
	TeudaQuantity: number;
	TeudaPackQuantity: number;
	TeudaBonusQuantity: number;
	TeudaBonusPackQuantity: number;
	YehidotPrice: number;
	ChangePrice: number;
	ChangeDiscount: number;
	IfChangePriceOrDisc: number;
	ArizotPrice: number;
	TeudaItemRemark: string;
	TeudaRemark: string;
	Ptve: string;
	Duplicate: string;
	DuplicateOrder: string;
	PermPrice: number;
	PriceInInput: number;
	StatusInsertItem: string;
	TeudaNum?: string;
	TeudaCreateDate?: string;
	TeudaTotalRow?: number;
	CPPTotalRow?: number;
	dontTouchPriceOrDiscount?: boolean;
	basePrice?: number;
	basePriceInputted?: number;
}
export interface AllOrderOverwrites extends Partial<AllOrder> {}

// Product State In All Order - Translations
// Not fully implemented
export enum OrderState {
	noChangeToProduct = 0,
	changedPrice = 1,
	changedDiscount = 2,
	changedBothDiscountAndPrice = 3,
}
