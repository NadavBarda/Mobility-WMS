import { Component, ElementRef, ViewChild, AfterViewInit, Input, EventEmitter, Output, Renderer2 } from '@angular/core';
import { HammerModule } from '@angular/platform-browser';
import { getDocument } from 'pdfjs-dist';
import { PinchEnlargeDirective } from 'src/app/Directives/pinch-enlarge.directive';

@Component({
	selector: 'app-canvas-popup',
	template: `<div class="popup">
		<canvas #canvas appPinchEnlarge (click)="dontPropogate($event)"></canvas>
	</div> `,
	styles: [
		`
			.popup {
				position: fixed;
				top: 0;
				left: 0;
				width: 100%;
				height: 100%;
				background-color: rgba(0, 0, 0, 0.5);
				display: flex;
				justify-content: center;
				align-items: center;
			}

			canvas {
				border: 1px solid #000;
				max-width: 100%;
				max-height: 100%;
				position: absolute;
			}
		`,
	],
	standalone: true,
	imports: [HammerModule, PinchEnlargeDirective],
})
export class CanvasPopupComponent implements AfterViewInit {
	constructor(private renderer: Renderer2) {}

	@ViewChild('canvas') canvas: ElementRef<HTMLCanvasElement>;
	@Input() pdfSRC: string;
	@Output() closeEvent = new EventEmitter();

	private pinchActive = false;
	private initialDistance = 0;
	private initialScale = 1;
	private lastX = 0;
	private lastY = 0;

	private readonly SENSITIVITY = 0.08;

	async ngAfterViewInit() {
		this.renderPage();
	}
	// ngAfterViewInit() {
	// 	const canvas = this.canvas.nativeElement;
	// 	const ctx = canvas.getContext('2d');

	// 	this.renderPage();

	// 	const hammertime = new Hammer(canvas);

	// 	let lastScale = 1;
	// 	let lastX = 0;
	// 	let lastY = 0;

	// 	hammertime.get('pinch').set({ enable: true });

	// 	hammertime.on('pinch', ev => {
	//     console.log(ev);
	// 		const newScale = Math.max(1, Math.min(lastScale * ev.scale, 5)); // Adjust the maximum scale factor as needed
	// 		const deltaScale = newScale / lastScale;

	// 		const centerX = ev.center.x - canvas.offsetLeft;
	// 		const centerY = ev.center.y - canvas.offsetTop;

	// 		lastX += (1 - deltaScale) * (centerX - lastX);
	// 		lastY += (1 - deltaScale) * (centerY - lastY);

	// 		ctx.clearRect(0, 0, canvas.width, canvas.height);

	// 		ctx.translate(lastX, lastY);
	// 		ctx.scale(newScale, newScale);

	// 		lastScale = newScale;
	// 	});
	// }

	renderPage() {
		const loadingTask = getDocument(this.pdfSRC);
		loadingTask.promise.then(pdf => {
			const numPages = pdf.numPages;

			// Fetch the first page
			pdf.getPage(1).then(page => {
				const viewport = page.getViewport({ scale: 1.5 });
				const canvas = this.canvas.nativeElement;
				const context = canvas.getContext('2d');
				canvas.height = viewport.height;
				canvas.width = viewport.width;

				const renderContext = {
					canvasContext: context,
					viewport: viewport,
				};

				page.render(renderContext).promise.then(() => {
					setTimeout(() => {
						// this.handleGestures();
					}, 0);
				});
			});
		});
	}

	handleGestures() {
		const canvas = this.canvas.nativeElement;

		let pinchActive = false;
		let initialDistance = 0;
		let initialScale = 1;
		let lastX = 0;
		let lastY = 0;

		const getConstrainedPosition = (value: number, maxValue: number, scale: number) => {
			const halfCanvasSize = maxValue / scale / 2;
			return Math.max(-halfCanvasSize, Math.min(halfCanvasSize, value));
		};

		let lastScale = 1;

		canvas.addEventListener('touchstart', e => {
			if (e.touches.length === 2) {
				pinchActive = true;
				initialDistance = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);
				initialScale = lastScale;
				lastX = 0;
				lastY = 0;
			}
		});
		canvas.addEventListener('touchmove', e => {
			if (this.pinchActive && e.touches.length === 2) {
				e.preventDefault();

				const currentDistance = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);

				const deltaScale = currentDistance / this.initialDistance;

				const centerX = (e.touches[0].pageX + e.touches[1].pageX) / 2;
				const centerY = (e.touches[0].pageY + e.touches[1].pageY) / 2;

				const smoothedDeltaScale = this.SENSITIVITY * (deltaScale - 1) + 1;

				this.lastX += 0.1 * (1 - smoothedDeltaScale) * (centerX - this.lastX);
				this.lastY += 0.1 * (1 - smoothedDeltaScale) * (centerY - this.lastY);

				const newScale = this.initialScale * smoothedDeltaScale;

				const constrainedX = getConstrainedPosition(this.lastX, window.innerWidth, newScale);
				const constrainedY = getConstrainedPosition(this.lastY, window.innerHeight, newScale);

				this.renderer.setStyle(canvas, 'transform-origin', `${centerX}px ${centerY}px`);
				this.renderer.setStyle(canvas, 'transform', `translate(${constrainedX}px, ${constrainedY}px) scale(${newScale})`);
			}
		});

		canvas.addEventListener('touchend', e => {
			if (e.touches.length < 2) {
				pinchActive = false;
			}
		});
	}

	closePopup() {
		this.closeEvent.emit();
	}

	dontPropogate(event: Event) {
		event.stopPropagation();
	}
}
