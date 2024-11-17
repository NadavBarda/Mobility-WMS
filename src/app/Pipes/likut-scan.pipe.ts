import { Pipe, PipeTransform } from '@angular/core';
import { LikutMekabelDisplay, LikutProductDisplayNewRoute } from '@components/likut-task/likut-task.component';
//likut-scan
import { LikutBarcodeScanItem, ScanHistorySummedDictionary } from '@interfaces/likut';

const valueDictionary: Record<keyof ScanHistorySummedDictionary[string], 'qty' | 'packQty'> = {
	quantity: 'packQty',
	weight: 'qty',
};

@Pipe({
	name: 'likutScan',
})
export class LikutScanPipe implements PipeTransform {
	transform(array: LikutBarcodeScanItem[], emitValues: keyof ScanHistorySummedDictionary[string], line?: LikutProductDisplayNewRoute | LikutMekabelDisplay): number {
		if (!array.length || !emitValues || !line?.likut) {
			return 0;
		}

		const key = valueDictionary[emitValues];

		return array.filter(scan => scan.rowId === String(line.likut.TeudaLineNum) && scan.teudanum === line.likut.TeudaNum).reduce((acc, scan) => acc + scan[key], 0);
	}
}
