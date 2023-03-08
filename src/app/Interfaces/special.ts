export type Special = {
	ID: number;
	SpecialID: number;
	Name: string;
	StartDate: Date;
	EndDate: Date;
	SpecialStatus: number;
	ProductID: string;
	Client_Id: string;
	Stock: number;
	Company: number;
	TeudaPackQuantity: number;
	TeudaQuantity: number;
	TeudaBonusQuantity: number;
	TeudaItemNetPrice: number;
	MaxInCart: number;
	PriceCode: string;
	length?:number;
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
}

export interface specialPatchBodyEdit {
	SpecialID: number;
	Name: string;
	SpecialStatus: number;
	MaxInCart: number;

}


export type SpecialObjectHash<T> = {
	[ID: number | string]: T;
};
