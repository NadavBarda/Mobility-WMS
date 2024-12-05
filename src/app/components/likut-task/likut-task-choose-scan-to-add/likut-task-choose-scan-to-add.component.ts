import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LikutProductBarcodeWithDefinition, LikutSubSQL } from '@interfaces/likut';

@Component({
	selector: 'app-likut-task-choose-scan-to-add',
	templateUrl: './likut-task-choose-scan-to-add.component.html',
	styleUrls: ['./likut-task-choose-scan-to-add.component.scss'],
})
export class LikutTaskChooseScanToAddComponent implements OnInit {
	constructor(
		@Inject(MAT_DIALOG_DATA)
		private data: {
			definitionsWithLikutRows: {
				definition: LikutProductBarcodeWithDefinition;
				likutRow: LikutSubSQL;
			}[];
			barcodeScan: string;
		},
	) {}

	ngOnInit(): void {
		console.log(this.data);
		console.log('shut up');
	}
}
