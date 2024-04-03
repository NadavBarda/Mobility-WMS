import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'areNumbersDifferent',
})
export class AreNumbersDifferentPipe implements PipeTransform {
	transform(value: string | number, value2: string | number): boolean {
		if (!isFinite(Number(value)) || !isFinite(Number(value2))) return false;
		// epsilon comparison with 1 decimal tolerance
		return Math.abs(Number(value) - Number(value2)) > 0.1;
	}
}
