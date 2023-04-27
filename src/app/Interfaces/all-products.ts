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
