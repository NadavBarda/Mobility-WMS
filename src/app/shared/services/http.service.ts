import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { BehaviorSubject, catchError, finalize, Observable, throwError } from 'rxjs';
import { StoreService } from '@services/store.service';
import { AlertService } from '@services/alert.service';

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
  private alertService = inject(AlertService);

  public loading$ = new BehaviorSubject<boolean>(false);
  private baseUrl = this.storeService.CustomerInformation.CustServer;

  get<T>(url: string, params: HttpParamsType = {}): Observable<T> {
    const fullUrl = this.baseUrl + url;
    this.loading$.next(true);
    return this.http.get<T>(fullUrl, { params }).pipe(
      catchError(this.handleError.bind(this)),
      finalize(() => this.loading$.next(false))
    );
  }

  post<T>(
    url: string,
    body: any,
    options: {
      params?: HttpParamsType;
    } = {}
  ): Observable<T> {
    this.loading$.next(true);
    return this.http.post<T>(this.baseUrl + url, body, options).pipe(
      catchError(this.handleError.bind(this)),
      finalize(() => this.loading$.next(false))
    );
  }

  put<T>(
    url: string,
    body: any,
    options: {
      params?: HttpParamsType;
    } = {}
  ): Observable<T> {
    this.loading$.next(true);
    return this.http.put<T>(this.baseUrl + url, body, options).pipe(
      catchError(this.handleError.bind(this)),
      finalize(() => this.loading$.next(false))
    );
  }

  patch<T>(
    url: string,
    body: any,
    options: {
      params?: HttpParamsType;
    } = {}
  ): Observable<T> {
    this.loading$.next(true);
    return this.http.patch<T>(this.baseUrl + url, body, options).pipe(
      catchError(this.handleError.bind(this)),
      finalize(() => this.loading$.next(false))
    );
  }

  delete<T>(url: string, params: HttpParamsType = {}): Observable<T> {
    this.loading$.next(true);
    return this.http.delete<T>(this.baseUrl + url, { params }).pipe(
      catchError(this.handleError.bind(this)),
      finalize(() => this.loading$.next(false))
    );
  }

  private handleError(error: any) {
    let errorMessage = 'אירעה שגיאה בתקשורת עם השרת';

    if (error instanceof HttpErrorResponse) {
      if (error.error && typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
    } else if (typeof error === 'string') {
      errorMessage = error;
    }

    this.alertService.customAlert(errorMessage);
    return throwError(() => error);
  }

  downloadImg(url: string, fileName?: string) {
    console.log(fileName);

    this.http.get(url, { responseType: 'blob' }).subscribe(async (val) => {
      const finalName = fileName ? fileName + '.jpg' : url.split('/').pop() || 'download.jpg';
      saveAs(val, finalName);
    });
  }
}
