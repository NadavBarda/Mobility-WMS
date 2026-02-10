import { ColumnDefinition } from 'tabulator-tables';
import { formatToIsraelDate } from '@utils/date_functions/SQL_ISO_adapter';

export const ASSIGN_DRIVER_COLUMNS: ColumnDefinition[] = [
  { title: 'מסמך', field: 'DocNum', headerSort: false },
  { title: 'לקוח', field: 'ClientID', headerSort: false },
  {
    title: 'תאריך',
    field: 'PODDate',
    sorter: 'datetime',
    headerSort: true,
    formatter: (cell: any) => formatToIsraelDate(cell.getValue()),
  },
  { title: 'חלוקה', field: 'Haluka', headerSort: false },
  { title: 'הערה', field: 'Comment', headerSort: false },
  { title: 'Extra4', field: 'Extra4', headerSort: false },
];
