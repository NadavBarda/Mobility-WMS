import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { getSupportedInputTypes, Platform, supportsPassiveEventListeners, supportsScrollBehavior } from '@angular/cdk/platform';

import { GeolocationService } from '@ng-web-apis/geolocation';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription, take } from 'rxjs';
import SignaturePad from 'signature_pad';

@Component({
	selector: 'app-developer-info',
	templateUrl: './developer-info.component.html',
	styleUrls: ['./developer-info.component.scss'],
})
export class DeveloperInfoComponent implements OnInit, AfterViewInit {
	supportedInputTypes = Array.from(getSupportedInputTypes()).join(', ');
	supportsPassiveEventListeners = supportsPassiveEventListeners();
	supportsScrollBehavior = supportsScrollBehavior();

	userAgent = navigator.userAgent;

	constructor(public platform: Platform, private readonly geolocation$: GeolocationService, private readonly domSanitizer: DomSanitizer, private readonly changeDetectorRef: ChangeDetectorRef) {}

	location: any = '';

	getCurrentPosition() {
		this.geolocation$.pipe(take(1)).subscribe(
			position => {
				this.currentPositionUrl = this.getUrl(position);
				this.changeDetectorRef.markForCheck();
			},
			error => {
				this.error = error;
				this.changeDetectorRef.markForCheck();
			},
		);
	}

	private getUrl(position: GeolocationPosition): SafeResourceUrl {
		const longitude = position.coords.longitude;
		const latitude = position.coords.latitude;

		return this.domSanitizer.bypassSecurityTrustResourceUrl(
			`//www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.005},${latitude - 0.005},${longitude + 0.005},${latitude + 0.005}&marker=${position.coords.latitude},${
				position.coords.longitude
			}&layer=mapnik`,
		);
	}

	toggleWatch() {
		this.toggle = !this.toggle;
	}

	position: GeolocationPosition | null = null;
	toggle = false;
	currentPositionUrl: SafeResourceUrl | null = null;
	watchSubscription: Subscription | null = null;
	error: GeolocationPositionError | null = null;

	ngOnInit(): void {
		navigator.geolocation.getCurrentPosition(
			pos => {
				this.location = {
					latitude: pos.coords.latitude,
					longitude: pos.coords.longitude,
				};
				console.log(pos);
			},
			err => {
				this.location = err.message;
			},
			{ enableHighAccuracy: true, timeout: 10000 },
		);
	}

	signaturePad: SignaturePad;

	ngAfterViewInit(): void {
		const canvas = document.querySelector('canvas');

		this.signaturePad = new SignaturePad(canvas);

		const ctx = canvas.getContext('2d');
		ctx.strokeStyle = '#BADA55';
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}

	downloadSignature() {
		const data = this.signaturePad.toDataURL();

		const parts = data.split(';base64,');
		const contentType = parts[0].split(':')[1];
		const raw = window.atob(parts[1]);
		const rawLength = raw.length;
		const uInt8Array = new Uint8Array(rawLength);

		for (let i = 0; i < rawLength; ++i) {
			uInt8Array[i] = raw.charCodeAt(i);
		}

		const blob = new Blob([uInt8Array], { type: contentType });

		//  = dataURLToBlob(data);
		const url = window.URL.createObjectURL(blob);

		const a = document.createElement('a');
		a.style.display = 'none';
		a.href = url;
		a.download = 'signature.png';

		document.body.appendChild(a);
		a.click();

		window.URL.revokeObjectURL(url);

		// a.remove();
	}

	getFile(element:HTMLInputElement){
		console.log(element);
	}
}
