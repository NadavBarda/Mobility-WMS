import { Platform } from '@angular/cdk/platform';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { StoreService } from './store.service';

export const TABLET_RESOLUTION_CUTOFF = 768;
export const DESKTOP_RESOLUTION_CUTOFF = 1100;

@Injectable({
  providedIn: 'root',
})
export class DeviceInfoService {
  storeService = inject(StoreService);
  private _platform = inject(Platform);

  isWebview$ = new BehaviorSubject(navigator.userAgent && navigator.userAgent.includes('wv'));
  isSamsungBrowser$ = new BehaviorSubject(
    navigator.userAgent && navigator.userAgent.includes('SamsungBrowser')
  );
  shouldShowNativeControls$ = new BehaviorSubject(
    this._platform.ANDROID || this._platform.IOS || innerWidth < 500
  );
  shouldntShowNativeControls$ = this.shouldShowNativeControls$.pipe(map((v) => !v));

  windowWidth$ = new BehaviorSubject(innerWidth);
  isDesktopResolution$ = this.windowWidth$.pipe(map((width) => width >= DESKTOP_RESOLUTION_CUTOFF));
  isTabletAndUpResolution$ = this.windowWidth$.pipe(
    map((width) => width >= TABLET_RESOLUTION_CUTOFF)
  );
  isNotTabletResolution$ = this.isTabletAndUpResolution$.pipe(map((bool) => !bool));
  isNotDesktopResolution$ = this.isDesktopResolution$.pipe(map((bool) => !bool));

  async getCoordinates(): Promise<{ latitude: string; longitude: string }> {
    const fallback = { latitude: '0', longitude: '0' };

    if (!this.shouldGetGPS()) {
      return fallback;
    }

    try {
      const position = await this.fetchCurrentPosition();
      return {
        latitude: String(position.coords.latitude),
        longitude: String(position.coords.longitude),
      };
    } catch (error) {
      return fallback;
    }
  }

  shouldGetGPS(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      navigator?.geolocation?.getCurrentPosition &&
      this.storeService.CustomerInformation.SendCoordinates === '1'
    );
  }

  private fetchCurrentPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });
  }

  // standCordinate
}
