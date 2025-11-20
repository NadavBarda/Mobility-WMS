import { ScanHistoryOriginSource } from '@interfaces/likut';

export interface WarehouseFinishData {
  name: string;
  remarks: string;
  signature: string;
}

export enum CountSetting {
  Origin = -1,
  New = 1,
}

export enum MoveStatus {
  Ready = 2,
  // other statuses...
}

export interface MainTableItem {
  table: 'main';
  moveNum: string;
  docType: number;
  moveCreatedDate: string;
  userId: string;
  warehouseId: string;
  status: number;
  printStatus: any;
  count: 1 | -1;
  clientId: string;
  signature?: string;
  remarks?: string;
}

export interface ScanTableItem {
  table: 'scans';
  DocId: string;
  PackageSug: number;
  ProductId: string;
  RowId: string;
  Tokef: string;
  PackQTY: number;
  QTY: number;
  ScanNum: number;
  ScanTime: Date;
  PackID: number;
  TeudaNum: string;
  TeudaType: 1;
  Eitur: string;
  Source: ScanHistoryOriginSource;
  OriginalBarcode: string;
}

export type WarehouseRowItem = {
  MoveId: string;
  LineNum: number;
  MoveNum?: string;
  DocType?: number;
  ProductId: string;
  Extra1: string;
  Extra2: string;
  Reference?: string;
  QTY: number;
  PackQTY: number;
  WarehouseFromID: string;
  WarehouseToID: string;
  EiturFrom: string;
  EiturTo: string;
  Count?: 1 | -1;
};

export interface SubTableItem extends WarehouseRowItem {
  table: 'sub';
  ItemStatus: '5';
}

export type WarehousePayloadItem = MainTableItem | SubTableItem | ScanTableItem;
