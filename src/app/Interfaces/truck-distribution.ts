export type TruckDistributionMainSQL = {
	DocID: string;
	DocNum: string;
	OrderNum: string;
	LoadDate: string | null;
	PODStatus: null | '0' | '1';
	AssignTo: string | null;
	SignatureString: string | null;
	PDFfile: string | null;
	Haluka: string | null;
	Extra1: string | null;
	Extra2: string | null;
	Extra3: string | null;
	Extra4: string | null;
	Extra5: string | null;
	ClientID: string;
	Comment: string | null;
	OpenedBy: string | null;
	RowsNum: string;
	PODID: string | null;
	PODDate: string | null;
	ClientName: string | null;
	Address: string | null;
	City: string | null;
	ImageName: string | null;
	Phone: string | null;
};

export type TruckDistributionSubSQL = {
	DocNum: string;
	Barcode: null | string;
	PODStatus: null | '0' | '1';
	ProductID: null | string;
	Quantity: null | number;
	PackQTY: null | number;
	Extra1: null | string;
	Extra2: null | string;
	Extra3: null | string;
	Extra4: null | string;
	Extra5: null | string;
	ProductName: null | string;
	LineNum: null | string;
	DocID: null | string;
	PODQuantity: number | null;
	PODPackQTY: number | null;
	collected?: boolean;
};

export type TruckDistributionSubOpened = TruckDistributionSubSQL & {
	collected: boolean;
};

export type TruckDistributionDisplay = {
	teudot: Record<string, TruckDistributionMainSQL>;
	clientName: string;
	clientid: string;
	totalRow: number;
	totalTeudot: number;
	status: string;
	address: string;
	phone: string;
};

export type TruckDistributionFinishBody = {
	DocNum: string;
} & (TruckDistributionFinishBodyMainTable | TruckDistributionFinishBodySubTable);

type TruckDistributionFinishBodySubTable = {
	table: 'sub';
	ProductID: string;
	PODStatus: string;
	PODQuantity: number;
	PODPackQTY: number;
};

type TruckDistributionFinishBodyMainTable = {
	table: 'main';
	PODStatus: string;
	SignatureString: string;
	PODDate: string;
	// Haluka: string;
	PODID: string;
	ImageName: string;
	Comment: string;
	DocID: string;
};

export type TruckDistributionAssignmentTable = {
	Extra4: string;
	TotalLines: number;
};

export type TruckDistributionUsers = {
	AgentID: string;
	Admin: string;
	UserName: string;
};

export type TruckDistributionDeliveryLinesResponse = {
	UserID: string;
	Name: string;
	Extra1: string | null;
	Extra2: string | null;
};
