import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'setView'
})
export class SetViewPipe implements PipeTransform {


  transform(productType: 'small'|'medium', windowWidth:number,smallOrMedium:'small'|'medium' ): boolean {

        const viewTypes = {
          Big: 'big',
          Small: 'small',
          Medium: 'medium',
          Inline: 'inline'
        };

        const above768 = windowWidth >= 768

    if (productType === viewTypes.Small){
      let val

      if (smallOrMedium === 'small'){
        val = windowWidth >= 768 ? viewTypes.Medium : viewTypes.Small
      }

      if (smallOrMedium === 'medium'){
        val = windowWidth >= 768 ? viewTypes.Small : viewTypes.Medium
      }

    }
    return null;
  }


  // setProductSmallView(): string {

  //   return this.windowWidth >= 768 ? this.viewTypes.Medium : this.viewTypes.Small;
  // }

  // setProductMediumView(): string {
  //   return this.windowWidth >= 768 ? this.viewTypes.Small : this.viewTypes.Medium;
  // }


}
