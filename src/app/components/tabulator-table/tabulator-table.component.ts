import { Component, ElementRef, inject, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { ColumnDefinition, TabulatorFull as Tabulator } from 'tabulator-tables';

@Component({
	selector: 'app-tabulator-table',
	template: `
		<!-- <button style="position:absolute; transform:translateY(-200%)" mat-raised-button (click)="printDialog()">הדפס</button> -->
		<div #tableContainer></div>
	`,
})
export class TabulatorTableComponent implements OnChanges {
	@Input() tableData: any[] = [];
	@Input() columnNames: ColumnDefinition[] = [];
	@Input() height: string;

	private _device = inject(DeviceInfoService);

	tab = document.createElement('div');
	tabulator: Tabulator;

	@ViewChild('tableContainer') tableContainer: ElementRef<HTMLDivElement>;

	constructor() {}

	ngOnChanges(): void {
		if (!this.tableContainer?.nativeElement) return;
		this.drawTable();
	}

	private drawTable(): void {
		this.tabulator = new Tabulator(this.tab, {
			data: this.tableData,
			columns: this.columnNames,
			layout: 'fitColumns',
			height: this.height || '50vh',
			locale: 'true',
			printAsHtml: true,
			movableColumns: true,
			// resize: !this._device.shouldShowNativeControls$.value,
			resizableColumnFit: true,
			printStyled: true,
		});
		this.tableContainer.nativeElement.appendChild(this.tab);
	}

	printDialog() {
		this.tabulator.print();
	}
}
