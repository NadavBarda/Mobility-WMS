import { ScanHistoryOriginSource } from './likut';

export type LikutSfiraMainSQL = {
	ID: number;
	DocType: string;
	WarehouseID: string;
	AgentID: string;
	CreateStart: Date;
	CreateFinish: Date;
	Status: string;
};

export type LikutSfiraSubSQL = {
	ID: number;
	SfiraID: number;
	ProductID: string;
	LikutQty: number;
	LikutPackQty: number;
	Eitur: string;
	LineNum: number;
};

export type LikutSfiraScansSQL = {
	SfiraID: number;
	RowId: string | null;
	ProductId: string | null;
	ScanNum: number | null;
	ScanTime: Date | null;
	QTY: number | null;
	Tokef: Date | null;
	PackID: number | null;
	PackQTY: number | null;
	PackageSug: number | null;
	Count: number | null;
	Eitur: string | null;
	Source: ScanHistoryOriginSource | null;
	OriginalBarcode: string | null;
};

export type LikutSfiraMainPayload = Omit<LikutSfiraMainSQL, 'ID' | 'CreateFinish' | 'DocType' | 'Status'> & { table: 'main' };
export type LikutSfiraSubPayload = Omit<LikutSfiraSubSQL, 'ID' | 'SfiraID'> & { table: 'sub' };
export type LikutSfiraScansPayload = Omit<LikutSfiraScansSQL, 'SfiraID' | 'TeudaType'> & { table: 'scans' };

export type LikutSfiraPayload = LikutSfiraMainPayload | LikutSfiraSubPayload | LikutSfiraScansPayload;
