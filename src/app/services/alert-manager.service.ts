import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';
import { StoreService } from './store.service';

@Injectable({
  providedIn: 'root',
})
export class AlertManagerService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(StoreService);

  // Centralized API path
  private get uploadUrl(): string {
    const server = this.store.CustomerInformation.CustServer;
    return `${server}/mobil/new-image/alerts`;
  }

  /**
   * Renames and uploads an image file.
   */
  handleFileUpload(file: File, id: number): Observable<boolean> {
    const fd = new FormData();

    // You can pass the filename as the 3rd argument to .append()
    // instead of creating a new File object manually.
    fd.append('file', file, `${id}.jpg`);

    return this.sendFile(fd).pipe(
      catchError((error) => {
        console.error('Upload error:', error);
        return of(false);
      })
    );
  }

  /**
   * Probes the endpoint to check if image alerts are supported.
   */
  checkImageAlertSupport(): Observable<boolean> {
    return this.sendFile(null).pipe(
      map(() => true),
      catchError((error: HttpErrorResponse) => {
        // Explicitly return false only on 404; otherwise assume supported but empty
        const isNotFound = error.status === 404;
        return of(!isNotFound);
      })
    );
  }

  private sendFile(formData: FormData | null): Observable<boolean> {
    return this.http.post(this.uploadUrl, formData).pipe(map(() => true));
  }
}
