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

	supportsVideo = true;

	@ViewChild('videoElement') videoElement: any;
	video: any;

	displayControls = false;

	// barcodeDetector:barcodedetec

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

	async ngOnInit() {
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

		setTimeout(() => {
			this.video = this.videoElement.nativeElement;
			const results = document.querySelector('#results') as HTMLDivElement;

			if (!('BarcodeDetector' in window)) {
				results.innerHTML += `<br/><p>barcode detector not supported<p>`;
				return;
			}
			// Check if device has camera
			if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
				results.innerHTML += `<br/><p>has mediaDevices<p>`;
				// Use video without audio
				const constraints = {
					video: true,
					audio: true,
				};

				// Start video stream
				navigator.mediaDevices
					.getUserMedia(constraints)
					.then(async stream => {
						this.video.srcObject = stream;
						results.innerHTML += `<br/><p>got userMedia<p>`;

						//@ts-ignore
						const barcodeFormatsDetect = new window.BarcodeDetector({ formats: ['code_39', 'codabar', 'ean_13'] });

						if (!barcodeFormatsDetect) {
							results.innerHTML += `<br/><p>barcode detector not supported<p>`;
						}
						// Save all formats to formats var
						let formats = ['code_39', 'codabar', 'ean_13'];
						// try {
						// 	formats = await barcodeFormatsDetect.getSupportedFormats();
						// } catch (error) {
						// 	formats = [];
						// }
						console.log(formats);
						if (!formats || !formats.length) {
							results.innerHTML += `<br/><p>BarcodeDetector doesn't support any formats<p>`;
						} else {
							results.innerHTML += `<br/><p>got supported barcode formats<p>`;
							results.innerHTML += `<br/><p>supports: ${formats.join('|')}<p>`;
						}
						// Create new barcode detector with all supported formats
						//@ts-ignore
						const barcodeDetector = new BarcodeDetector({ formats });

						results.innerHTML += `<br/><p>barcode detector created<p>`;

						// Detect code function
						const detectCode = () => {
							// Start detecting codes on to the video element
							barcodeDetector
								.detect(this.video)
								.then(codes => {
									// If no codes exit function
									if (codes.length === 0) return;

									for (const barcode of codes) {
										// Log the barcode to the console
										console.log(barcode);
										if (this.video) {
											results.innerHTML += `<br/><p>${barcode.rawValue}<p>`;
										}
									}
								})
								.catch(err => {
									// Log an error if one happens
									console.error(err);
								});
						};

						setInterval(detectCode, 100);
					})
					.catch(err => {
						this.supportsVideo = false;
						console.log(err);
					});
			} else {
				this.supportsVideo = false;
			}
		}, 2000);
	}

	start() {
		this.initCamera({ video: true, audio: false });
	}
	sound() {
		this.initCamera({ video: true, audio: true });
	}

	initCamera(config: any) {
		var browser = <any>navigator;

		browser.getUserMedia = browser.getUserMedia || browser.webkitGetUserMedia || browser.mozGetUserMedia || browser.msGetUserMedia;

		browser.mediaDevices.getUserMedia(config).then(stream => {
			this.video.src = window.URL.createObjectURL(stream);
			this.video.play();
		});
	}

	pause() {
		this.video.pause();
	}

	toggleControls() {
		this.video.controls = this.displayControls;
		this.displayControls = !this.displayControls;
	}

	resume() {
		this.video.play();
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

	getFile(element: HTMLInputElement) {
		console.log(element);
	}
}
