import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { ExchangeWarehouseService } from '@services/exchange-warehouse.service';
import { CommonModule } from '@angular/common';
import { SecondHeaderComponent } from './second-header/second-header.component';
import { AddItemPopupComponent } from '@components/add-item-popup/add-item-popup.component';
import { FilterProductsPipe } from '@pipes/filter-products.pipe';
import { Product } from '@interfaces/SQL-morning-responses';
import { LikutScanService } from '@services/likut-scan.service';
import { BarcodeService } from '@services/barcode.service';
import { ProductsDbService } from 'src/app/shared/services/db/products.service';

@Component({
  selector: 'app-warehouse',
  imports: [
    HeaderComponent,
    CommonModule,
    SecondHeaderComponent,
    AddItemPopupComponent,
    FilterProductsPipe,
  ],
  templateUrl: './warehouse.component.html',
  styleUrls: ['./warehouse.component.scss'],
  providers: [ExchangeWarehouseService],
  standalone: true,
})
export class WarehouseComponent implements OnInit {
  isShown = false;
  products: Product[] = [];
  filterQuery: string = '';

  _likut = inject(LikutService);
  _ss = inject(StoreService);
  _barcode = inject(BarcodeService);
  _likutScan = inject(LikutScanService);
  _exchangeWarehouse = inject(ExchangeWarehouseService);
  productDbService = inject(ProductsDbService);

  ngOnInit() {
    this._exchangeWarehouse.init();
    this.getProducts();
  }

  private async getProducts() {
    this.products = (await this.productDbService.getAllProducts()) as Product[];
  }

  onSearch(query: string) {
    console.log('Search query received:', query);
  }

  onPopupEvent(event: boolean) {
    this.isShown = event;
  }

  protected addItemFromPopup(product: Product) {
    this.isShown = false;
  }
}
