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

export interface OrderProduct {
  WarehouseId: string;
  Eitur: string;
  ProductId: string;
  Product_Name: string;
  totalQTY: number;
  totalpackQTY: number;
  id?: string;
  Tokef: string;
}

export interface OrderProductResponse {
  recordset: OrderProduct[];
}
