import { Pipe, PipeTransform } from '@angular/core';
import { TruckOrLikutModes } from '../components/likut-clients/likut-clients.component';
import { LikutStatus } from '../Interfaces/likut';

@Pipe({
	name: 'taskText',
	pure: false,
})
export class LikutTextPipe implements PipeTransform {
	transform(value: LikutStatus, type: TruckOrLikutModes, isLockedOrderForDistribution?: boolean): string {
		if (type === 'truck-distribution') {
			if (isLockedOrderForDistribution) {
				return 'נעול';
			}
			switch (value) {
				case '0':
					return 'ממתין לשיוך';
				case '1':
					return 'בוצע';
				case '2':
					return 'אושר';

				default:
					break;
			}
		}
		if (type === 'truck-loading') {
			switch (value) {
				case '0':
					return 'ממתין לשיוך';
				case '1':
					return 'הועמס';
				case '2':
					return 'אושר';

				default:
					break;
			}
		}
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
