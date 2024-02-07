import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { getSupportedInputTypes, Platform, supportsPassiveEventListeners, supportsScrollBehavior } from '@angular/cdk/platform';

import { GeolocationService } from '@ng-web-apis/geolocation';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BehaviorSubject, from, map, startWith, Subject, Subscription, take, takeUntil } from 'rxjs';
import SignaturePad from 'signature_pad';
import { IndexedDBService } from 'src/app/services/indexed-db.service';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { liveQuery } from 'dexie';
import { WindowWithBarcodeDetector } from 'src/app/Interfaces/window-with-barcode-generator';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { StoreService } from 'src/app/services/store.service';
// import { PDFDocument } from 'pdf-lib';

// import { getDocument, GlobalWorkerOptions, PDFDocumentProxy, version } from 'pdfjs-dist';
import { CommonModule, DOCUMENT } from '@angular/common';
import { lorem } from './lorem';
// import jsPDF from 'jspdf';
import { HttpClient } from '@angular/common/http';
import { compress, decompress } from 'lz-string';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BluetoothService } from 'src/app/services/bluetooth.service';
// import { PanZoomAPI, PanZoomConfig } from 'ngx-panzoom';
// import * as Hammer from 'hammerjs';

@Component({
	selector: 'app-developer-info',
	templateUrl: './developer-info.component.html',
	styleUrls: ['./developer-info.component.scss'],
})
export class DeveloperInfoComponent implements OnInit, AfterViewInit, OnDestroy {
	constructor(
		public platform: Platform,
		private readonly geolocation$: GeolocationService,
		public readonly domSanitizer: DomSanitizer,
		private readonly changeDetectorRef: ChangeDetectorRef,
		public _idb: IndexedDBService,
		public device: DeviceInfoService,
		public _ss: StoreService,
		private _zone: NgZone,
		private http: HttpClient,
		private dialog: MatDialog,
		@Inject(DOCUMENT) private document,
		private _ble: BluetoothService,
	) {
		// const pdfWorkerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
		// GlobalWorkerOptions.workerSrc = pdfWorkerSrc;
	}

	supportedInputTypes = Array.from(getSupportedInputTypes()).join(', ');
	supportsPassiveEventListeners = supportsPassiveEventListeners();
	supportsScrollBehavior = supportsScrollBehavior();

	userAgent = navigator.userAgent;

	supportsVideo = true;
	@ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;
	video: HTMLVideoElement;
	displayControls = false;

	location: any = '';
	position: GeolocationPosition | null = null;
	toggle = false;
	currentPositionUrl: SafeResourceUrl | null = null;
	watchSubscription: Subscription | null = null;
	error: GeolocationPositionError | null = null;

	mediaStream: MediaStream;

	detectedCode = '';
	intervalID;

	// entries$ = liveQuery(() => this._idb.allData.toArray());

	lorem = lorem.split(' ');

	// win: WindowWithBarcodeDetector;

	count = 0;

	shouldShowPDFPopup$ = new BehaviorSubject(false);
	destroy$ = new Subject<void>();

	// readonly panZoomConfig: PanZoomConfig = new PanZoomConfig({ zoomLevels: 3, neutralZoomLevel: 0.2, initialZoomLevel: 0.4 });
	// private readonly panZoomAPI: BehaviorSubject<PanZoomAPI> = this.panZoomConfig.api;

	async ngOnInit() {
		// from(this.entries$)
		// 	.pipe(take(1))
		// 	.subscribe({
		// 		next: res => {
		// 			if (res.length < 10) {
		// 				const arr = this.lorem.map(m => ({ data: { name: m } }));
		// 				this._idb.myData.bulkAdd(arr);
		// 			}
		// 		},
		// 	});

		this.shouldShowPDFPopup$.pipe(takeUntil(this.destroy$)).subscribe(boolean => {
			if (boolean) {
				document.body.classList.add('no-scroll');
				return;
			}
			document.body.classList.remove('no-scroll');
		});

		if (!navigator || !navigator.geolocation || !navigator.geolocation.getCurrentPosition) {
			let str = '';

			if (!navigator) {
				alert('no navigator object detected');
			} else if (!navigator.geolocation) {
				alert('no geolocation object detected');
			} else if (!navigator.geolocation.getCurrentPosition) {
				alert(' cant get current position with function');
			}
		} else {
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
					let msg = 'unknown error';
					switch (err.code) {
						case err.PERMISSION_DENIED:
							msg = 'permission denied';
							break;
						case err.POSITION_UNAVAILABLE:
							msg = 'couldnt get position';
							break;
						case err.TIMEOUT:
							msg = 'position request timed out';
							break;

						default:
							break;
					}
					console.log(JSON.stringify(err));
					alert(msg);
				},
				{ enableHighAccuracy: true, timeout: 10000 },
			);
		}

		if (this.videoElement) this.video = this.videoElement.nativeElement;
		const results = document.querySelector('#results') as HTMLDivElement;

		if (!('BarcodeDetector' in window)) {
			results.innerHTML += `<br/><p>barcode detector not supported<p>`;
			return;
		}
		// Check if device has camera
		if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
			results.innerHTML += `<br/><p>has mediaDevices<p>`;
			// Use video without audio
			const constraints: MediaStreamConstraints = {
				video: { facingMode: { exact: 'environment' } },
				audio: false,
			};

			// Start video stream
			navigator.mediaDevices
				.getUserMedia(constraints)
				.then(async stream => {
					this.video.srcObject = stream;

					this.mediaStream = stream;

					results.innerHTML += `<br/><p>got userMedia<p>`;
					//@ts-ignore
					const barcodeFormatsDetect = new window.BarcodeDetector({ formats: ['code_39', 'codabar', 'ean_13'] });

					if (!barcodeFormatsDetect) {
						results.innerHTML += `<br/><p>barcode detector not supported<p>`;
					}
					// Save all formats to formats var
					let formats = ['code_39', 'codabar', 'ean_13'];

					console.log(formats);
					if (!formats || !formats.length) {
						results.innerHTML += `<br/><p>BarcodeDetector doesn't support any formats<p>`;
					} else {
						results.innerHTML += `<br/><p>got supported barcode formats<p>`;
						// results.innerHTML += `<br/><p>supports: ${formats.join(' | ')}<p>`;
					}
					// Create new barcode detector with all supported formats
					//@ts-ignore
					const barcodeDetector = new window.BarcodeDetector({ formats });

					results.innerHTML += `<br/><p>barcode detector created<p>`;

					// Detect code function
					const detectCode = () => {
						// Start detecting codes on to the video element
						if (!('detect' in barcodeDetector) || !this.video || this.video.paused) return;
						barcodeDetector
							.detect(this.video)
							.then(codes => {
								// If no codes exit function
								if (codes.length === 0) return;
								if (this.detectedCode) {
									return;
								}

								for (const barcode of codes) {
									// Log the barcode to the console
									console.log(barcode);
									if (this.video) {
										for (const entry of Object.entries(barcode)) {
											if (entry[1].constructor === Object) {
												for (const b of Object.entries(entry[1])) {
													results.innerHTML += `<br/><p>${entry[0]}-${entry[1]}:${b}<p>`;
												}
											} else {
												results.innerHTML += `<br/><p>${entry[0]}:${entry[1]}<p>`;
											}
										}
									}
									this.detectedCode += barcode.rawValue + ', ';
								}
							})
							.catch(err => {
								// Log an error if one happens
								console.error(err);
							});
					};

					this.intervalID = setInterval(detectCode, 100);
				})
				.catch(err => {
					this.supportsVideo = false;
					console.log(JSON.stringify(err));
					alert(err);
				});
		} else {
			this.supportsVideo = false;
		}
		// }, 2000);
	}

	ngOnDestroy(): void {
		if (this.mediaStream) {
			for (const track of this.mediaStream.getTracks()) {
				this.mediaStream.removeTrack(track);
			}
		}
		this.video.srcObject = null;
		this.video.pause();

		if (this.intervalID) {
			clearInterval(this.intervalID);
		}

		this.destroy$.next();
		this.destroy$.complete();
	}

	getCurrentPosition() {
		this.geolocation$.pipe(take(1)).subscribe(
			position => {
				this.currentPositionUrl = this.getUrl(position);
				this.changeDetectorRef.markForCheck();
			},
			error => {
				console.log(JSON.stringify(error));
				this.error = error;
				this.changeDetectorRef.markForCheck();
				alert(error.message);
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

	start() {
		this.initCamera({
			video: { facingMode: { exact: 'environment' } },
			audio: false,
		});
	}
	// sound() {
	// 	this.initCamera({ video: true, audio: true });
	// }

	initCamera(config: MediaStreamConstraints) {
		const { navigator } = window;

		navigator.mediaDevices
			.getUserMedia(config)
			.then(stream => {
				// const blob = new Blob(stream);
				this.video.srcObject = stream;
				this.video.play();
			})
			.catch(err => {
				console.error(JSON.stringify(err));
				alert(err);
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
		if (!this.video) this.video = this.videoElement.nativeElement;
		this.video.play();
	}

	signaturePad: SignaturePad;

	ngAfterViewInit(): void {
		if (!this.video) this.video = this.videoElement.nativeElement;

		if (this.imageElement.nativeElement) {
			const hammer = new Hammer(this.imageElement.nativeElement);

			hammer.get('pinch').set({ enable: true });
		}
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

	name = new FormControl<string>('');

	async addEntry() {
		if (!this.name.value) return;

		const nameObj = { name: this.name.value };

		// const id = await this._idb.saveData('myData', nameObj);

		// this.entries.push({ data: nameObj });

		this.name.reset();
	}

	async getData(ranges: { min: number; max: number } = { min: 0, max: Infinity }) {
		// const data = await this._idb.getDataByRange('myData');
		// console.log({ data });
		// this.entries = data;
	}

	deleteAfterXSeconds(id: number) {
		setTimeout(() => {
			// this._idb.deleteData('myData', id);
		}, 1000 * 10);
	}

	startDelete() {
		setInterval(() => {
			this.count++;
			// from(this.entries$)
			// 	.pipe(take(1))
			// 	.subscribe({
			// 		next: res => {
			// this._idb.deleteData('myData', res[0].id);
			// },
			// });
		}, 1000);
	}

	pdfSRC = `https://shaniv.mobilityltd.net:1000/PDFs/file2.pdf`;
	downloadImageURL = 'https://shaniv.mobilityltd.net:1001/mobil/download-image/C%3A%5Cmobility%5Cserver%5Cassets%5CM3100100104501.jpg';
	sampleImageURL = `https://mobilityltd.net/assets/images/basket/process/save.gif`;
	showSampleImageForZoom = false;

	@ViewChild('imageElement') imageElement: ElementRef<HTMLImageElement>;

	readFile() {}

	dragStart(event: Event) {
		event.preventDefault();
	}

	setupSignatureCanvas() {
		const canvas = document.getElementById('signature') as HTMLCanvasElement;

		this.signaturePad = new SignaturePad(canvas);

		const ctx = canvas.getContext('2d');
		ctx.strokeStyle = '#BADA55';
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}

	takeScreenshot() {
		const screenshot = document.documentElement.cloneNode(true) as HTMLElement;
		screenshot.style.pointerEvents = 'none';
		screenshot.style.overflow = 'hidden';
		screenshot.style.userSelect = 'none';
		screenshot.dataset['scrollX'] = '' + window.scrollX;
		screenshot.dataset['scrollY'] = '' + window.scrollY;
		const blob = new Blob([screenshot.outerHTML], {
			type: 'text/html',
		});
		return blob;
	}

	generate() {
		window.URL = window.URL || window.webkitURL;
		window.open(window.URL.createObjectURL(this.takeScreenshot()));
	}

	async downloadPDF() {
		/*
		const pdfBytes = await this.http.get(this.pdfSRC, { responseType: 'arraybuffer' }).toPromise();

		const pdfDoc = await PDFDocument.load(pdfBytes);
		const [page] = pdfDoc.getPages();

		const imageDataUri = this.signaturePad.toDataURL();

		const image = await pdfDoc.embedPng(imageDataUri);
		const imageSize = image.scale(0.5); // Adjust the scale as needed

		const { width } = page.getSize();
		const xOffset = width - imageSize.width - 10; // Adjust the positioning as needed
		const yOffset = 10;

		page.drawImage(image, {
			x: xOffset,
			y: yOffset,
			width: imageSize.width,
			height: imageSize.height,
			opacity: 1,
		});

		const modifiedPdfBytes = await pdfDoc.save();

		const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' });
		const formData = new FormData();
		formData.append('pdfFile', blob, 'modified_document.pdf'); // 'pdfFile' is the field name expected by the server

		this.http.post('http://localhost:1000/upload', formData).subscribe({
			next: response => {
				console.log('File uploaded successfully!', response);
			},
			error: error => {
				console.error('Error uploading file:', error);
			},
		});
	 */
	}

	requestBluetoothDevice() {
		this._ble.discover().subscribe({
			next: device => {
				console.log('Got device:', device);
			},
			error: error => {
				console.error('Error getting device:', error);
			},
		});
	}

	openPrintDialog() {
		window.print();
	}

	togglePDFPopup() {
		this.shouldShowPDFPopup$.next(!this.shouldShowPDFPopup$.value);
	}
}
