import { Directive, Input, ElementRef } from '@angular/core';
import { StoreService } from '../services/store.service';

@Directive({
  selector: '[appGetBorderColor]'
})
export class GetBorderColorDirective {

  //  @Input() TeudaQuantity
  @Input() appGetBorderColor

  constructor(private element: ElementRef, private _ss: StoreService) {
    const el: HTMLDivElement = this.element.nativeElement
    const ap = (el as any).TeudaQuantity
    console.log(ap)
    if (ap) {

      let color;

      if (ap.TeudaPackQuantity > 0 || ap.TeudaQuantity > 0 || ap.TeudaBonusQuantity > 0) {
        color = "#38D88B"
      } else {
        color = ap.NumOfTimes ? 'blue' : (ap.IC || null);
        // Override color if sql says. Blue meaning any color other than red
        // Editted for zanlacolyahin - want purple
        if (this._ss.CustomerInformation.BlueOrRed == '1' && (ap.IC == 'red' || ap.IC == 'purple')) color = ap.IC
      }

      (this.element.nativeElement as HTMLDivElement).style.borderColor = color

    }
  }

}
