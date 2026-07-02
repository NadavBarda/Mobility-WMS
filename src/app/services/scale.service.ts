import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { StoreService } from './store.service';
import { WebUsbScale } from '../Utility/web-usb-scale';

@Injectable({
  providedIn: 'root',
})
export class ScaleService {
  private webUsbScale: WebUsbScale | null = null;

  weight$ = new BehaviorSubject<number>(0);
  isConnected$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string>('');

  constructor(private http: HttpClient, private _ss: StoreService) {
    // Auto-connect on startup if a device was previously paired and stored
    if (
      typeof window !== 'undefined' &&
      typeof localStorage !== 'undefined' &&
      localStorage.getItem('webusb_scale_device')
    ) {
      setTimeout(() => {
        this.connectWebUsb().catch((err) => {
          console.warn('Auto-connect WebUSB scale failed on startup:', err);
        });
      }, 1000);
    }
  }

  getWeight(): Observable<any> {
    return this.http.get(`${this._ss.CustomerInformation.CustServer}/mobil/likut/get-weight`);
  }

  async connectWebUsb(): Promise<void> {
    this.error$.next('');
    if (!this.webUsbScale) {
      this.webUsbScale = new WebUsbScale(
        {},
        (weight) => {
          this.weight$.next(weight);
        },
        (error) => {
          this.error$.next(error);
        },
        (connected) => {
          this.isConnected$.next(connected);
        }
      );
    }

    try {
      await this.webUsbScale.connect();
    } catch (err: any) {
      this.error$.next(err?.message || 'USB Connection failed');
      throw err;
    }
  }

  async disconnectWebUsb(): Promise<void> {
    if (this.webUsbScale) {
      await this.webUsbScale.disconnect();
    }
  }
}
