import { Pipe, PipeTransform } from '@angular/core';

type SeeBarcode = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

@Pipe({
	name: 'decideBarcode',
})
export class DecideBarcodePipe implements PipeTransform {
	transform(
		barcode: string | null,
		mode: 'popup' | 'page',
		options: { seeBarcode?: SeeBarcode; showItemExtra4InsteadOfBarcode?: boolean; ItemExtra4?: string | null; dontLimitBarcodeTo5DigitsInPopup?: boolean } = {},
	): unknown {
		return null;
	}
}
