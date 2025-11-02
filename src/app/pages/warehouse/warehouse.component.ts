import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from '@components/likut/header/header.component';
import { SidebarComponent } from '@components/sidebar/sidebar.component';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { ExchangeWarehouseService } from '@services/exchange-warehouse.service';
import { CommonModule } from '@angular/common';
import { SecondHeaderComponent } from './second-header/second-header.component';
import { AddItemPopupComponent } from '@components/add-item-popup/add-item-popup.component';
import { Observable } from 'rxjs';
import { AllProducts, Product } from '@interfaces/SQL-morning-responses';
import { decompress } from 'lz-string';
import { Product2 } from '@interfaces/all-products';
import { genericSearchingFunction } from '@utils/functions';
import { FilterProductsPipe } from '@pipes/filter-products.pipe';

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
  // Services injected for potential template bindings or view-specific logic
  _likut = inject(LikutService);
  _ss = inject(StoreService);
  _exchangeWarehouse = inject(ExchangeWarehouseService);
  isShown = false;
  products = JSON.parse(decompress(localStorage.getItem('AllProducts') || '')) as Product2[];
  filterQuery: string = '';

  ngOnInit() {
    // Delegate all initialization logic to the service
    this._exchangeWarehouse.init();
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

  openScannerForAddNewProductPopup(e: Event) {
    e.stopPropagation();
    this.handleBarcodePopupOpen();
  }

  protected addItemFromPopup(product: Product2) {
    this.isShown = false;
    console.log(product);
  }
}
