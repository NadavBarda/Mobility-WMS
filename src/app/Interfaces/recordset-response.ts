export interface RecordsetResponse<T> {
  recordsets: T[][];
  recordset: T[];
  output: any;
  rowsAffected: number[];
  query: string;
  parameters: any[];
  finalQuery: string;
}
