import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'likutText',
})
export class LikutTextPipe implements PipeTransform {
	transform(value: '0' | '1' | '2' | '3' | '5'): string {
		switch (value) {
			case '1':
				return 'לוקט';
			case '2':
				return 'אושר';
			case '3':
				return 'טופל';
			case '5':
				return 'בוטל';

			default:
				return '';
		}
	}
}
