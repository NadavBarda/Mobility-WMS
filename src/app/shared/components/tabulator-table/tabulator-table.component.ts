import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabulatorFull as Tabulator, ColumnDefinition } from 'tabulator-tables';

@Component({
  selector: 'app-tabulator-table',
  standalone: true,
  imports: [CommonModule],
  template: `<div #tableDiv></div>`,
  styleUrls: ['./tabulator-table.component.scss'],
})
export class TabulatorTableComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() tableData: any[] = [];
  @Input() columnNames: ColumnDefinition[] = [];
  @Input() height: string = '500px';
  @Input() layout: 'fitData' | 'fitColumns' | 'fitDataFill' | 'fitDataStretch' | 'fitDataTable' =
    'fitColumns';

  // Direct access to the DIV
  @ViewChild('tableDiv') tableDiv!: ElementRef;

  private tabulatorInstance: Tabulator | null = null;

  ngAfterViewInit(): void {
    this.drawTable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.tabulatorInstance && changes['tableData']) {
      this.tabulatorInstance.replaceData(this.tableData);
    }
  }
  ngOnDestroy(): void {
    this.tabulatorInstance?.destroy();
  }

  private drawTable(): void {
    const columnsWithFormatting = this.enhanceColumnsWithRTL(this.columnNames);

    this.tabulatorInstance = new Tabulator(this.tableDiv.nativeElement, {
      data: this.tableData,
      columns: columnsWithFormatting,
      layout: this.layout,
      height: this.height,
      textDirection: 'rtl',
      reactiveData: false,
      renderVertical: 'virtual',
      renderVerticalBuffer: 200,
    });
  }

  private enhanceColumnsWithRTL(cols: ColumnDefinition[]): ColumnDefinition[] {
    return cols.map((col) => {
      if (!col.formatter) {
        col.formatter = (cell) => {
          const val = cell.getValue();
          if (typeof val === 'number' && val < 0) {
            return '\u200E' + val;
          }
          return val;
        };
      }
      return col;
    });
  }
}
