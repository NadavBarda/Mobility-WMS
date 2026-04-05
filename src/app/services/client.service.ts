import { inject, Injectable } from '@angular/core';
import { AllClients, Client } from '../Interfaces/SQL-morning-responses';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { lastValueFrom, map, timeout } from 'rxjs';
import { DbStores } from '../DB/db-stores.enum';

type ObligoCheckOptions = {
  client?: AllClients;
  addToCalculation?: number;
};

const CLIENT_STORE_KEY = DbStores.Clients;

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
    const idToClientMap = new Map<string, Client>();
    let totalDup = 0;
    const noCompanySymbol = '000';
    for (const client of clients) {
      if (!client.ClientId) continue;

      const compId = client.company || noCompanySymbol;
      const uniqueId = `${compId}_${client.ClientId}`;
      (client as any).UniqueId = uniqueId;

      if (idToClientMap.has(uniqueId)) {
        console.warn('duplicate client uniqueId', uniqueId);
        totalDup++;
      }
      idToClientMap.set(uniqueId, client);
    }
    const clientsToStore = Array.from(idToClientMap.values());
    console.log('totalDup', totalDup);
    console.log('total clients', clients.length);
    console.log('total clientsToStore', clientsToStore.length);

    try {
      await lastValueFrom(this.dbService.clear(CLIENT_STORE_KEY).pipe(timeout(20000)));
      if (clientsToStore.length > 0) {
        await lastValueFrom(
          this.dbService.bulkAdd(CLIENT_STORE_KEY, clientsToStore).pipe(timeout(20000))
        );
      }
      return true;
    } catch (error) {
      console.error('Error saving clients to IndexedDB:', error);
      return false;
    }
  }

  getAllClientsFromDB() {
    return this.dbService.getAll<Client>(CLIENT_STORE_KEY);
  }

  getClientFromDB(id: string, company?: number | string) {
    if (company !== undefined) {
      return this.dbService.getByKey<Client>(CLIENT_STORE_KEY, `${company}_${id}`);
    }
    // Fallback if it's already a UniqueId or if company is not provided
    return this.dbService.getByKey<Client>(CLIENT_STORE_KEY, id);
  }
}
