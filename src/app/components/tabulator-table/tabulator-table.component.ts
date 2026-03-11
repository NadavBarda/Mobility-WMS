import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import { ColumnDefinition, TabulatorFull as Tabulator } from 'tabulator-tables';

@Component({
  selector: 'app-tabulator-table',
  template: `
    <!-- <button style="position:absolute; transform:translateY(-200%)" mat-raised-button (click)="printDialog()">הדפס</button> -->
    <div #tableContainer></div>
  `,
})
export class TabulatorTableComponent implements OnChanges, OnDestroy, AfterViewInit {
  @Input() tableData: any[] = [];
  @Input() columnNames: ColumnDefinition[] = [];
  @Input() height: string;
  @Input() rowToScrollTo: number;
  @Input() layout: 'fitData' | 'fitColumns' | 'fitDataFill' | 'fitDataStretch' | 'fitDataTable' =
    'fitColumns';

  @Output() readonly rowClick = new EventEmitter<typeof this.tableData[number]>();
  @Output() readonly scrolledToRow = new EventEmitter<void>();

  tab = document.createElement('div');
  tabulator: Tabulator;

  @ViewChild('tableContainer') tableContainer: ElementRef<HTMLDivElement>;

  constructor() {}

  ngAfterViewInit(): void {
    this.drawTable();
  }

  ngOnDestroy(): void {
    this.tabulator?.destroy();
  }

  ngOnChanges(): void {
    if (!this.tableContainer?.nativeElement) return;
    this.drawTable();
  }

  private drawTable(): void {
    if (this.tabulator) {
      this.tabulator.setColumns(this.columnNames);
      this.tabulator.setData(this.tableData);
      return;
    }

    this.tabulator = new Tabulator(this.tab, {
      data: this.tableData,
      columns: this.columnNames,
      layout: this.layout,
      height: this.height || '50vh',
      // locale: 'true',
      printAsHtml: true,
      movableColumns: true,
      resizableColumnFit: true,
      printStyled: true,
      scrollToRowIfVisible: false,
    });

    this.tabulator.on('renderComplete', () => {
      if (!this.rowToScrollTo || !this.tableData?.length) return;

      const rows = this.tabulator.getRows();
      const row = rows[this.rowToScrollTo - 1];
      if (!row) {
        console.error(`Scroll Error - No matching row found: ${this.rowToScrollTo}`);
        return;
      }

      this.tabulator.scrollToRow(row, 'top', true);
    });

    this.tabulator.on('rowClick', (e, row) => {
      this.rowClick.emit({ ...row.getData(), rowToScrollTo: row.getPosition(true) });
    });

    if (
      this.tableContainer?.nativeElement &&
      !this.tableContainer.nativeElement.contains(this.tab)
    ) {
      this.tableContainer.nativeElement.appendChild(this.tab);
    }
  }

  printDialog() {
    this.tabulator.print();
  }
}
