import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class DeviceInfoService {
	isWebview$ = new BehaviorSubject(navigator.userAgent && navigator.userAgent.includes('wv'));

	constructor() {}
}
