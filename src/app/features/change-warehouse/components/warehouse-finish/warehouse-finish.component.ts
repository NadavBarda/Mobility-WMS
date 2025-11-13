import { Component } from '@angular/core';
import { WarehouseFinishHeaderComponent } from './warehouse-finish-header/warehouse-finish-header.component';

import { CommonModule } from '@angular/common';
import { OrderSummaryComponent } from '../../../../shared/components/order-summary/order-summary.component';

@Component({
  selector: 'app-warehouse-finish',
  templateUrl: './warehouse-finish.component.html',
  styleUrls: ['./warehouse-finish.component.scss'],
  standalone: true,
  imports: [WarehouseFinishHeaderComponent, CommonModule, OrderSummaryComponent],
})
export class WarehouseFinishComponent {
  constructor() {}
}
