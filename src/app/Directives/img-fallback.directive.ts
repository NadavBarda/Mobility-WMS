import { Attribute, Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';
import { StoreService } from '../services/store.service';
import { decompress } from 'lz-string';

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
    if (!_ss.CustomerInformation){
      const ls = localStorage.getItem('CustomerInformation')
      console.log({ls});
      if (ls){
        _ss.CustomerInformation = JSON.parse(decompress(ls))
      }
    }
    // TODO remove specificcompanyversion and keep only  DisplayLogo === '1' after version 623.6
    if (this._ss.CustomerInformation.SpecificCompanyVersion === '1' || this._ss.CustomerInformation.DisplayLogo === '1' ){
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



