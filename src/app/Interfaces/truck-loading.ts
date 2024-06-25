export type TruckLoadingPath = 'truck-loading';
export type TruckModeStatuses = null | '0' | '1' | '2' | '3';

export interface TruckLoadingMainSQL {
	DocID: string;
	DocNum: string;
	OrderNum: string;
	LoadDate: string | null;
	LoadingStatus: TruckModeStatuses;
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
	LoadID: string | null;
	LikutDate: string | null;
	ClientName: string | null;
	Address: string | null;
	City: string | null;
	ImageName1: string | null;
	ImageName2: string | null;
	ImageName3: string | null;
	ImageName4: string | null;
	TeudaType: number | null;
	LineNum: number;
	Company?: number;
	Color?: string;
}

export interface TruckLoadingSubSQL {
	DocNum: string;
	Barcode: null | string;
	LoadingStatus: TruckModeStatuses;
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
	collected?: boolean;
}

export type TruckLoadingSubOpened = TruckLoadingSubSQL & {
	collected: boolean;
};

export type TruckLoadingDisplay = {
	teudot: Record<string, TruckLoadingMainSQL>;
	clientName: string;
	clientid: string;
	totalRow: number;
	totalTeudot: number;
	status: TruckModeStatuses;
	address: string;
	groupB?: boolean;
	groupC?: boolean;
	colorForBackground?: string;
};

export type TruckLoadingTaskDisplayWithAssignment = TruckLoadingDisplay & {
	AssignTo: string | null;
	OpenedBy: string;
	LoadDate: string;
	LineNum: number;
	Extra1?: string;
	Extra2?: string;
	Extra3?: string;
	Extra4?: string;
	Extra5?: string;
};

export type TruckLoadingFinishBody = {
	DocNum: string;
} & (TruckLoadingFinishBodyMainTable | TruckLoadingFinishBodySubTable);

type TruckLoadingFinishBodySubTable = {
	table: 'sub';
	ProductID: string;
	LoadingStatus: string;
	// Quantity: number;
	// PackQTY: number;
};

type TruckLoadingFinishBodyMainTable = {
	table: 'main';
	LoadingStatus: string;
	SignatureString: string;
	LoadDate: string;
	Haluka: string;
	LoadID: string;
	Comment: string;
	DocID: string;
	ImageName1?: string;
	ImageName2?: string;
	ImageName3?: string;
	ImageName4?: string;
};

export type TruckLoadingAssignmentTable = {
	Extra4: string;
	TotalLines: number;
};

export type TruckLoadingUsers = {
	AgentID: string;
	Admin: string;
	UserName: string;
};

export type TruckLoadingDeliveryLinesResponse = {
	UserID: string;
	Name: string;
	Extra1: string | null;
	Extra2: string | null;
};

export const TRUCK_LOADING_ROUTES = ['clients', 'password', 'tasks', 'finish', 'manage-assignment', 'assign-users-tasks'] as const;

export type TruckLoadingNavigation = {
	mode: TruckLoadingPath;
	route: typeof TRUCK_LOADING_ROUTES[number];
};

type TruckLoadingAssignmentUpdateBodyBase = { DocNum: string };

export type TruckLoadingAssignmentUpdateLineNum = TruckLoadingAssignmentUpdateBodyBase & { LineNum: number };
export type TruckLoadingAssignmentUpdateDate = TruckLoadingAssignmentUpdateBodyBase & { LoadDate: string };
export type TruckLoadingAssignmentUpdateAgent = { DocNum: string[]; AssignTo: string };
