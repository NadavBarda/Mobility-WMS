import { Platform } from '@angular/cdk/platform';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, finalize, Observable } from 'rxjs';
import { StoreService } from '@services/store.service';

import { saveAs } from 'file-saver';

export type HttpParamsType =
  | HttpParams
  | { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> };

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private http = inject(HttpClient);
  private storeService = inject(StoreService);
  private platform = inject(Platform);

  public loading$ = new BehaviorSubject<boolean>(false);
  private baseUrl = this.storeService.CustomerInformation.CustServer;

  get<T>(url: string, params: HttpParamsType = {}): Observable<T> {
    this.loading$.next(true);
    return this.http
      .get<T>(this.baseUrl + url, { params })
      .pipe(finalize(() => this.loading$.next(false)));
  }

  post<T>(
    url: string,
    body: any,
    options: {
      params?: HttpParamsType;
    } = {}
  ): Observable<T> {
    this.loading$.next(true);
    return this.http
      .post<T>(this.baseUrl + url, body, options)
      .pipe(finalize(() => this.loading$.next(false)));
  }

  put<T>(
    url: string,
    body: any,
    options: {
      params?: HttpParamsType;
    } = {}
  ): Observable<T> {
    this.loading$.next(true);
    return this.http
      .put<T>(this.baseUrl + url, body, options)
      .pipe(finalize(() => this.loading$.next(false)));
  }

  delete<T>(url: string, params: HttpParamsType = {}): Observable<T> {
    this.loading$.next(true);
    return this.http
      .delete<T>(this.baseUrl + url, { params })
      .pipe(finalize(() => this.loading$.next(false)));
  }

  downloadImg(url: string) {
    this.http.get(url, { responseType: 'blob' }).subscribe(async (val) => {
      const fileName = url.split('/').pop() || 'download.jpg';
      const isAndroidWebView = this.platform.ANDROID && navigator.userAgent.includes('wv');

      if (isAndroidWebView && navigator.share) {
        try {
          const file = new File([val], fileName, { type: val.type });
          await navigator.share({
            files: [file],
          });
          return;
        } catch (error) {
          console.error('Share failed', error);
          saveAs(val, fileName);
        }
      } else {
        saveAs(val, fileName);
      }
    });
  }
}
