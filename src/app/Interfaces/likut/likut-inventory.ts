export interface InventoryItemRaw {
  ProductId: string;
  totalQTY: number;
  totalPackQTY: number;
  tokef: string;
  Product_Name: string;
}

export interface InventoryItem {
  id: string;
  qty: number;
  packageQty: number;
  tokef: string;
  name: string;
}

export interface InventoryItemResponse {
  recordset: InventoryItemRaw[];
}

export interface TableColumn {
  title: string;
  field: string;
  width?: number; // Optional width
  formatter?: string | ((cell: any) => any); // Optional formatter
  cellClick?: (e: any, cell: any) => void; // Optional click handler
}
