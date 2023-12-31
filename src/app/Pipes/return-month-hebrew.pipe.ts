import { Pipe, PipeTransform } from '@angular/core';
import { monthsHeb } from '../Utility/constants';

@Pipe({
	name: 'returnMonthHebrew',
})
export class ReturnMonthHebrewPipe implements PipeTransform {
	transform(value: number | string): string | null {
		const arr = monthsHeb;

		if ((typeof value === 'number' || !isNaN(+value)) && +value >= 0 && +value <= 11) {
			return arr[+value];
		}

		return null;
	}
}
