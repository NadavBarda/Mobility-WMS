import { Pipe, PipeTransform } from '@angular/core';
import { LikutProductDisplayNewRoute } from '@components/likut-task/likut-task.component';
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
	transform(array: LikutBarcodeScanItem[], emitValues: keyof ScanHistorySummedDictionary[string], line?: LikutProductDisplayNewRoute): number {
		if (!array.length || !emitValues || !line?.likut) {
			return 0;
		}

		const key = valueDictionary[emitValues];

		return array.filter(scan => scan.rowId === line.likut.TeudaLineNum && scan.productId === line.likut.ProductId).reduce((acc, scan) => acc + scan[key], 0);
	}
}

// import { ScanHistorySummedDictionary } from '@interfaces/likut';

// @Pipe({
// 	name: 'likutScan',
// })
// export class LikutScanPipe implements PipeTransform {
// 	transform(dictionary: ScanHistorySummedDictionary, emitValues: keyof ScanHistorySummedDictionary[string], line?: LikutProductDisplayNewRoute): number {
// 		if (!dictionary || !emitValues || !line?.likut) {
// 			return 0;
// 		}
// 		const identifier = line.likut.Barcode;
// 		// const identifier = line.likut.Barcode + line.likut.TeudaNum;

// 		if (dictionary[identifier]) {
// 			return dictionary[identifier][emitValues];
// 		}

// 		return 0;
// 	}
// }
