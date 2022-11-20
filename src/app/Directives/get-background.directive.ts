import { Directive, Input, ElementRef } from '@angular/core';

@Directive({
  selector: '[appGetBackground]'
})
export class GetBackgroundDirective {

  @Input() CC
  @Input() Azmana
  @Input() Ahzara
  @Input() Azaha

  constructor(private element: ElementRef) { }

  ngOnChanges() {

    const el: HTMLDivElement = this.element.nativeElement

    if (this.CC != null) {

      let color = this.CC

      if (typeof this.CC === 'string') this.CC = this.CC.toLowerCase()

      if (!this.CC) {
        color = 'grey'
      }

      // ? orange == magenta according to original code ?
      if (this.CC === 'orange') {

        color = 'magenta'
      }

      el.style.background = color

    }


    if ((this.Azmana || this.Ahzara || this.Azaha) != null) {

      let color

      if (this.Azmana && !this.Ahzara) {
        color = 'var(--valid-color)'
      }

      if (this.Azmana && this.Ahzara) {
        color = 'orange'
      }

      if (!this.Azmana && this.Ahzara) {
        color = 'red'
      }

      if (!this.Azmana && !this.Ahzara && this.Azaha) {
        color = 'red'
      }

      el.style.background = color
    }

    //  <hr style="background-color: blue;"
    //    *ngIf="ac.Azaha === true && ac.Azmana === false && ac.Ahzara === false">
  }

}
