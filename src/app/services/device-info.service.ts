import { Platform } from '@angular/cdk/platform';
import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class DeviceInfoService {
	constructor(private _platform: Platform) {}
	isWebview$ = new BehaviorSubject(navigator.userAgent && navigator.userAgent.includes('wv'));
	shouldShowNativeControls$ = new BehaviorSubject(this._platform.ANDROID || this._platform.IOS || innerWidth < 500);
	shouldntShowNativeControls$ = this.shouldShowNativeControls$.pipe(map(v => !v));

	windowWidth$ = new BehaviorSubject(innerWidth);
	isDesktopResolution$ = this.windowWidth$.pipe(map(width => width > 1099));
	isNotDesktopResolution$ = this.isDesktopResolution$.pipe(map(bool => !bool));
}
