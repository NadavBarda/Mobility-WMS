import { KanbanAssignmentComponent } from '../components/kanban-assignment/kanban-assignment.component';
import { LikutClientsComponent } from '../components/likut-clients/likut-clients.component';
import { LikutFinishComponent } from '../components/likut-finish/likut-finish.component';
import { LikutReportsComponent } from '../components/likut-reports/likut-reports.component';
import { LikutTaskComponent } from '../components/likut-task/likut-task.component';
import { MapDistributionComponent } from '../components/map-distribution/map-distribution.component';
import { ReportTableComponent } from '../components/report-table/report-table.component';
import { TruckDistributionDriversComponent } from '../components/truck-distribution-drivers/truck-distribution-drivers.component';
import { TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES } from '../services/truck-loading.service';
import { TruckModeStatuses } from './truck-loading';

export type TruckDistributionPath = 'truck-distribution';

export type TruckDistributionAgentSpread = 'wrap' | 'multiselect';

export type TruckDistributionMainSQL = {
  DocID: string;
  DocNum: string;
  OrderNum: string;
  LoadDate: string | null;
  PODStatus: TruckModeStatuses;
  AssignTo: string | null;
  SignatureString: string | null;
  OrgPDF: string | null;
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
  Coordinates: string | null;
  TeudaType: number | null;
  LineNum: number | null;
  reference?: string;
  Company?: number;
  Color?: string;
  TypeofDoc?: string;
  ExtraSum?: number;
};

export type TruckDistributionNotFulfilled = {
  DocNum: string;
  DocTypeName: string;
  ClientName: string;
  AssignTo: string;
  LoadDate: string;
  OrgPDF: string | null;
  ClientID: string;
};

export type TruckDistributionPODSupplied = {
  DocNum: string;
  DocTypeName: string;
  ClientName: string;
  AssignTo: string;
  PODDate: string;
  RowsNum: string;
  PDFfile: string;
  OrgPDF: string;
  Color: string;
  Comment: string;
  CompanyName?: string;
};

export type TruckDistributionSubSQL = {
  DocNum: string;
  Barcode: null | string;
  PODStatus: TruckModeStatuses;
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

export type TruckDistributionSavedTask = {
  main: TruckDistributionMainSQL;
  sub: TruckDistributionSubSQL[];
};

export type TruckDistributionSubOpened = TruckDistributionSubSQL & {
  collected: boolean;
};

export type TruckDistributionTaskDisplay = {
  teudot: Record<string, TruckDistributionMainSQL>;
  clientName: string;
  clientid: string;
  status: TruckModeStatuses;
  address: string;
  taskID: string;
  totalTeudot: number;
  groupB?: boolean;
  groupC?: boolean;
  colorForBackground?: string;
  typeofDoc?: string;
};

export type TruckDistributionExtra5Array = {
  DocNum: string;
  Extra5: string;
};
export type TruckDistributionTaskDisplayExtended = TruckDistributionTaskDisplay & {
  totalRow: number;
  phone: string;
  storageKey?: string;
  extra5Array?: TruckDistributionExtra5Array[];
  isSending?: boolean;
  sendingSuccess?: boolean;
  date: string;
  // TeudaType: number;
};

export type TruckDistributionFinishBody = {
  DocNum: string;
} & (TruckDistributionFinishBodyMainTable | TruckDistributionFinishBodySubTable);

type TruckDistributionFinishBodySubTable = {
  table: 'sub';
  ProductID: string;
  PODStatus: TruckModeStatuses;
  PODQuantity: number;
  PODPackQTY: number;
};

type TruckDistributionFinishBodyMainTable = {
  table: 'main';
  PODStatus: TruckModeStatuses;
  SignatureString: string;
  PODDate: string;
  // Haluka: string;
  Extra1?: string;
  Extra2?: string;
  Extra3?: string;
  Extra4?: string;
  Extra5?: string;
  PODID: string;
  ImageName1: string;
  ImageName2: string;
  ImageName3: string;
  ImageName4: string;
  Comment: string;
  DocID: string;
  Coordinates?: string;
};

type TruckDistributionAssignmentUpdateBodyBase = { DocNum: string };

export type TruckDistributionAssignmentUpdateLineNum = TruckDistributionAssignmentUpdateBodyBase & {
  LineNum: number;
};
export type TruckDistributionAssignmentUpdateDate = TruckDistributionAssignmentUpdateBodyBase & {
  PODDate: string;
};
export type TruckDistributionAssignmentUpdateAgent = { DocNum: string[]; AssignTo: string };

export type TruckDistributionAssignmentTable = {
  Extra4: string;
  TotalLines: number;
};

export type TruckDistributionUsers = {
  AgentID: string;
  Admin: typeof TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES[number];
  UserName: string;
  Password?: string;
  DeliveryLine?: string | null;
  CarNum?: string | null;
};

export type TruckDistributionDeliveryLinesResponse = {
  UserID: string;
  Name: string;
  Extra1: string | null;
  Extra2: string | null;
};
export type TruckDistributionExtraNumbers = 'Extra1' | 'Extra2' | 'Extra3' | 'Extra4' | 'Extra5';
export type TruckDistributionExtrasResponse = {
  EName: TruckDistributionExtraNumbers;
  HebName: string;
  MustFill: 0 | 1;
  DisplayInMap: '0' | '1';
};

export type StoredDistributionTask = {
  sub: TruckDistributionSubSQL[];
  main: TruckDistributionTaskDisplayExtended;
  finishOptions?: { signature: string; remarks: string; Coordinates?: string };
};

export type StoredDistributionTaskIDB = StoredDistributionTask & { storageKey: string };

export type TruckDistributionTaskDisplayWithAssignment = TruckDistributionTaskDisplay & {
  AssignTo: string | null;
  OpenedBy: string;
  PODDate: string;
  LineNum: number;
  totalLines: number;
  Extra1?: string;
  Extra2?: string;
  Extra3?: string;
  Extra4?: string;
  Extra5?: string;
  remark?: string;
  ExtraSum?: number;
};

export const TRUCK_DISTRIBUTION_ROUTES = [
  'clients',
  'password',
  'tasks',
  'finish',
  'manage-assignment',
  'assign-users-tasks',
  'distribution-map',
  'manage-not-fulfilled',
  'manage-not-fulfilled-only-agent',
  'manage-supplied',
  'manage-returns',
  'manage-drivers',
] as const;

export const TRUCK_DISTRIBUTION_COMPONENTS = [
  LikutClientsComponent,
  LikutTaskComponent,
  LikutFinishComponent,
  LikutReportsComponent,
  KanbanAssignmentComponent,
  MapDistributionComponent,
  TruckDistributionDriversComponent,
] as const;

export type TruckDistributionNavigation = {
  mode: TruckDistributionPath;
  route: typeof TRUCK_DISTRIBUTION_ROUTES[number];
};

export const TRUCK_DISTRIBUTION_STORAGE_KEYS = ['PODMain', 'PODSub'] as const;
export type TruckDistributionStorageKeys = typeof TRUCK_DISTRIBUTION_STORAGE_KEYS[number];

export type ImageStored = {
  taskIdentifier: string;
  imageFile: File[];
  uploaded: boolean;
};

export type TruckDistributionStored = {
  PODMain: TruckDistributionMainSQL[];
  PODSub: TruckDistributionSubSQL[];
  lastUpdated: string;
};

export type PDFTextOptions = {
  text: string;
  left?: number;
  top: number;
  id: string;
  size?: number;
  right?: number;
  page?: 0 | 1;
};

export type TruckDistributionNewTaskFormValues = {
  client: string;
  date: string;
  agent: string;
  remarks: string;
};

export type TruckDistributionNewTaskBody = {
  DocID: TruckDistributionMainSQL['DocID'];
  DocNum: TruckDistributionMainSQL['DocNum'];
  AssignTo: TruckDistributionMainSQL['AssignTo'];
  TeudaType: TruckDistributionMainSQL['TeudaType'];
  ClientName: TruckDistributionMainSQL['ClientName'];
  ClientID: TruckDistributionMainSQL['ClientID'];
  Address: TruckDistributionMainSQL['Address'];
  City: TruckDistributionMainSQL['City'];
  PODStatus: TruckDistributionMainSQL['PODStatus'];
  PODDate: TruckDistributionMainSQL['PODDate'];
  // optionals
  LoadDate?: TruckDistributionMainSQL['LoadDate'];
  Comment?: TruckDistributionMainSQL['Comment'];
  OrgPDF?: TruckDistributionMainSQL['OrgPDF'];
  Extra1?: TruckDistributionMainSQL['Extra1'];
  reference?: TruckDistributionMainSQL['reference'];
  Company?: TruckDistributionMainSQL['Company'];
};

export type TruckDistributionManageReturnResponse = {
  ID: string;
  DocID: string;
  DocType: string;
  DocNum: string;
  LineNum: string;
  Barcode: string;
  PODStatus: string;
  ProductID: string;
  Quantity: number;
  PackQTY: number;
  Extra1: string | null;
  Extra2: string | null;
  Extra3: string | null;
  Extra4: string | null;
  Extra5: string | null;
  ProductName: string;
  PicName: string;
  PODQuantity: number;
  PODPackQTY: number;
  Company: number | null;
  reference: string | null;
  PODDate: string;
  TeudaType: number;
  Comment: string;
  Hotem: string;
  Nahag: string;
  RQTY: number;
  RPackQTY: number;
  ClientID: string;
  ClientName: string;
  OrgPDF: string;
  DocTypeName: string;
};

export type TruckDistributionAssignmentDeletePayload = {
  DocNum: string[];
  remark?: string;
};

export type DeliveryLine = {
  LineID: string;
  LineName: string;
};

export interface TruckUsersResponse {
  recordset: TruckDistributionUsers[];
}

export interface Car {
  CarId: string;
  CarNum: string;
  Extra1: any;
  Extra2: any;
  Haluka: any;
  CarTon: number;
  Sug: any;
}
