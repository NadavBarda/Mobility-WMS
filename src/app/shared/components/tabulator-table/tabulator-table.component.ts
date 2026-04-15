import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  SimpleChanges,
  Output,
  EventEmitter,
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
  @Input() selectable: boolean | number = false;
  @Input() rowFormatter?: (row: any) => void;
  @Output() rowSelectionChanged = new EventEmitter<any[]>();
  @Output() cellClicked = new EventEmitter<{ field: string; rowData: any }>();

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
    let finalColumns = [...this.columnNames];

    if (this.selectable) {
      finalColumns = [
        {
          title: 'בחר הכל',
          field: 'select',
          formatter: 'rowSelection',
          titleFormatter: 'rowSelection',
          hozAlign: 'center',
          headerHozAlign: 'center',
          headerSort: false,
          width: 100,
          cellClick: (e, cell) => {
            cell.getRow().toggleSelect();
          },
        },
        ...finalColumns,
      ];
    }

    const columnsWithFormatting = this.enhanceColumnsWithRTL(finalColumns);

    this.tabulatorInstance = new Tabulator(this.tableDiv.nativeElement, {
      data: this.tableData,
      columns: columnsWithFormatting,
      layout: this.layout,
      height: this.height,
      textDirection: 'rtl',
      reactiveData: false,
      renderVertical: 'virtual',
      renderVerticalBuffer: 200,
      selectable: this.selectable,
      rowFormatter: this.rowFormatter,
    });

    this.tabulatorInstance.on('rowSelectionChanged', (data: any[]) => {
      this.rowSelectionChanged.emit(data);
    });

    this.tabulatorInstance.on('cellClick', (e, cell) => {
      this.cellClicked.emit({ field: cell.getField(), rowData: cell.getRow().getData() });
    });
  }

  public selectAllRows(): void {
    this.tabulatorInstance?.selectRow();
  }

  public deselectAllRows(): void {
    this.tabulatorInstance?.deselectRow();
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
