import { Injectable, inject } from '@angular/core';
import { StoreService } from './store.service';
import { Observable } from 'rxjs';
import { HttpService } from '../shared/services/http.service';

@Injectable({
  providedIn: 'root',
})
export class ShirionService {
  private httpService = inject(HttpService);
  private _ss = inject(StoreService);

  sendShirion(agentId: string, clientId: string, email: string): Observable<any> {
    const url = `/mobil/send-shirion/${agentId}/${clientId}/${email}`;
    return this.httpService.post(url, {});
  }
}
