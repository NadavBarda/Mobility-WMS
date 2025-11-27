import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StoreService } from './store.service';

@Injectable({
  providedIn: 'root',
})
export class ScaleService {
  constructor(private http: HttpClient, private _ss: StoreService) {}

  getWeight(): Observable<any> {
    return this.http.get(`${this._ss.CustomerInformation.CustServer}/mobil/likut/get-weight`);
  }
}
