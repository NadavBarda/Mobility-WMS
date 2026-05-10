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

    // Use 'file' as the key, and pass the file object.
    // The browser will handle the filename automatically.
    fd.append('file', file);

    return this.http
      .post(`${this._ss.CustomerInformation.CustServer}/mobil/new-image/alerts`, fd)
      .pipe(
        map(() => true),
        catchError((error) => {
          console.error('Upload error:', error);
          return from([false]);
        })
      );
  }
}
