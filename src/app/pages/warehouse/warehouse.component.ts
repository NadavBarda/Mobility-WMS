import { Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from '@components/likut/header/header.component';
import { SidebarComponent } from '@components/sidebar/sidebar.component';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { ExchangeWarehouseService } from '@services/exchange-warehouse.service';
import { CommonModule } from '@angular/common';
import { SecondHeaderComponent } from './second-header/second-header.component';

@Component({
  selector: 'app-warehouse',
  imports: [HeaderComponent, SidebarComponent, CommonModule, SecondHeaderComponent],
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

  ngOnInit() {
    // Delegate all initialization logic to the service
    this._exchangeWarehouse.init();
  }

  onSearch(query: string) {
    // This logic remains in the component as it's view-related
    console.log('Search query received:', query);
  }

  onPopupEvent(event: boolean) {
    this.isShown = event;
  }

  protected handleBarcodePopupOpen() {
    // This logic remains in the component
  }
}
