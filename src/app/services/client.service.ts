import { inject, Injectable } from '@angular/core';
import { AllClients, Client } from '../Interfaces/SQL-morning-responses';
import { LikutService } from './likut.service';
import { StoreService } from './store.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { lastValueFrom, map } from 'rxjs';
import { AlertService } from './alert.service';

type ObligoCheckOptions = {
  client?: AllClients;
  addToCalculation?: number;
};

const CLIENT_STORE_KEY = 'clientStore';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private _ss = inject(StoreService);
  private _likut = inject(LikutService);
  dbService = inject(NgxIndexedDBService);
  alertService = inject(AlertService);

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
      await lastValueFrom(this.dbService.bulkAdd(CLIENT_STORE_KEY, clients));
      return true;
    } catch (error: any) {
      console.error('Database error in setClientsInDB:', error);
      if (error && error.toString().includes('objectStore does not exists')) {
        await this.alertService.customConfirmAlertWithoutBackdropClose([
          'שגיאת מסד נתונים מקומי.',
          'המערכת תרענן את העמוד כעת כדי לתקן את הבעיה.',
        ]);
        window.location.reload();
      }
      return false;
    }
  }

  getAllClientsFromDB() {
    return this.dbService.getAll<Client>(CLIENT_STORE_KEY);
  }

  getClientFromDB(id: string) {
    return this.dbService.getByKey<Client>(CLIENT_STORE_KEY, id);
  }
}
