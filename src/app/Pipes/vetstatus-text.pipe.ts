import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'vetstatusText',
})
export class VetstatusTextPipe implements PipeTransform {
	transform(value: number | null): string | number | null {
		switch (value) {
			case 0:
				return 'לא נשלח';
			case 1:
				return 'נשלח';
			case 2:
				return 'שגיאה';

			default:
				return value;
		}
	}
}
