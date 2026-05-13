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

  handleFileUpload(file: File, id: number): Observable<boolean> {
    const fd = new FormData();
    const { name, ...rest } = file;
    const renamedFile = new File([file], id + '.jpg', { type: file.type });

    fd.append('file', renamedFile);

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

  checkImageAlertSupport(): Observable<boolean> {
    return this.http
      .post(`${this._ss.CustomerInformation.CustServer}/mobil/new-image/alerts`, null)
      .pipe(
        map(() => true),
        catchError((error) => {
          if (error.status === 404) return from([false]);
          else return from([true]);
        })
      );
  }
}
