import { Pipe, PipeTransform } from '@angular/core';
import { LikutProductDisplayNewRoute } from '@components/likut-task/likut-task.component';
import { ScanHistorySummedDictionary } from '@interfaces/likut';

@Pipe({
	name: 'likutScan',
})
export class LikutScanPipe implements PipeTransform {
	transform(dictionary: ScanHistorySummedDictionary, emitValues: keyof ScanHistorySummedDictionary[string], line?: LikutProductDisplayNewRoute): number {
		if (!dictionary || !emitValues || !line?.likut) {
			return 0;
		}
		const identifier = line.likut.Barcode;
		// const identifier = line.likut.Barcode + line.likut.TeudaNum;

		if (dictionary[identifier]) {
			return dictionary[identifier][emitValues];
		}

		return 0;
	}
}
