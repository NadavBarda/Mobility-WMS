import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { LikutService } from '@services/likut.service';

export interface ActionData {
  DocId: string;
  RowId: string;
  ProductId: string;
  ScanNum: number;
  ScanTime: string;
  QTY: number;
  Tokef: string;
  PackID: string;
  PackQTY: number;
  OriginalBarcode: string;
  Count: 1 | -1;
  TuedaErpDocNum: string;
}

@Injectable({
  providedIn: 'root',
})
export class SearchByProductService {
  private likutService = inject(LikutService);

  public loading$ = new BehaviorSubject<boolean>(false);
  public results$ = new BehaviorSubject<any[]>([]);
  public columnNames$ = new BehaviorSubject<any[]>([]);

  public searchParams = {
    ProductId: '',
    start: '',
    end: '',
  };

  headerTranslations: Record<string, string> = {
    DocId: 'הזמנה',
    RowId: 'שורה',
    ScanNum: 'סריקה',
    ScanTime: 'זמן סריקה',
    QTY: 'כמות',
    Tokef: 'תוקף',
    PackID: 'זיהוי אריזה',
    PackQTY: 'אריזות',
    OriginalBarcode: 'סריקה',
    TuedaErpDocNum: 'אסמכתא',
    Count: 'פעולה',
  };

  formatDate(value: string): string {
    if (!value) return '';
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) return value;
      const dd = String(date.getDate()).padStart(2, '0');
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const yyyy = date.getFullYear();
      return `${dd}-${mm}-${yyyy}`;
    } catch (e) {
      return value;
    }
  }
  formatAction(value: 1 | -1): string {
    return value === 1 ? 'כניסה' : 'יציאה';
  }

  buildColumns(data: any[]): any[] {
    if (!data || data.length === 0) return [];
    const keys = Object.keys(data[0]);
    return keys
      .filter((key) => !!this.headerTranslations[key])
      .map((key) => {
        const colDef: any = {
          title: this.headerTranslations[key],
          field: key,
          headerSort: true,
        };

        if (key === 'Tokef') {
          colDef.formatter = (cell: any) => this.formatDate(cell.getValue());
        }
        if (key === 'Count') {
          colDef.formatter = (cell: any) => this.formatAction(cell.getValue());
        }
        return colDef;
      });
  }

  fetchResults(productId: string, start: string, end: string): void {
    this.searchParams.ProductId = productId;
    this.searchParams.start = start;
    this.searchParams.end = end;

    this.loading$.next(true);
    this.likutService.searchByProduct(productId, start, end).subscribe({
      next: (res: any) => {
        const data = res.recordset || res || [];
        this.results$.next(data);
        this.columnNames$.next(this.buildColumns(data));
        this.loading$.next(false);
      },
      error: (err) => {
        console.error('Failed to fetch search results', err);
        this.results$.next([]);
        this.columnNames$.next([]);
        this.loading$.next(false);
      },
    });
  }
}
