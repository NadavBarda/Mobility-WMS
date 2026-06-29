export type ResponseFromExpress<T> = SQLResponse<T> | SQLError;

export type SQLError = 'ConnectionError' | 'RequestError';

export interface SQLResponse<T> {
  output: {};
  recordset: T[];
  recordsets: T[][];
  rowsAffected: number[];
}

export function isSuccessResponse<T>(res: ResponseFromExpress<T>): res is SQLResponse<T> {
  return res !== undefined && res !== null && typeof res !== 'string';
}

export type SQLErrorObject = {
  err: boolean;
  msg: string;
  error: Error;
};

interface Info {
  name: string;
  handlerName: string;
  number: number;
  state: number;
  class: number;
  message: string;
  serverName: string;
  procName: string;
  lineNumber: number;
}

interface OriginalError {
  info: Info;
}

interface Info2 {
  name: string;
  handlerName: string;
  number: number;
  state: number;
  class: number;
  message: string;
  serverName: string;
  procName: string;
  lineNumber: number;
}

interface OriginalError2 {
  info: Info2;
}

interface PrecedingError {
  code: string;
  originalError: OriginalError2;
  name: string;
  number: number;
  lineNumber: number;
  state: number;
  class: number;
  serverName: string;
  procName: string;
}

interface Error {
  code: string;
  originalError: OriginalError;
  name: string;
  number: number;
  lineNumber: number;
  state: number;
  class: number;
  serverName: string;
  procName: string;
  precedingErrors: PrecedingError[];
}
