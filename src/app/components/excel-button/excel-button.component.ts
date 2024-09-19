import { Component, ElementRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { ExcelObject, UtilService } from 'src/app/services/util.service';
import { utils, writeFile } from 'xlsx';

@Component({
	selector: 'app-excel-button',
	templateUrl: './excel-button.component.html',
	styleUrls: ['./excel-button.component.scss'],
})
export class ExcelButtonComponent {
	@Input() onlyEmit?: string;
	@Input() filename?: string;
	@Input() hideText?: boolean;
	@Input() tableQuerySelector?: string;

	@Output() clicked = new EventEmitter<void>();

	private _util = inject(UtilService);

	constructor(public _device: DeviceInfoService) {}

	handleWhichFunctionToUse() {
		this.clicked.emit();
		if (this.onlyEmit != null) {
			return;
		}

		this.downloadExcel();
	}

	downloadExcel() {
		const dataObject: ExcelObject = { data: [], filename: '', extension: 'xlsx' };

		const table = document.querySelector(this.tableQuerySelector || 'table');
		const title = document.querySelector('.header__title');

		console.log(table);

		if (table) {
			if (title) {
				dataObject.filename = this.filename || title.textContent;
				dataObject.filename = this._util.removeProblematicCharacters(dataObject.filename);
			}

			const wb = utils.table_to_book(table, { sheet: dataObject.filename.slice(0, 31), cellStyles: true });

			if (!wb.Workbook) wb.Workbook = {};
			if (!wb.Workbook.Views) wb.Workbook.Views = [{}];
			wb.Workbook.Views[0].RTL = true;

			writeFile(wb, `${dataObject.filename}.${dataObject.extension}`, { bookType: dataObject.extension, compression: true, cellStyles: true });
			return;
		}
	}
}
