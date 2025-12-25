import { inject, Injectable } from '@angular/core';
import { InventoryItem, InventoryItemResponse } from '@interfaces/likut/likut-inventory';
import { HttpService } from 'src/app/shared/services/http.service';
import { BehaviorSubject, finalize, map } from 'rxjs';
import { ExcelService } from '@services/excel.service';

@Injectable({
  providedIn: 'root',
})
export class InventoryDashboardService {
  private httpService = inject(HttpService);
  private excelService = inject(ExcelService);

  private inventoryItems: InventoryItem[] = [];
  public filteredItems$ = new BehaviorSubject<InventoryItem[]>([]);

  columnNames: any[] = [
    {
      title: 'מחסן',
      field: 'WarehouseId',
      hozAlign: 'center',
      headerHozAlign: 'center',
      editor: 'input',
      headerFilter: 'list',
      headerFilterParams: { valuesLookup: true, clearable: true },
    },
    { title: 'מק״ט', field: 'ProductId', hozAlign: 'center', headerHozAlign: 'center' },

    {
      title: 'שם פריט',
      field: 'Product_Name',
      hozAlign: 'right',
      headerHozAlign: 'center',
    },
    {
      title: 'אריזות',
      field: 'totalPackQTY',
      hozAlign: 'center',
      headerHozAlign: 'center',
      formatter: (cell: any) => this.numberFormatter(cell),
    },
    {
      title: 'כמות',
      field: 'totalQTY',
      hozAlign: 'center',
      headerHozAlign: 'center',
      formatter: (cell: any) => this.numberFormatter(cell),
    },
    {
      title: 'תוקף',
      field: 'tokef',
      hozAlign: 'center',
      headerHozAlign: 'center',
      formatter: (cell: any) => this.dateFormatter(cell),
    },
    { title: 'לקוח', field: 'ClientId', hozAlign: 'center', headerHozAlign: 'center' },
  ];

  loadInventory() {
    this.httpService.loading$.next(true);
    this.fetchInventoryData()
      .pipe(finalize(() => this.httpService.loading$.next(false)))
      .subscribe({
        next: (items) => this.updateState(items),
        error: (err) => console.error('Failed to load inventory', err),
      });
  }

  private fetchInventoryData() {
    return this.httpService
      .get<InventoryItemResponse>('/mobil/likut/inventory')

      .pipe(map((response) => response.recordset));
  }

  private updateState(items: InventoryItem[]) {
    this.inventoryItems = items;
    this.filteredItems$.next(items);
  }

  search(term: string) {
    if (!term) {
      this.filteredItems$.next(this.inventoryItems);
      return;
    }

    const lowerTerm = term.toLowerCase();
    const filtered = this.inventoryItems.filter(
      (item) =>
        item.Product_Name?.toLowerCase().includes(lowerTerm) ||
        item.ProductId?.toString().includes(lowerTerm)
    );
    this.filteredItems$.next(filtered);
  }

  exportExcel() {
    const dataToExport = this.getExcelData();
    this.excelService.downloadCustomExcel(dataToExport, {
      filename: 'דו״ח מלאי',
      sheetName: 'מלאי',
    });
  }

  private dateFormatter(cell: any) {
    const val = cell.getValue();
    if (!val) return '';
    const d = new Date(val);
    if (isNaN(d.getTime())) return '';

    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');

    return `${day}.${month}.${year} ${hours}:${minutes}`;
  }

  private numberFormatter(cell: any) {
    const val = cell.getValue();
    if (typeof val === 'number') {
      return '\u200E' + val.toLocaleString('he-IL', { maximumFractionDigits: 2 });
    }
    return val;
  }

  private getExcelData() {
    const sourceData = this.filteredItems$.value;
    return sourceData.map((item) => {
      const newItem: any = {};
      this.columnNames.forEach((col) => {
        newItem[col.title] = item[col.field as keyof InventoryItem];
      });
      return newItem;
    });
  }
}
