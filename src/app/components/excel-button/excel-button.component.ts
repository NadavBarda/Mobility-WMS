import { Component, Input, OnInit } from '@angular/core';
import { ExcelObject } from 'src/app/services/util.service';
import { utils, writeFile } from 'xlsx';

@Component({
	selector: 'app-excel-button',
	templateUrl: './excel-button.component.html',
	styleUrls: ['./excel-button.component.scss'],
})
export class ExcelButtonComponent implements OnInit {
	@Input() downloadFunction?: () => void;
	@Input() filename?: string;

	constructor() {}

	ngOnInit(): void {
		const emptyString = '';
	}

	handleWhichFunctionToUse() {
		if (this.downloadFunction) {
			this.downloadFunction();
			return;
		}

		this.downloadExcel();
	}

	downloadExcel() {
		const dataObject: ExcelObject = { data: [], filename: '', extension: 'xlsx' };

		const table = document.querySelector('table');
		const title = document.querySelector('.header__title');

		if (table) {
			if (title) {
				dataObject.filename = this.filename || title.textContent;
			}

			const wb = utils.table_to_book(table, { sheet: dataObject.filename.slice(0, 31), cellStyles: true });

			console.log({ wb });

			if (!wb.Workbook) wb.Workbook = {};
			if (!wb.Workbook.Views) wb.Workbook.Views = [{}];
			wb.Workbook.Views[0].RTL = true;

			writeFile(wb, `${dataObject.filename}.${dataObject.extension}`, { bookType: dataObject.extension, compression: true, cellStyles: true });
			return;
		}
	}
}
