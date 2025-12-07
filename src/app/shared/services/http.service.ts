import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, finalize, Observable } from 'rxjs';
import { StoreService } from '@services/store.service';

export type HttpParamsType =
  | HttpParams
  | { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> };

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private http = inject(HttpClient);
  private storeService = inject(StoreService);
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
}
