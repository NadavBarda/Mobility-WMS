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
    { title: 'מק״ט', field: 'id', width: 100 },
    { title: 'שם פריט', field: 'name', width: 200 },
    { title: 'אריזות', field: 'packageQty', width: 150 },
    { title: 'כמות', field: 'qty', width: 100 },
    { title: 'תוקף', field: 'tokef', width: 150 },
  ];

  constructor() {}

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
      .pipe(map((response) => this.mapToInventoryItems(response.recordset)));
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
        item.name?.toLowerCase().includes(lowerTerm) || item.id?.toString().includes(lowerTerm)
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

  private mapToInventoryItems(recordset: any[]): InventoryItem[] {
    return recordset.map((item) => ({
      id: item.ProductId,
      qty: item.totalQTY,
      packageQty: item.totalPackQTY,
      tokef: this.formatDate(item.tokef),
      name: item.Product_Name,
    }));
  }

  private formatDate(date: string): string {
    return new Date(date).toLocaleString('he-IL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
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
