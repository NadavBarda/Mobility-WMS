type BelowStock = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Product {
    IC: string;
    qt: number;
    discount: number;
    company: number;
    Stock: number;
    Product_Name: string;
    ProductId: string;
    BP: number;
    BD: number;
    BS: BelowStock;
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
    ItemExtra2?: string;
    ItemExtra3?: string;
    ItemExtra4?: string;
    ItemExtra5?: string;
    PKD: number;
    CPP: number;
    NetPrice: number;
    NumOfTimes: number;
    DocNetPrice: number;
    DocPrice: number;
    DocDiscount: number;
    docquantity: number;
    present: {
        icon: boolean;
        showContent: boolean;
    };
    TeudaQuantity: number;
    TeudaPackQuantity: number;
    TeudaBonusQuantity: number;
    ChangePrice: number;
    ChangeDiscount: number;
    TeudaTotalRow: number;
    Heara: string;
    ShowPrice: number;
    Product_NameFilterd: string;
    ProductIdFilterd: string;
}
