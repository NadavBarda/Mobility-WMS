import { ScanHistoryOriginSource } from '@interfaces/likut';
import { NewWarehouseMoveLikutRow } from '@interfaces/SQL-morning-responses';

export interface MainTableItem {
  table: 'main';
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

export interface SubTableItem extends NewWarehouseMoveLikutRow {
  table: 'sub';
  ItemStatus: '5';
}

export type WarehousePayloadItem = MainTableItem | SubTableItem | ScanTableItem;
