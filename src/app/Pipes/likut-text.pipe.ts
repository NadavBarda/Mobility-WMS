import { Pipe, PipeTransform } from '@angular/core';
import { LikutStatus } from '../Interfaces/likut';

@Pipe({
	name: 'likutText',
})
export class LikutTextPipe implements PipeTransform {
	transform(value: LikutStatus): string {
		switch (value) {
			case '0':
				return 'ממתין לשיוך';
			case '1':
				return 'ממתין לליקוט';
			case '2':
				return 'לוקט';
			case '3':
				return 'אושר';
			case '4':
				return 'טופל';
			case '6':
				return 'בוטל';

			default:
				return '';
		}
	}
}
