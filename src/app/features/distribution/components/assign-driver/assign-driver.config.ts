import { ColumnDefinition } from 'tabulator-tables';
import { formatToIsraelDate } from '@utils/date_functions/SQL_ISO_adapter';

export const ASSIGN_DRIVER_COLUMNS: ColumnDefinition[] = [
  { title: 'מסמך', field: 'DocNum', headerSort: false, width: '14%' },
  { title: "מס' לקוח", field: 'ClientID', headerSort: false, width: '14%' },
  {
    title: 'תאריך',
    field: 'PODDate',
    headerSort: false,
    width: '14%',
    formatter: (cell: any) => formatToIsraelDate(cell.getValue()),
  },
  { title: "מס' קו", field: 'Haluka', headerSort: false, width: '10%' },
  { title: 'שם קו', field: 'Extra4', headerSort: false, width: '14%' },
  { title: 'הערה', field: 'Comment', headerSort: false },
];
