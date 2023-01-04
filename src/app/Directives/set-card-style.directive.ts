import { Directive, Input, ElementRef, OnInit } from '@angular/core';
import { StoreService } from '../services/store.service';

@Directive({
  selector: '[appSetCardStyle]'
})


export class SetCardStyleDirective implements OnInit {

  @Input() type
  @Input() size

  constructor(private element: ElementRef, private _ss: StoreService) { }

  ngOnInit() {

    // Customer 10123.1
    const areAllDetailsHidden = this._ss.CustomerInformation.SeeProductName === '1' && (this._ss.CustomerInformation.SeeBarcode === '1' || this._ss.CustomerInformation.SeeBarcode === '4') && this._ss.CustomerInformation.SeeProductId === '1'

    const el: HTMLDivElement = this.element.nativeElement

    const obj = {}

    if (this.size === 'small') {

      if (this.type === 'image') {

        obj['max-width'] = areAllDetailsHidden ? '200px' : null;
        obj['max-height'] = areAllDetailsHidden ? '200px' : null,
        // obj['width'] = areAllDetailsHidden ? null : '100%',
        obj['height'] = areAllDetailsHidden ? null : '100px',
        obj['margin'] = 'auto';
        obj['display'] = 'flex';
        obj['justify-content'] = 'center'

        if (this._ss.CustomerInformation.ShowProduct === '1') {
          obj['height'] = '80%'
        }

        if (this._ss.CustomerInformation.ShowProduct === '8') {
          obj['height'] = '65px'
        }


      }

      if (this.type === 'info') {

        obj['top'] = areAllDetailsHidden ? '30px' : '10px';
        obj['display'] = areAllDetailsHidden ?  'flex' : null;
        obj['flex-direction'] = areAllDetailsHidden ? 'column' : null;
        obj['width'] =  areAllDetailsHidden ? null : '99%';
        obj['align-items'] = obj['justify-content'] = areAllDetailsHidden ? 'center' : null,
        obj['margin'] = areAllDetailsHidden ? null : 'auto';
        obj['position'] = 'relative'

      }

      // if (this.type === '__item'){
      //   if (this._ss.CustomerInformation.ShowProduct === '1'){
      //     obj['padding']
      //   }
      // }

    }

    if (!this.type && this.size === 'med') {

      obj['max-width'] = areAllDetailsHidden ? '300px' : null;
      obj['max-height'] = areAllDetailsHidden ? '300px' : null,
      // obj['width'] = areAllDetailsHidden ? null : '150px',
      obj['height'] = areAllDetailsHidden ? null : '150px',
      obj['margin'] = 'auto';
      obj['display'] = 'flex';
      obj['justify-content'] = 'center'

      if (this._ss.CustomerInformation.ShowProduct === '2' || this._ss.CustomerInformation.ShowProduct === '3') {
        // obj['width'] = '200px'
        obj['height'] = '200px'
      }

      if (this._ss.CustomerInformation.ShowProduct === '5') {
        // obj['width'] = '290px'
        obj['height'] = '215px'
      }

      if (this._ss.CustomerInformation.SeeBarcode === '1' && this._ss.CustomerInformation.SeeProductId === '1' && this._ss.CustomerInformation.SeeProductName !== '1') {
        // obj['width'] = '250px'
        obj['height'] = '250px'

        if (this._ss.CustomerInformation.ShowProduct === '4') {
          // obj['width'] = '290px'
          obj['height'] = '300px'
        }
      }
    }


    if (el && el instanceof HTMLDivElement) {

      for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          const i = key.search('-')
          let keyTemp
          if (i > -1){
            keyTemp = key.slice(0, i) + key.slice(i,i+1).toUpperCase() + key.slice(i+1)
          }

          el.style[keyTemp || key] = obj[key]

        }
      }

      // el.style.maxWidth = obj['max-width']
      // el.style.maxHeight = obj['max-height']
      // el.style.height = obj['height']
      // el.style.width = obj['width']
      // el.style.margin = obj['margin']
      // el.style.display = obj['display']
      // el.style.justifyContent = obj['justify-content']
      // el.style.top = obj['top']
      // el.style.flexDirection = obj['flex-direction']
      // el.style.alignItems = obj['align-items']
      // el.style.position = obj['position']


    }

  }
}
