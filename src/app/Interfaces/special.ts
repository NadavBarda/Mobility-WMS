export type Special = {
	ID: number;
	SpecialID: number;
	Name: string;
	StartDate: Date;
	EndDate: Date;
	SpecialStatus: 0 | 1 | 2;
	ProductID: string;
	Client_Id: string;
	Stock: number;
	Company: number;
	TeudaPackQuantity: number;
	TeudaQuantity: number;
	TeudaBonusQuantity: number;
	TeudaItemNetPrice: number;
	MaxInCart: number;
	SpecialType: number;
	PriceCode: string;
	SpecialExtra1: string;
	SpecialExtra2: string;
	SpecialDescription: string;
	length?: number;
	Color?: string;
};

export interface specialPostBody extends specialPatchBodyEdit {
	StartDate: Date;

	EndDate: Date;

	ProductID: string;

	Client_Id: string;

	Company: number;

	Stock: number;

	TeudaQuantity: number;

	TeudaPackQuantity: number;

	TeudaBonusQuantity: number;

	TeudaItemNetPrice: number;

	// PriceCode: number;
	MaxInCart: number;
	Name: string;
}
export interface specialPatchBodyEdit {
	SpecialID: number;
	SpecialStatus: number;
}

export type SpecialObjectHash<T> = {
	[ID: number | string]: T;
};

export type SpecialInCartObj = {
	[key: string]: SpecialInCart;
};

export type SpecialInCart = {
	special: Special[];
	quantity: number;
};
