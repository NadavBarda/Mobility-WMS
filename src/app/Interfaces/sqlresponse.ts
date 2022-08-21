export interface SQLResponse<T> {
    output: {}
    recordset:[T]
    recordsets:[[T]]
    rowsAffected:[number]
}
