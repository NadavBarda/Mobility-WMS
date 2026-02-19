import { Component, inject, OnInit } from '@angular/core';
import { ProductsPrioritizerService } from '../../services/products-prioritizer.service';
import { CommonModule } from '@angular/common';
import { TabulatorTableComponent } from '../../../../shared/components/tabulator-table/tabulator-table.component';
import { ColumnDefinition } from 'tabulator-tables';
import { SideBarComponent } from '../../../../shared/components/side-bar/side-bar.component';
import { HttpService } from 'src/app/shared/services/http.service';
import { PrioritizerProduct } from '@interfaces/prioritizer-products';

@Component({
  selector: 'app-products-prioritizer',
  templateUrl: './products-prioritizer.component.html',
  styleUrls: ['./products-prioritizer.component.scss'],
  standalone: true,
  imports: [CommonModule, TabulatorTableComponent, SideBarComponent],
  providers: [ProductsPrioritizerService],
})
export class ProductsPrioritizerComponent implements OnInit {
  productsPrioritizerService = inject(ProductsPrioritizerService);
  products$ = this.productsPrioritizerService.products$;
  httpService = inject(HttpService);
  title = 'תעדוף מוצרים';

  columnNames: ColumnDefinition[] = [
    {
      title: 'בחר',
      field: 'IsActive',
      formatter: 'tickCross',
      formatterParams: {
        trueValue: 1,
        falseValue: 0,
        crossElement: '❌',
      },
      width: 60,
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
    { title: 'מזהה מוצר', field: 'ProductId', hozAlign: 'right', headerHozAlign: 'center' },
    { title: 'שם מוצר', field: 'ProductName', hozAlign: 'right', headerHozAlign: 'center' },
  ];

  ngOnInit(): void {
    this.products$.subscribe((products) => {
      console.log(products[0]);
    });

    this.productsPrioritizerService.getProducts();
  }

  handleProductChange(product: PrioritizerProduct) {
    const payload = {
      ProductId: product.ProductId,
      PushActive: product.IsActive,
    };
    console.log(payload);
  }
}
