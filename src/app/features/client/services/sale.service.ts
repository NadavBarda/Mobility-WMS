import { inject, Injectable } from '@angular/core';
import { StoreService } from '@services/store.service';
import { HttpService } from 'src/app/shared/services/http.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { firstValueFrom, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AlertService } from 'src/app/services/alert.service';

export interface MivzaRecord {
  AgentID: string;
  BonusActive: boolean;
  BonusGet: number;
  ClientID: string;
  DiscountActive: boolean;
  DiscountGet: number;
  FromQty: number;
  ItemCode: string;
  Level: number;
  NetPriceGet: number;
  PriceActive: boolean;
  PriceGet: number;
  ToQty: number;
  company: number;
}

export interface MivzaAllResponse {
  recordset: MivzaRecord[];
}

@Injectable({
  providedIn: 'root',
})
export class SaleService {
  storeService = inject(StoreService);
  httpService = inject(HttpService);
  dbService = inject(NgxIndexedDBService);
  alertService = inject(AlertService);

  clientToMivza = new Map<string, MivzaRecord[]>();

  get isOnline(): boolean {
    return window.navigator.onLine;
  }

  getMivzaAll() {
    if (this.isOnline && this.storeService.AgentIdConnected) {
      const url = `/mobil/user/mivza-all/${this.storeService.AgentIdConnected}`;
      this.httpService.get<MivzaAllResponse>(url).subscribe({
        next: (res) => this.storeToIndex(res.recordset),
        error: (err) => console.error('mivza-all error:', err),
      });
    }
  }

  private async storeToIndex(mivzaAll: MivzaRecord[]) {
    try {
      const groupedData = this.groupRecordsByClient(mivzaAll);

      await firstValueFrom(this.dbService.clear('clientMivzaStore'));
      await firstValueFrom(this.dbService.bulkAdd('clientMivzaStore', groupedData));

      console.log('--- DB DEBUG: Mivza stored in DB ---');
    } catch (error: any) {
      console.error('Database error in storeToIndex:', error);
      if (error && error.toString().includes('objectStore does not exists')) {
        await this.alertService.customConfirmAlertWithoutBackdropClose([
          'שגיאת מסד נתונים מקומי.',
          'המערכת תרענן את העמוד כעת כדי לתקן את הבעיה.',
        ]);
        window.location.reload();
      }
    }
  }

  getClientMivzaFromDB(clientId: string): Observable<MivzaRecord[]> {
    return this.dbService
      .getByKey<{ clientId: string; records: MivzaRecord[] }>('clientMivzaStore', clientId)
      .pipe(
        map((res) => (res ? res.records : [])),
        catchError(() => of([]))
      );
  }

  private groupRecordsByClient(records: MivzaRecord[]) {
    const map = new Map<string, MivzaRecord[]>();

    records.forEach((rec) => {
      const list = map.get(rec.ClientID) || [];
      list.push(rec);
      map.set(rec.ClientID, list);
    });

    return Array.from(map, ([clientId, records]) => ({ clientId, records }));
  }

  public loadSale(res: MivzaRecord[]) {
    this.storeService.MivzaA = res.map((item) => {
      return {
        ...item,
        ItemCode: item.ItemCode.toString().toLowerCase(),
      };
    });
  }
}
