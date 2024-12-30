import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'areNumbersDifferent',
})
export class AreNumbersDifferentPipe implements PipeTransform {
	// epsilon comparison with 1 decimal tolerance
	private tolerance = 0.1;
	transform(value1: string | number, value2: string | number): boolean {
		value1 = Number(value1);
		value2 = Number(value2);
		if (!isFinite(value1) || !isFinite(value2)) return false;
		return Math.abs(value1 - value2) > this.tolerance;
	}
}
