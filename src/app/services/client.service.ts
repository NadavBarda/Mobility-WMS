import { inject, Injectable } from '@angular/core';
import { AllClients, Client } from '../Interfaces/SQL-morning-responses';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { lastValueFrom, map } from 'rxjs';

type ObligoCheckOptions = {
  client?: AllClients;
  addToCalculation?: number;
};

interface DBClient {
  id: string;
  data: Client | Client[];
}

const CLIENT_STORE_KEY = 'clientStore';
const ALL_CLIENTS_KEY = 'all_clients';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private _ss = inject(StoreService);
  private _likut = inject(LikutService);
  dbService = inject(NgxIndexedDBService);

  canPassObligoCheck(
    options: ObligoCheckOptions = { client: this._ss.OneClientInfo, addToCalculation: 0 }
  ): boolean {
    const client = options.client ?? this._ss.OneClientInfo;
    const addToCalculation = options.addToCalculation ?? 0;

    const shouldUseAlternativeObligoCalculation = client && 'UsedObligo' in client;
    if (!client) return false;

    return (
      client.BCO === 0 ||
      (shouldUseAlternativeObligoCalculation ? +client.UsedObligo : +client.COD + +client.COC) +
        addToCalculation +
        (+client.AddObligo || 0) <
        client.CMC
    );
  }

  getAllClientMethod() {
    if (this._likut.isMekabel) {
      return this._ss.getLikutMekabelSuppliers();
    }
    return this._ss.GetAllClients();
  }

  async setClientsInDB(clients: Client[]) {
    try {
      await lastValueFrom(this.dbService.clear(CLIENT_STORE_KEY));
      const uniqueClients = clients.map((c) => ({ id: c.ClientId, data: c }));
      await lastValueFrom(
        this.dbService.add(CLIENT_STORE_KEY, { id: ALL_CLIENTS_KEY, data: uniqueClients })
      );
      await lastValueFrom(this.dbService.bulkAdd(CLIENT_STORE_KEY, uniqueClients));
      return true;
    } catch (error) {
      console.error('Database error:', error);
      return false;
    }
  }

  getAllClientsFromDB() {
    return this.dbService
      .getByKey<{ id: number; data: Client[] }>(CLIENT_STORE_KEY, ALL_CLIENTS_KEY)
      .pipe(map((result) => result?.data ?? []));
  }

  getClientFromDB(id: string) {
    return this.dbService
      .getByKey<DBClient>(CLIENT_STORE_KEY, id)
      .pipe(map((result) => (result?.data as Client) ?? null));
  }
}
