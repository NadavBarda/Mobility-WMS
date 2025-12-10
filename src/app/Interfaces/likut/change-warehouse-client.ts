export interface WarehouseClientResponse {
  recordset: WarehouseClient[];
}

export interface WarehouseClient {
  ID: number;
  MoveNum: string;
  DocType: number;
  MoveCreateDate: string;
  UserID: string;
  WarehouseID: string;
  Status: string;
  PrintStatus: string;
  Count: number;
  ClientId: string;
}
