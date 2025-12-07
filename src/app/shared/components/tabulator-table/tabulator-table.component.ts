import { Component, Input, OnChanges, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Tabulator } from 'tabulator-tables';

@Component({
  selector: 'app-tabulator-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tabulator-table.component.html',
  styleUrls: ['./tabulator-table.component.scss'],
})
export class TabulatorTableComponent<T> implements OnChanges {
  @Input() tableData: T[] = [];
  @Input() columnNames: any[] = [];
  @Input() height: string = '500px';

  tab = document.createElement('div');

  ngOnChanges(): void {
    this.drawTable();
  }

  private drawTable(): void {
    new Tabulator(this.tab, {
      data: this.tableData,
      reactiveData: true,
      columns: this.columnNames,
      layout: 'fitData',
      height: this.height,
      textDirection: 'rtl',
    });
    document.getElementById('my-tabular-table').appendChild(this.tab);
  }
}
