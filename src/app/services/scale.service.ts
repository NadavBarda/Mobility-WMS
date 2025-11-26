import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ScaleService {
  constructor(private http: HttpClient) {}

  getWeight(): Observable<any> {
    return this.http.get('https://saada.mobilityltd.net:1050/mobil/likut/get-weight');
  }
}
