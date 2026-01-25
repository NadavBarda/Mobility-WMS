import { inject, Injectable } from '@angular/core';
import { AllClients, Client } from '../Interfaces/SQL-morning-responses';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';

type ObligoCheckOptions = {
  client?: AllClients;
  addToCalculation?: number;
};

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

    // Check against number different than client's actual debt showing.
    // Added for Tubul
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

  setClientsInDB(clients: Client[]) {
    this.dbService.delete('clientStore', 'all_clients').subscribe(() => {
      this.dbService
        .add('clientStore', {
          id: 'all_clients',
          data: clients,
        })
        .subscribe();
    });
  }

  getAllClientsFromDB() {
    return this.dbService.getByKey('clientStore', 'all_clients');
  }
}
