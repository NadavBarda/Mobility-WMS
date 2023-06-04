import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'isAlertActive',
})
export class IsAlertActivePipe implements PipeTransform {
	transform(value: '0' | '1' | '2', date?: string): boolean {
		if (value === '2' && isNaN(+new Date(date))) {
			throw Error('invalid date provided to pipe');
		}
		return value === '0' || (value === '2' && new Date().getTime() < new Date(date).getTime());
	}
}
