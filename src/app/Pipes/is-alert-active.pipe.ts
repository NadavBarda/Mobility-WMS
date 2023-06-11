import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'isAlertActive',
})
export class IsAlertActivePipe implements PipeTransform {
	transform(value: '0' | '1' | '2', start?: string, end?: string): boolean {
		if (value === '2' && (isNaN(+new Date(start)) || isNaN(+new Date(end)))) {
			console.log({ start: new Date(start), end: new Date(end), dates: { start, end }, value });
			throw Error('invalid date provided to pipe');
		}
		const TWENTYFOUR_HOURS = 1000 * 60 * 60 * 24;
		return value === '0' || (value === '2' && new Date().getTime() >= new Date(start).getTime() && new Date().getTime() <= new Date(end).getTime() + TWENTYFOUR_HOURS);
	}
}
