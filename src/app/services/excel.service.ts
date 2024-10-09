import { inject, Injectable } from '@angular/core';
import { utils, writeFile } from 'xlsx';
import { ExcelObject, UtilService } from './util.service';

@Injectable({
	providedIn: 'root',
})
export class ExcelService {
	private _util = inject(UtilService);
	constructor() {}

	downloadSimpleExcel(options: { tableQuerySelector?: string; filename?: string } = {}) {
		const dataObject: ExcelObject = { data: [], filename: '', extension: 'xlsx' };
		const { tableQuerySelector, filename } = options;

		const table = document.querySelector(tableQuerySelector || 'table');

		if (!table) {
			return;
		}
		dataObject.filename = this.getTitle(filename);

		const wb = utils.table_to_book(table, { sheet: dataObject.filename.slice(0, 31), cellStyles: true });

		if (!wb.Workbook) wb.Workbook = {};
		if (!wb.Workbook.Views) wb.Workbook.Views = [{}];
		wb.Workbook.Views[0].RTL = true;

		writeFile(wb, `${dataObject.filename}.${dataObject.extension}`, { bookType: dataObject.extension, compression: true, cellStyles: true });
		return;
	}

	private getTitle(filename?: string): string {
		let value = '';
		if (filename) {
			value = filename;
		} else {
			const title = document.querySelector('.header__title');
			value = title?.textContent || '';
		}
		return this._util.removeProblematicCharacters(value);
	}
}
