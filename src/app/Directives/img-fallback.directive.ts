import { Attribute, Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';
import { StoreService } from '../services/store.service';

@Directive({
  selector: '[fallbackSrc]'
})
export class FallbacksrcDirective {

  constructor(
    @Attribute('fallbackSrc') public fallbackSrc: string,
    private renderer: Renderer2,
    private el: ElementRef
  ) { }

  @HostListener('error') onError() {
    if (window.navigator.onLine) {
      if (!this.el.nativeElement['src'].includes('logo.svg')) {
        this.renderer.setAttribute(this.el.nativeElement, 'src', this.fallbackSrc);
      }
    }
  }

}



