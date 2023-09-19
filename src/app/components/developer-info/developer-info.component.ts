import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { getSupportedInputTypes, Platform, supportsPassiveEventListeners, supportsScrollBehavior } from '@angular/cdk/platform';

import { GeolocationService } from '@ng-web-apis/geolocation';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { from, Subscription, take } from 'rxjs';
import SignaturePad from 'signature_pad';
import { IndexedDBService } from 'src/app/services/indexed-db.service';
import { FormControl } from '@angular/forms';
import { liveQuery } from 'dexie';
import { WindowWithBarcodeDetector } from 'src/app/Interfaces/window-with-barcode-generator';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { StoreService } from 'src/app/services/store.service';
import { PDFDocument } from 'pdf-lib';

// import { getDocument, GlobalWorkerOptions, PDFDocumentProxy, version } from 'pdfjs-dist';
// import { DOCUMENT } from '@angular/common';

// PDF Modification
// const pdfDoc = await PDFDocument.load(...)
// const pages = pdfDoc.getPages()
// pages[0].drawText('You can modify PDFs too!')
// const pdfBytes = await pdfDoc.save()

const lorem = `		Lorem ipsum dolor sit, amet consectetur adipisicing elit. Reiciendis dolorum eius possimus nisi assumenda atque, ullam velit. Quae vitae porro beatae et asperiores obcaecati natus fuga assumenda, distinctio, ipsam eius.
Architecto inventore repudiandae id nostrum eum ipsa ut impedit, quis ducimus accusamus magnam, distinctio facere provident vitae nobis eos. Magni, eius in earum labore deserunt perspiciatis tenetur soluta voluptatum natus?
Praesentium sit error laborum dignissimos modi aut eligendi voluptas reprehenderit aperiam deleniti nobis consequatur amet libero, incidunt inventore, dolorem, expedita voluptates placeat facilis architecto fugiat. Autem recusandae provident voluptate maiores.
Fuga recusandae dolorum possimus, molestias minima quam repellat ipsam, eos sit eveniet ab, quae vero ad ullam ducimus fugit hic deserunt consectetur. Iste similique ab voluptatibus id quam et qui.
Dolorem earum nulla facere minus? Dolorem, sed dolore, eum voluptatem fuga illum aliquam eveniet cumque iure minima reprehenderit nemo beatae, aliquid et fugiat vero nam earum? Animi distinctio quas blanditiis.
Consequuntur placeat porro ad ducimus natus dolore perspiciatis quis nisi reprehenderit cum, hic architecto iure! Repellat explicabo architecto et dolores, odit exercitationem, eos assumenda nemo ipsa quas qui tenetur dolor.
Quia cupiditate blanditiis unde similique atque aut. Sequi accusamus perferendis doloremque blanditiis molestiae temporibus aliquam minus quas culpa natus, voluptatibus quidem? Libero veniam, possimus error reprehenderit corporis recusandae sint ipsum.
Ipsum numquam dignissimos odio a impedit libero, magni quas reiciendis natus aut sint deleniti animi at perferendis reprehenderit iusto enim similique blanditiis voluptates distinctio quo dolor quasi expedita? Dolores, eum.
Explicabo dolorum alias placeat in recusandae numquam. Et, voluptatibus. Doloremque, quaerat autem? Id provident, quia magni ea inventore vero exercitationem repellat, illo corrupti maiores odit iste? Eius dolorem tempore obcaecati.
Eum quam blanditiis minus beatae cupiditate non at maxime, in rem tempora quisquam minima iste optio repellat incidunt, voluptate exercitationem. Laborum excepturi assumenda inventore. Facere doloribus hic quidem a dignissimos?
Sequi eos similique cum. Et ea impedit quo libero corrupti nostrum nihil, iste molestiae voluptas tempora consectetur suscipit commodi excepturi quidem error provident voluptatem ut facere quia quos quod. Voluptas.
Nesciunt laborum suscipit modi obcaecati laboriosam quae numquam aspernatur a molestias expedita autem dignissimos nobis libero veniam corrupti sed tempora illum, qui, esse hic? Unde ab exercitationem id distinctio cum?
Error corrupti quis praesentium dolorem assumenda sapiente recusandae eum doloribus repellendus aliquam dicta consequatur id voluptas minima, temporibus ullam amet maxime quia ex distinctio ratione! Officiis doloribus sit tempora blanditiis.
Voluptate eius, ipsam aliquam cum maiores, consectetur tenetur consequatur numquam unde corporis beatae repellendus a! Temporibus deleniti voluptas consequatur dolor saepe! Excepturi, quisquam quis! Commodi autem at accusamus fugit sapiente!
Esse rem ipsam nam fuga voluptatem quisquam, magnam quam cumque maiores omnis, repellendus aut nesciunt reprehenderit hic. Nemo nam blanditiis ipsa dolorem animi, odio nisi natus explicabo illo earum dolorum.
Voluptatum labore odit quos accusamus commodi. Autem quam eos doloribus tempore beatae reprehenderit cum suscipit accusamus sunt nihil distinctio cupiditate totam, voluptates maxime. Excepturi nam distinctio provident! Et, excepturi minus.
Quas aspernatur ratione earum hic dolore, voluptatum recusandae iste maxime quos placeat? Quasi illum inventore consequuntur assumenda amet itaque. Dolorem quam autem rem saepe dicta molestias vel voluptatibus ut dolorum.
Maxime ab, cupiditate architecto harum laudantium ipsum nesciunt. Nemo mollitia fuga accusantium autem magni sunt sit qui vitae voluptatem repellendus ipsum eligendi quia illum, rerum quos dolor ipsam quisquam quod?
Harum, soluta. Iste accusamus asperiores commodi iusto fugit quibusdam, perferendis magnam minus dolorem animi voluptatibus fugiat ipsam rem placeat qui nulla aliquam suscipit id eos sapiente. Labore omnis facere ex.
A, libero aperiam perspiciatis explicabo obcaecati in enim nihil quis et omnis nemo iste quia, sed impedit cumque ipsam ullam at, repellat fugiat provident earum odit officiis? Doloribus, reprehenderit adipisci.
Quia illum officiis nemo modi nesciunt corporis fuga sed, debitis ratione culpa maiores qui nisi expedita ipsam enim totam? Sunt praesentium maxime quos commodi harum. Dolore alias pariatur facere voluptate.
Cumque, alias voluptatum. Aspernatur voluptatibus nesciunt consequuntur! Provident explicabo amet, vero necessitatibus nemo ex recusandae corrupti ducimus animi vitae deleniti cumque itaque commodi alias quas ea odit? Magnam, aspernatur nemo!
Facilis eum illo eius et in animi enim quasi tempore, itaque debitis ipsa qui, possimus repellendus at tenetur facere architecto recusandae? Sint alias ipsa sed beatae pariatur reprehenderit saepe ad.
Tempora recusandae aspernatur autem. Suscipit similique harum laudantium odio natus labore unde minima, facere, explicabo voluptas odit amet dicta ad sapiente iste quo cumque quasi. Placeat rerum fuga obcaecati numquam.
Maiores, autem! Nobis, neque. Quidem a deserunt animi, dolorem sapiente eveniet odit sint expedita id repellendus tempora molestiae enim praesentium repudiandae quos! Voluptatum, quasi eius dolorem mollitia vel vitae voluptates.
Maxime nesciunt laudantium quos perferendis? Velit et nemo placeat dicta adipisci in consectetur rem eveniet, sunt minus iusto explicabo? Eos distinctio sunt maxime tenetur minus architecto eum cum ipsum explicabo.
A praesentium eius commodi molestiae recusandae tempore ab minus fugiat debitis? Ad quae vel deserunt suscipit facilis minus maxime dolorem consectetur consequatur perferendis excepturi cum minima in, tempore reprehenderit architecto.
Accusantium voluptate ullam alias soluta ut dolores modi nisi! Tempore, quia. Error praesentium placeat quis architecto, aliquid soluta obcaecati neque unde ea quidem corrupti magnam nulla quo, quasi ipsam provident.
Nam, alias. Temporibus, excepturi consequuntur voluptatibus aspernatur aliquam minima dicta repellat error quasi atque necessitatibus numquam harum sunt deserunt vel, modi quas iste quibusdam dolores? Soluta esse unde voluptatibus labore!
Labore veritatis quia aspernatur eos nostrum incidunt ipsum accusamus beatae odit aut quidem ipsam fuga quod dolorum nobis eveniet distinctio velit sint aperiam rerum, vel provident hic harum earum. Harum!
Adipisci modi sapiente maxime, et, est ut error quibusdam cum dolor nobis sit esse illum voluptate reiciendis dolorem exercitationem dolores dolore? Optio dolor soluta ratione quidem obcaecati quo, dicta sequi.
Maxime vero eaque suscipit ipsum sapiente reprehenderit eum unde, natus reiciendis, assumenda nisi? Exercitationem, incidunt temporibus? Assumenda excepturi totam labore nesciunt, incidunt, maxime ut mollitia eos porro a itaque deleniti?
Ad saepe numquam quasi mollitia ducimus, fugiat reiciendis quo ab? Obcaecati, harum sit! Quasi voluptatum nam perferendis, error amet voluptas in nihil veniam deleniti adipisci odio tenetur sed a alias!
Quia, quos exercitationem rerum libero vel sapiente excepturi iste, dolores pariatur consequatur ratione distinctio maxime neque magni autem, non deleniti laudantium tenetur recusandae fugiat sunt eius voluptatibus aut culpa? Rem.
Nulla dignissimos, cum aspernatur voluptatum quasi veritatis? Nam saepe, veritatis quisquam et eum nisi laboriosam. Sit, dolores temporibus laudantium cum delectus in dolore, facilis iure, reprehenderit eius nobis explicabo alias!
Corporis consectetur, perspiciatis quos quo velit incidunt laudantium doloribus, commodi obcaecati natus pariatur quas. Veniam saepe aspernatur, ipsam dignissimos laudantium necessitatibus? Laboriosam fugiat vitae doloremque molestias. Velit earum ducimus tempora?
Cupiditate laborum quam quia quae beatae suscipit sequi sapiente, odit natus magnam fugiat, nihil voluptatem aut ipsa. Sint fugiat accusamus ratione repellat, in doloremque, laboriosam quod optio temporibus maiores amet.
A reiciendis tempora quasi, quod nulla tenetur commodi quam rerum ullam dignissimos laboriosam. Enim iste pariatur delectus, qui sequi nesciunt hic quasi reiciendis similique, tempora nam magnam at iure temporibus.`;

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
		public _device: DeviceInfoService,
		public _ss: StoreService,
		private _zone: NgZone, // @Inject(DOCUMENT) private document,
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

	pdfContent: SafeResourceUrl = '';
	@ViewChild('pdfview') pdfview: ElementRef<HTMLObjectElement>;

	pdfData: Uint8Array;

	// async showData() {
	// 	try {
	// 		const response = await fetch('https://example.com/sample.pdf'); // Replace with your PDF URL
	// 		this.pdfData = new Uint8Array(await response.arrayBuffer());
	// 		this.displayPDF();
	// 	} catch (err) {
	// 		console.log('something went wrong');
	// 		console.error(err);
	// 	}
	// }

	// async displayPDF() {
	// 	const pdfDoc = await PDFDocument.load(this.pdfData);
	// 	const firstPage = pdfDoc.getPage(0); // Get the first page (index starts from 0)

	// 	// Display the first page in the DOM
	// 	const canvas = document.getElementById('pdfCanvas') as HTMLCanvasElement;
	// 	const context = canvas.getContext('2d');
	// 	// const viewport = firstPage.getViewport({ scale: 1 });
	// 	// canvas.height = viewport.height;
	// 	// canvas.width = viewport.width;

	// 	// const renderContext = {
	// 	// 	canvasContext: context,
	// 	// 	viewport: viewport,
	// 	// };
	// 	// await firstPage.render(renderContext);
	// }

	pdfSRC = `${this._ss.CustomerInformation.CustServer}/22091070.PDF`;
	async showData() {
		try {
			// this.pdfContent = this.domSanitizer.bypassSecurityTrustResourceUrl(await this.pdfToImageDataURLAsync());
		} catch (err) {
			console.log('something went wrong');
			console.error(err);
		}
	}

	async pdfToImageDataURLAsync() {
		/*
		const canvas = this.document.createElement('canvas'),
			ctx = canvas.getContext('2d') as CanvasRenderingContext2D,
			url = this.pdfSRC;

		const pdf: PDFDocumentProxy = await getDocument(url).promise;
		const page = await pdf.getPage(1);

		const viewPortParams = { scale: 2 };
		const viewport = page.getViewport(viewPortParams);

		canvas.height = viewport.height;
		canvas.width = viewport.width;

		const renderContext = {
			canvasContext: ctx,
			viewport: viewport,
		};

		const renderedPage = await page.render(renderContext).promise;
		const res = canvas.toDataURL();
		if (pdf != null) pdf.destroy();
		return res;
	 */
	}
}
