export interface InventoryItem {
  WarehouseId: string;
  ProductId: string;
  totalQTY: number;
  totalPackQTY: number;
  tokef: string;
  Product_Name: string;
  ClientId: string;
}

export interface InventoryItemResponse {
  recordset: InventoryItem[];
}

export interface TableColumn {
  title: string;
  field: string;
  width?: number; // Optional width
  formatter?: string | ((cell: any) => any); // Optional formatter
  cellClick?: (e: any, cell: any) => void; // Optional click handler
}
