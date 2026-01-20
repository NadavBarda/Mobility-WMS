import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { StoreService } from '@services/store.service';
import { HttpService } from 'src/app/shared/services/http.service';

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
  online = window.navigator.onLine;
  storeService = inject(StoreService);
  httpService = inject(HttpService);

  clientToMivza = new Map<string, MivzaRecord[]>();

  getMivzaAll() {
    if (this.online && this.storeService.AgentIdConnected) {
      const url = `/mobil/user/mivza-all/${this.storeService.AgentIdConnected}`;
      this.httpService.get<MivzaAllResponse>(url).subscribe({
        next: (res) => this.storeToIndex(res.recordset),
        error: (err) => console.error('mivza-all error:', err),
      });
    }
  }

  private storeToIndex(mivzaAll: MivzaRecord[]) {
    this.buildMap(mivzaAll);
  }

  private buildMap(mivzaAll: MivzaRecord[]) {
    this.clientToMivza.clear();
    mivzaAll.forEach((mivza) => {
      if (!this.clientToMivza.has(mivza.ClientID)) {
        this.clientToMivza.set(mivza.ClientID, []);
      }
      this.clientToMivza.get(mivza.ClientID)!.push(mivza);
    });
  }
}
