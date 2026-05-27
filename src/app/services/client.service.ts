import { inject, Injectable } from '@angular/core';
import { AllClients, Client } from '../Interfaces/SQL-morning-responses';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';
import { DexieDbService } from '../shared/services/db/dexie-db.service';
import { lastValueFrom, timeout } from 'rxjs';
import { DbStores } from '../DB/db-stores.enum';

type ObligoCheckOptions = {
  client?: AllClients;
  addToCalculation?: number;
};

const CLIENT_STORE_KEY = DbStores.Clients;
const NO_COMPANY_SYMBOL = '000';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private _ss = inject(StoreService);
  private _likut = inject(LikutService);
  private dbService = inject(DexieDbService);

  canPassObligoCheck(
    options: ObligoCheckOptions = { client: this._ss.OneClientInfo, addToCalculation: 0 }
  ): boolean {
    const client = options.client ?? this._ss.OneClientInfo;
    const addToCalculation = options.addToCalculation ?? 0;

    if (!client) return false;

    if (client.BCO === 0) return true;

    const usedAmount =
      'UsedObligo' in client ? Number(client.UsedObligo) : Number(client.COD) + Number(client.COC);

    const additionalObligo = Number(client.AddObligo) || 0;
    const totalObligo = usedAmount + additionalObligo + addToCalculation;

    return totalObligo < client.CMC;
  }

  getAllClientMethod() {
    if (this._likut.isMekabel) {
      return this._ss.getLikutMekabelSuppliers();
    }
    return this._ss.GetAllClients();
  }

  async setClientsInDB(clients: Client[]) {
    const idToClientMap = new Map<string, Client>();
    for (const client of clients) {
      if (!client.ClientId) continue;

      const compId = client.company || NO_COMPANY_SYMBOL;
      const uniqueId = `${compId}_${client.ClientId}`;
      (client as any).UniqueId = uniqueId;

      if (idToClientMap.has(uniqueId)) {
        console.warn('duplicate client uniqueId', uniqueId);
      }
      idToClientMap.set(uniqueId, client);
    }
    const clientsToStore = Array.from(idToClientMap.values());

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
    const uniqueId = `${company || NO_COMPANY_SYMBOL}_${id}`;
    return this.dbService.getByKey<Client>(CLIENT_STORE_KEY, uniqueId);
  }
}
