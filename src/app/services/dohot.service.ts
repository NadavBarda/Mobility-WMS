import { inject, Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ClientService } from './client.service';
import { StoreService } from './store.service';
import { decompress } from 'lz-string';
import { Client } from '@interfaces/SQL-morning-responses';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DohotService {
  private clientService = inject(ClientService);
  private storeService = inject(StoreService);

  dohotLekohotHovotControl = new FormControl<{ AgentID: string; UserName: string }[]>([]);
  dohotLekohotHovotStyle: 'row' | 'summed' =
    (localStorage.getItem('dohotLekohotHovotStyle') as 'row' | 'summed') || 'summed';
  constructor() {}

  resetAll() {
    this.dohotLekohotHovotControl.reset([]);
  }

  changeStyle() {
    this.dohotLekohotHovotStyle = this.dohotLekohotHovotStyle === 'row' ? 'summed' : 'row';
    localStorage.setItem('dohotLekohotHovotStyle', this.dohotLekohotHovotStyle);
  }

  // public initClient() {
  //   const ls = localStorage.getItem('AllClients');
  //   if (!ls) return null;
  //   const allClients = JSON.parse(decompress(ls)) as Client[];
  //   return allClients.find((client) => client.ClientId === this.storeService.AgentIdConnected);
  // }

  public async initClientFromDB() {
    const activeCompany =
      this.storeService.OneClientInfo?.company || this.storeService.CompanyNum || 1;
    return await firstValueFrom(
      this.clientService.getClientFromDB(this.storeService.AgentIdConnected, activeCompany)
    );
  }
}
