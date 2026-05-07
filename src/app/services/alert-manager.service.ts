import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, from, map, Observable } from 'rxjs';
import { StoreService } from './store.service';

@Injectable({
  providedIn: 'root',
})
export class AlertManagerService {
  private http = inject(HttpClient);
  private _ss = inject(StoreService);

  constructor() {}

  handleFileUpload(file: File): Observable<boolean> {
    const fd = new FormData();
    fd.append(file.name, file);

    return this.http
      .post(`${this._ss.CustomerInformation.CustServer}/mobil/new-image/alerts`, fd)
      .pipe(
        map(() => true), // If the response is successful, return true
        catchError((error) => {
          console.log(error);
          return from([false]);
        })
      );
  }
}
