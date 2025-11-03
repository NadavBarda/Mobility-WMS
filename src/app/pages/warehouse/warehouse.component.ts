import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from '@components/likut/header/header.component';
import { SidebarComponent } from '@components/sidebar/sidebar.component';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { ExchangeWarehouseService } from '@services/exchange-warehouse.service';
import { CommonModule } from '@angular/common';
import { SecondHeaderComponent } from './second-header/second-header.component';
import { AddItemPopupComponent } from '@components/add-item-popup/add-item-popup.component';
import { decompress } from 'lz-string';
import { FilterProductsPipe } from '@pipes/filter-products.pipe';
import { Product } from '@interfaces/SQL-morning-responses';
import { LikutScanService } from '@services/likut-scan.service';
import { BarcodeService } from '@services/barcode.service';

@Component({
  selector: 'app-warehouse',
  imports: [
    HeaderComponent,
    SidebarComponent,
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

  ngOnInit() {
    this._exchangeWarehouse.init();
    this.getProducts();
  }

  private getProducts() {
    try {
      const storedData = localStorage.getItem('AllProducts');
      if (storedData) {
        this.products = JSON.parse(decompress(storedData)) as Product[];
      }
    } catch (error) {
      this.products = [];
    }
  }

  onSearch(query: string) {
    console.log('Search query received:', query);
  }

  onPopupEvent(event: boolean) {
    this.isShown = event;
  }

  protected handleBarcodePopupOpen() {
    // This logic remains in the component
  }

  // Todo simplfy all from the func buttom

  protected addItemFromPopup(product: Product) {
    console.log(product);
    this.isShown = false;
    // const addedItem = this.handleAddNewProductToTaskForMelaket(product);
    // this.handleAddSelectedProductForMelaket(addedItem);
    // this.refreshBarcodeDefinitions();
  }
}
