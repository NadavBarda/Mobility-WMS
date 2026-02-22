import { Component, inject, OnInit } from '@angular/core';
import { ProductsPrioritizerService } from '../../services/products-prioritizer.service';
import { CommonModule } from '@angular/common';
import { TabulatorTableComponent } from '../../../../shared/components/tabulator-table/tabulator-table.component';
import { ColumnDefinition } from 'tabulator-tables';
import { SideBarComponent } from '../../../../shared/components/side-bar/side-bar.component';
import { HttpService } from 'src/app/shared/services/http.service';
import { PrioritizerProduct } from '@interfaces/prioritizer-products';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { MatOptionModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-products-prioritizer',
  templateUrl: './products-prioritizer.component.html',
  styleUrls: ['./products-prioritizer.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TabulatorTableComponent,
    SideBarComponent,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatInputModule,
    MatProgressBarModule,
  ],
  providers: [ProductsPrioritizerService],
})
export class ProductsPrioritizerComponent implements OnInit {
  productsPrioritizerService = inject(ProductsPrioritizerService);
  filteredProducts$ = this.productsPrioritizerService.filteredProducts$;
  loading$ = this.productsPrioritizerService.loading$;
  httpService = inject(HttpService);
  title = 'תעדוף מוצרים';

  filterValue: 'all' | 'active' | 'inactive' = 'all';
  searchControl = new FormControl('');

  columnNames: ColumnDefinition[] = [
    {
      title: 'מוצר דחיפה',
      field: 'IsActive',
      formatter: 'tickCross',
      formatterParams: {
        trueValue: 1,
        falseValue: 0,
        crossElement: '❌',
      },
      width: '20%',
      hozAlign: 'center',
      headerSort: false,
      cellClick: (e, cell) => {
        const newVal = cell.getValue() === 1 ? 0 : 1;
        cell.setValue(newVal);
      },
      cellEdited: (cell) => {
        const updatedData = cell.getRow().getData() as PrioritizerProduct;
        this.handleProductChange(updatedData);
      },
    },
    {
      title: 'קוד פריט',
      field: 'ProductId',
      hozAlign: 'right',
      headerHozAlign: 'center',
      width: '20%',
    },
    {
      title: 'שם פריט',
      field: 'ProductName',
      hozAlign: 'right',
      headerHozAlign: 'center',
      width: '60%',
    },
  ];

  ngOnInit(): void {
    this.productsPrioritizerService.getProducts();

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), startWith(''))
      .subscribe((term) => {
        this.productsPrioritizerService.setSearch(term || '');
      });
  }

  handleProductChange(product: PrioritizerProduct) {
    if (this.productsPrioritizerService.loading$.value) return;

    const active = product.IsActive ? 1 : 0;
    this.productsPrioritizerService.updateProductStatus(product.ProductId, active).subscribe({
      next: () => this.onFilterChange(this.filterValue),
      error: (err) => console.error('Failed to update product status', err),
    });
  }

  onFilterChange(value: 'all' | 'active' | 'inactive') {
    this.productsPrioritizerService.setFilter(value);
  }
}
