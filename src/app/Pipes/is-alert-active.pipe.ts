import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'isAlertActive',
})
export class IsAlertActivePipe implements PipeTransform {
	transform(value: '0' | '1' | '2', start?: string, end?: string): boolean {
		if (value === '2' && isNaN(+new Date(start))  || isNaN(+new Date(end))) {
			throw Error('invalid date provided to pipe');
		}
		return value === '0' || (value === '2' && new Date().getTime() >= new Date(start).getTime() && new Date().getTime() <= new Date(end).getTime() );
	}
}
