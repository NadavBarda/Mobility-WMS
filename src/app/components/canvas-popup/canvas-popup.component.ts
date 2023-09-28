import { Component, ElementRef, ViewChild, AfterViewInit, Input, EventEmitter, Output, Renderer2, OnInit, OnDestroy } from '@angular/core';
import { HammerModule } from '@angular/platform-browser';
import { getDocument, PDFPageProxy } from 'pdfjs-dist';
import Hammer from 'hammerjs';
import { NgxPanZoomModule, PanZoomAPI, PanZoomConfig } from 'ngx-panzoom';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import SignaturePad from 'signature_pad';

@Component({
	selector: 'app-canvas-popup',
	template: ` <div class="popup">
		<div class="popup__close popup__close-wrapper" (click)="closePopup()">
			<div class="popup__close" style="inset:0"></div>
		</div>
		<div class="popup__signature-button" (click)="toggleSignaturePopupAndPrepareSignatureCanvas('open')">
			<img src="/assets/images/icons8-signature-96.png" alt="signature" />
		</div>
		<div class="popup__signature-fullscreen" *ngIf="isSignaturePopupOpen">
			<canvas id="signature"></canvas>
		</div>
		<div class="canvas-wrapper" #canvasWrapper>
			<pan-zoom [config]="panZoomConfig">
				<canvas #canvas></canvas>
			</pan-zoom>
		</div>
	</div>`,
	styles: [
		`
			.popup {
				position: fixed;
				top: 0;
				left: 0;
				width: 100%;
				height: 100%;
				background-color: rgba(0, 0, 0, 0.5);

				&__close-wrapper {
					z-index: 1;
					position: fixed;
					background: black;
					top: 1rem;
					left: 1rem;
				}

				&__signature {
					&-button {
						z-index: 1;
						position: fixed;
						bottom: 1rem;
						left: 1rem;
						cursor: pointer;
					}

					&-fullscreen {
						position: fixed;
						z-index: 2;
						top: 0;
						left: 0;
						width: 100%;
						height: 100%;
						background-color: rgba(0, 0, 0, 0.5);
					}
				}
			}

			.canvas-wrapper {
				border: 1px solid #000;
				width: 100%;
				height: 100%;
				position: relative;
				left: 50%;
				translate: -50%;
			}
		`,
	],
	standalone: true,
	imports: [HammerModule, NgxPanZoomModule, CommonModule],
})
export class CanvasPopupComponent implements AfterViewInit, OnDestroy {
	constructor(private renderer: Renderer2) {}

	@ViewChild('canvas') private readonly canvas: ElementRef<HTMLCanvasElement>;
	@Input() pdfSRC: string;
	@Output() private readonly closeEvent = new EventEmitter();

	readonly panZoomConfig: PanZoomConfig = new PanZoomConfig({ zoomLevels: 3, neutralZoomLevel: 0.2, initialZoomLevel: 0.4 });
	private readonly panZoomAPI: BehaviorSubject<PanZoomAPI> = this.panZoomConfig.api;

	private readonly destroy$ = new Subject<void>();

	isSignaturePopupOpen = false;

	signaturePad: SignaturePad | undefined;

	async ngAfterViewInit() {
		this.setupListener();
		this.renderPage();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	renderPage() {
		const loadingTask = getDocument(this.pdfSRC);

		loadingTask.promise.then(pdf => {
			const numPages = pdf.numPages;
			const canvas = this.canvas.nativeElement;
			const context = canvas.getContext('2d');
			const padRight = 40;
			const arimo = new FontFace('Arimo', 'https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700');
			arimo
				.load()
				.then(() => {})
				.catch(() => {});

			const renderNextPage = (pageNumber: number) => {
				if (pageNumber > numPages) {
					setTimeout(() => {
						this.panZoomAPI.next(this.panZoomAPI.value);
					}, 0);
					return;
				}

				pdf.getPage(pageNumber).then(page => {
					const viewport = page.getViewport({ scale: 1.5 });
					const newCanvas = document.createElement('canvas');
					canvas.parentElement.appendChild(newCanvas);
					const newCanvasContext = newCanvas.getContext('2d');
					newCanvas.height = viewport.height;
					newCanvas.width = Math.max(canvas.width, viewport.width);

					const renderContext = {
						canvasContext: newCanvasContext,
						viewport: viewport,
					};

					page.render(renderContext).promise.then(() => {
						newCanvasContext.font = '16px Arimo';
						newCanvasContext.fillStyle = '#000';
						const text = 'נוספו 5 אריזות בהסכמת הלקוח';
						const textWidth = newCanvasContext.measureText(text).width;
						const x = newCanvas.width - textWidth - padRight;
						const y = viewport.height - 10;
						newCanvasContext.fillText(text, x, y);

						renderNextPage(pageNumber + 1);
					});
				});
			};

			renderNextPage(1);
		});
	}

	closePopup() {
		this.closeEvent.emit();
	}

	setupListener() {
		this.panZoomAPI.pipe(takeUntil(this.destroy$)).subscribe(changes => {
			changes.detectContentDimensions();
		});
	}

	dontPropogate(event: Event) {
		event.stopPropagation();
	}

	toggleSignaturePopupAndPrepareSignatureCanvas(mode: 'open' | 'close') {
		if (mode === 'close') {
			this.isSignaturePopupOpen = false;
			return;
		}

		if (mode === 'open') {
			this.isSignaturePopupOpen = true;

			setTimeout(() => {
				const canvas = document.getElementById('signature') as HTMLCanvasElement | null;

				if (!canvas) {
					this.isSignaturePopupOpen = false;
					return;
				}
				this.signaturePad = new SignaturePad(canvas);

				const ctx = canvas.getContext('2d');
				if (!ctx) return;
				ctx.strokeStyle = '#BADA55';
				ctx.lineJoin = 'round';
				ctx.lineCap = 'round';
				ctx.fillStyle = '#ffffff';
				ctx.fillRect(0, 0, canvas.width, canvas.height);
			}, 0);
		}
	}
}
