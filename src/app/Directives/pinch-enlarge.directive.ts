import { Directive, ElementRef, HostListener, OnInit, Renderer2 } from '@angular/core';
import Hammer from 'hammerjs';

@Directive({
	selector: '[appPinchEnlarge]',
	standalone: true,
})
export class PinchEnlargeDirective implements OnInit {
	private scale = 1;
	private isDragging = false;
	private initialX: number;
	private initialY: number;

	constructor(private el: ElementRef, private renderer: Renderer2) {}

	ngOnInit() {
		const hammertime = new Hammer(this.el.nativeElement);

		this.el.nativeElement.style.transition = `all .5s`;

		hammertime.get('pinch').set({ enable: true });

		hammertime.on('pinch', ev => {
			const validScale = Math.min(Math.max(ev.scale * this.scale, 0.75), 5);
			this.el.nativeElement.style.transform = `scale(${validScale})`;
			this.scale = validScale;
		});

		hammertime.on('panstart', ev => {
			this.isDragging = true;
			this.initialX = ev.center.x - this.el.nativeElement.offsetLeft;
			this.initialY = ev.center.y - this.el.nativeElement.offsetTop;
		});

		hammertime.on('panmove', ev => {
			if (this.isDragging) {
				const newX = ev.center.x - this.initialX;
				const newY = ev.center.y - this.initialY;
				this.renderer.setStyle(this.el.nativeElement, 'transform', `translate(${newX}px, ${newY}px)`);
				// this.renderer.setStyle(this.el.nativeElement, 'top', `${newY}px`);
			}
		});

		hammertime.on('panend', () => {
			this.isDragging = false;
		});
	}
}
