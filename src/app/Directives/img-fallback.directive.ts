import { Attribute, Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';
import { StoreService } from '../services/store.service';

@Directive({
  selector: '[fallbackSrc]'
})
export class FallbacksrcDirective {

fallbackSrc = '/assets/images/logo.svg'

  constructor(
    private _ss:StoreService,
    private renderer: Renderer2,
    private el: ElementRef
  ) {
    if (this._ss.CustomerInformation.SpecificCompanyVersion === '1'){
      this.fallbackSrc = `${this._ss.CustomerInformation.CustImageDomain}/companylogo.jpg`
    }
  }

  @HostListener('error') onError() {
    if (window.navigator.onLine) {
      if (!this.el.nativeElement['src'].includes('logo.svg')) {
        // if companylogo doesn't exist or network error
        if (this.el.nativeElement['src'].includes('companylogo')){this.fallbackSrc = '/assets/images/logo.svg'}
        this.renderer.setAttribute(this.el.nativeElement, 'src', this.fallbackSrc);
      }
    }
  }

}



