import { Component, ElementRef, ViewChild, AfterViewInit, Input, EventEmitter, Output, Renderer2, OnInit, OnDestroy, HostListener } from '@angular/core';
import { HammerModule } from '@angular/platform-browser';

import { getDocument, GlobalWorkerOptions, version } from 'pdfjs-dist';
// import Hammer from 'hammerjs';
import { BehaviorSubject, catchError, forkJoin, map, Observable, of, Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import SignaturePad from 'signature_pad';
import { PDFDocumentProxy, PDFSource, PdfViewerModule } from 'ng2-pdf-viewer';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HttpClient } from '@angular/common/http';
import { PDFDocument, rgb } from 'pdf-lib';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { PDFTextOptions } from 'src/app/Interfaces/truck-distribution';

type ZoomScale = 'page-height' | 'page-fit' | 'page-width';

interface PDFProgressData {
	loaded: number;
	total: number;
}

@Component({
	selector: 'app-canvas-popup',
	template: `
		<!-- <div class="popup"> -->
		<!-- <div class="popup__close popup__close-wrapper" (click)="closePopup()">
			<div class="popup__close" style="inset:0"></div>
		</div> -->
		<div class="popup__signature-button" (click)="toggleSignaturePopupAndPrepareSignatureCanvas('open')">
			<img src="/assets/images/icons8-signature-96.png" alt="signature" />
			<img src="/assets/images/icons8-approval-60.png" *ngIf="signatureFinalized" alt="signature" />
		</div>
		<div class="pdf-viewer-controls-line">
			<button mat-flat-button (click)="incrementZoom(0.1)">
				<mat-icon>zoom_in</mat-icon>
			</button>
			<button mat-flat-button (click)="incrementZoom(-0.1)">
				<mat-icon>zoom_out</mat-icon>
			</button>
		</div>

		<div class="popup__signature-fullscreen" *ngIf="isSignaturePopupOpen">
			<div class="popup__signature-fullscreen__wrapper">
				<canvas id="signature" (mousedown)="signatureOK = true" (pointerdown)="signatureOK = true"></canvas>
				<button class="order-step__block-button " (click)="finalizeSignature()" [ngClass]="{ 'order-step__block-button_green': signatureOK }">אשר חתימה</button>
				<button class="order-step__block-button order-step__block-button_red" (click)="toggleSignaturePopupAndPrepareSignatureCanvas('close')">סגור</button>
			</div>
		</div>
		<!-- <pdf-viewer [src]="pdfSRC"></pdf-viewer> -->
		<pdf-viewer
			*ngIf="(finalPDFsrc$ | async)?.length; else noPDFBlock"
			[src]="finalPDFsrc$ | async"
			[(page)]="page"
			[rotation]="rotation"
			[original-size]="originalSize"
			[show-all]="showAll"
			[fit-to-page]="fitToPage"
			(after-load-complete)="afterLoadComplete($event)"
			[zoom]="zoom"
			[zoom-scale]="zoomScale"
			[stick-to-page]="stickToPage"
			[render-text]="renderText"
			[external-link-target]="'blank'"
			[autoresize]="autoresize"
			(error)="onError($event)"
			(on-progress)="onProgress($event)"
			(page-rendered)="pageRendered($event)"
			(pages-initialized)="pageInitialized($event)"
			(pageChange)="pageChange($event)"
			[show-borders]="true"
			style="margin-top:80px;height: calc(100vh - 80px);"
		>
		</pdf-viewer>

		<ng-container *ngIf="!isLoaded && (finalPDFsrc$ | async)?.length">
			<h1 class="text-align-center rtl" style="position:fixed;top:35vh;width:100%">טוען...</h1>
		</ng-container>

		<ng-template #noPDFBlock>
			<h1 class="text-align-center" style="margin-top:35vh">לא קיים מסמך עבור תעודה זו</h1>
		</ng-template>

		<!-- </div> -->
	`,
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
						display: grid;
						place-items: center;

						&__wrapper {
							display: grid;
							gap: 16px;
						}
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

			.order-step__block-button {
				position: relative;
				display: block;
				width: 100%;
				max-width: 220px;
				min-height: 44px;
				margin: 0 auto;
				padding: 0 45px;
				border: none;
				border-radius: 40px;
				box-shadow: 0px 0px 13px 3px black;
				color: #ffffff;
				font-size: 14px;
				font-style: normal;
				font-weight: 700;
				line-height: 23px;
				letter-spacing: 0;
				background-color: #858585;
				cursor: pointer;

				&::before {
					content: '';
					position: absolute;
					top: 50%;
					left: 17px;
					width: 20px;
					height: 20px;
					background-image: url('/assets/images/basket/arrow-down-icon.svg');
					background-repeat: no-repeat;
					background-size: cover;
					transform: translateY(-50%);
				}

				&_green {
					box-shadow: 1px 4px 14px rgba(56, 216, 139, 0.45);
					background-color: #38d88b;

					&::before {
						width: 22px;
						background-image: url('/assets/images/basket/okay-icon.svg');
					}
				}
				&_red {
					/* box-shadow: 1px 4px 14px var(--invalid-color); */
					background-color: var(--invalid-color);

					&::before {
						width: 22px;
						background-image: url('/assets/images/basket/trash-icon.svg');
					}
				}
			}

			.pdf-viewer-controls-line {
				display: flex;
				justify-content: center;
				gap: 16px;
				width: 100%;
				height: 40px;
				z-index: 1;
				position: fixed;
				top: 90px;
				background: none;
			}
		`,
	],
	standalone: true,
	imports: [HammerModule, CommonModule, PdfViewerModule, MatIconModule, MatButtonModule],
})
export class CanvasPopupComponent implements AfterViewInit, OnDestroy, OnInit {
	constructor(private _truckDistribution: TruckDistributionService) {}

	@ViewChild('canvas') private readonly canvas: ElementRef<HTMLCanvasElement>;
	@Input() pdfSRCInput$: Subject<string>;
	@Input() openOnSignature: boolean;
	@Input() alreadyHaveSigned: boolean;
	@Input() textToRender: PDFTextOptions[];
	@Output() private readonly closeEvent = new EventEmitter();
	@Output() private readonly signatureFinalizedEvent = new EventEmitter<string>();

	// readonly panZoomConfig: PanZoomConfig = new PanZoomConfig({ zoomLevels: 3, neutralZoomLevel: 0.2, initialZoomLevel: 0.4 });
	// private readonly panZoomAPI: BehaviorSubject<PanZoomAPI> = this.panZoomConfig.api;

	private readonly destroy$ = new Subject<void>();

	isSignaturePopupOpen = false;
	signatureOK = false;

	signatureFinalized = false;

	signaturePad: SignaturePad | undefined;

	error: any;
	page = 1;
	rotation = 0;
	zoom = 1.0;
	zoomScale: ZoomScale = 'page-width';
	originalSize = false;
	pdf: any;
	renderText = true;
	isLoaded = false;
	stickToPage = false;
	showAll = true;
	autoresize = true;
	fitToPage = false;
	outline!: any[];
	isOutlineShown = false;
	pdfQuery = '';
	mobile = false;

	finalPDFsrc$ = new BehaviorSubject<string>('');

	arimoFont = new FontFace('Arimo', 'https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700');

	async ngOnInit() {
		this.arimoFont
			.load()
			.then(() => {})
			.catch(() => {});

		//set pdf worker
		//gotten from https://cdn.jsdelivr.net/npm/pdfjs-dist@2.14.305/legacy/build/pdf.worker.min.js
		(window as any).pdfWorkerSrc = 'assets/pdf.worker.min.js';

		if (this.alreadyHaveSigned) {
			this.signatureOK = this.signatureFinalized = true;
		}
		if (this.openOnSignature) {
			this.toggleSignaturePopupAndPrepareSignatureCanvas('open');
		}

		this.pdfSRCInput$.pipe(takeUntil(this.destroy$)).subscribe(url => {
			this.finalPDFsrc$.next(url);
			this.zoom = 1;
			this.page = 1;
		});
	}

	async ngAfterViewInit() {
		this.setupListener();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	closePopup() {
		this.closeEvent.emit();
	}

	setupListener() {}

	dontPropogate(event: Event) {
		event.stopPropagation();
	}

	finalizeSignature() {
		this.signatureFinalized = true;
		this.signatureFinalizedEvent.emit(this.signaturePad.toDataURL());
		this.toggleSignaturePopupAndPrepareSignatureCanvas('close');
	}

	toggleSignaturePopupAndPrepareSignatureCanvas(mode: 'open' | 'close') {
		if (mode === 'close') {
			if (this.signatureFinalized) {
				this.isSignaturePopupOpen = false;
				return;
			}
			this.isSignaturePopupOpen = this.signatureOK = false;
			return;
		}

		if (mode === 'open') {
			if (this.signatureFinalized) {
				return;
			}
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

	incrementPage(amount: number) {
		this.page += amount;
	}

	incrementZoom(amount: number) {
		this.zoom = Math.max(this.zoom + amount, 1);
	}

	rotate(angle: number) {
		this.rotation += angle;
	}

	/**
	 * Get pdf information after it's loaded
	 * @param pdf pdf document proxy
	 */
	async afterLoadComplete(pdf: PDFDocumentProxy) {}

	/**
	 * Get outline
	 */
	loadOutline() {
		this.pdf.getOutline().then((outline: any[]) => {
			this.outline = outline;
		});
	}

	/**
	 * Handle error callback
	 *
	 * @param error error message
	 */
	onError(error: any) {
		this.error = error; // set error

		this.finalPDFsrc$.next('');

		if (error.name === 'PasswordException') {
			const password = prompt('This document is password protected. Enter the password:');

			if (password) {
				this.error = null;
				this.setPassword(password);
			}
		}
	}

	setPassword(password: string) {}

	/**
	 * Pdf loading progress callback
	 * @param progressData pdf progress data
	 */
	onProgress(progressData: PDFProgressData) {
		// console.log(progressData);
		// this.progressData = progressData;

		this.isLoaded = progressData.loaded >= progressData.total;
		this.error = null; // clear error
	}

	getInt(value: number): number {
		return Math.round(value);
	}

	/**
	 * Navigate to destination
	 * @param destination pdf navigate to
	 */
	navigateTo(destination: any) {
		// this.pdfComponent.pdfLinkService.goToDestination(destination);
	}

	/**
	 * Scroll view
	 */
	scrollToPage() {
		// this.pdfComponent.pdfViewer.scrollPageIntoView({
		// 	pageNumber: 3,
		// });
	}

	/**
	 * Page rendered callback, which is called when a page is rendered (called multiple times)
	 *
	 * @param e custom event
	 */
	pageRendered(e: CustomEvent) {
		this.handleAddCustomTextToPage();
	}

	/**
	 * Page initialized callback.
	 *
	 * @param {CustomEvent} e
	 */
	pageInitialized(e: CustomEvent) {
		console.log('(page-initialized)', e);
	}

	/**
	 * Page change callback, which is called when a page is changed (called multiple times)
	 *
	 * @param e number
	 */
	pageChange(e: number) {
		console.log('(page-change)', e);
	}

	searchQueryChanged(newQuery: string) {
		const type = newQuery !== this.pdfQuery ? '' : 'again';
		this.pdfQuery = newQuery;

		// this.pdfComponent.eventBus.dispatch('find', {
		// 	type,
		// 	query: this.pdfQuery,
		// 	highlightAll: true,
		// 	caseSensitive: false,
		// 	phraseSearch: true,
		// 	// findPrevious: undefined,
		// });
	}

	@HostListener('window:resize', ['$event'])
	onResize(event: Event) {
		this.mobile = (event.target as Window).innerWidth <= 768;
	}

	handleAddCustomTextToPage() {
		const element = document.querySelector('.canvasWrapper');

		if (!element) return;

		if (this.textToRender?.length) {
			const canvas = element as HTMLElement;
			for (const text of this.textToRender) {
				this.handleRemoveAndTextSpan({ canvas, ...text });
			}
		}
	}

	handleRemoveAndTextSpan(options: { canvas: HTMLElement } & PDFTextOptions) {
		let { id, text, top, canvas, left, right, size } = options;

		const previousSpan = document.getElementById(id);

		if (previousSpan) {
			previousSpan.remove();
		}

		const span = document.createElement('span');
		if (top) {
			top *= parseInt(canvas.style.height);
			span.style.top = top + 'px';
		}

		if (right) {
			right *= parseInt(canvas.style.width);
			span.style.right = right + 'px';
			span.style.transformOrigin = 'right';
		}

		if (size) {
			span.style.fontSize = size + 'px';
			span.style.lineHeight = size + 'px';
		}

		span.innerHTML = text;
		span.setAttribute('role', 'presentation');
		span.dir = 'rtl';
		span.style.transform = `scale(${this.zoom})`;
		span.style.fontWeight = '700';
		span.style.color = 'black';
		span.style.position = 'absolute';
		span.id = id;

		if (left) {
			left *= parseInt(canvas.style.width);
			span.style.left = left + 'px';
			span.style.transform = `translate(-50%) scale(${this.zoom})`;
		}

		canvas.appendChild(span);
	}
}
