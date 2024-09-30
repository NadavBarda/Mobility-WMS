import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ColumnDefinition, TabulatorFull as Tabulator } from 'tabulator-tables';

/**
 * This is a wrapper class for the tabulator JS library.
 * For more info see https://tabulator.info
 */
@Component({
	selector: 'app-tabulator-table',
	template: `<div id="my-tabular-table"></div> `,
	styleUrls: ['./tabulator-table.component.scss'],
})
export class TabulatorTableComponent implements OnInit, OnChanges {
	@Input() tableData: any[] = [];
	@Input() columnNames: ColumnDefinition[] = [];
	@Input() height: string = '50vh';
	// list properties you want to set per implementation here...

	tab = document.createElement('div');

	constructor() {}

	ngOnInit(): void {
		// this.tab.classList.add('custom-scrollbar');
	}

	ngOnChanges(changes: SimpleChanges): void {
		this.drawTable();
	}

	private drawTable(): void {
		new Tabulator(this.tab, {
			data: this.tableData,
			reactiveData: true, //enable data reactivity
			columns: this.columnNames,
			layout: 'fitColumns',
			height: this.height,
			locale: 'he-IL',
		});
		document.getElementById('my-tabular-table').appendChild(this.tab);
	}
}
