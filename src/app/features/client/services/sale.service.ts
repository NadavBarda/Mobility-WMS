import { inject, Injectable } from '@angular/core';
import { StoreService } from '@services/store.service';
import { HttpService } from 'src/app/shared/services/http.service';
import { DexieDbService } from 'src/app/shared/services/db/dexie-db.service';
import { firstValueFrom, Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { DbStores } from 'src/app/DB/db-stores.enum';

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
  dbService = inject(DexieDbService);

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
    const groupedData = this.groupRecordsByClient(mivzaAll);
    try {
      await firstValueFrom(this.dbService.clear(DbStores.ClientMivzas).pipe(timeout(20000)));
      if (groupedData.length > 0) {
        await firstValueFrom(
          this.dbService.bulkAdd(DbStores.ClientMivzas, groupedData).pipe(timeout(20000))
        );
      }
    } catch (err) {
      console.error('mivza-all error:', err);
    }
  }

  getClientMivzaFromDB(idOrUniqueId: string, company?: number | string): Observable<MivzaRecord[]> {
    const key = company !== undefined ? `${company}_${idOrUniqueId}` : idOrUniqueId;
    return this.dbService
      .getByKey<{ UniqueId: string; clientId: string; records: MivzaRecord[] }>(
        DbStores.ClientMivzas,
        key
      )
      .pipe(
        map((res) => (res ? res.records : [])),
        catchError(() => of([]))
      );
  }

  private groupRecordsByClient(records: MivzaRecord[]) {
    const map = new Map<string, MivzaRecord[]>();

    records.forEach((rec) => {
      const compId = rec.company || '000';
      const uniqueId = `${compId}_${rec.ClientID}`;
      const list = map.get(uniqueId) || [];
      list.push(rec);
      map.set(uniqueId, list);
    });

    return Array.from(map, ([uniqueId, records]) => ({
      UniqueId: uniqueId,
      clientId: records[0].ClientID,
      records,
    }));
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
