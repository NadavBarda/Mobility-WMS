import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PodToAgentResult } from '@interfaces/pod-to-agent';
import { StoreService } from '@services/store.service';

@Injectable({
  providedIn: 'root',
})
export class PodToAgentService {
  private readonly http = inject(HttpClient);
  private readonly storeService = inject(StoreService);

  getPodByAgentId(agentId: string = 0): Observable<PodToAgentResult[]> {
    const server = this.storeService.CustomerInformation?.CustServer || '';
    return this.http
      .get<{ recordset: PodToAgentResult[] }>(`${server}/mobil/user/podtoagent/${agentId}`)
      .pipe(map((response) => response.recordset || []));
  }

  checkIfServiceAvailable() {
    const server = this.storeService.CustomerInformation?.CustServer || '';
    return this.http.get<boolean>(`${server}/mobil/user/podtoagent/0`);
  }
}
