import { Component, inject } from '@angular/core';
import { WarehouseFinishHeaderComponent } from './warehouse-finish-header/warehouse-finish-header.component';

import { CommonModule } from '@angular/common';
import { OrderSummaryComponent } from '../../../../shared/components/order-summary/order-summary.component';
import { changeWarehouseText } from '../../change-warehouse.constants';
import { LikutService } from '@services/likut.service';
import { WarehouseFinishService } from '../../services/warehouse-finish.service';
import {
  WarehouseFinishData,
  WarehouseFinishFormComponent,
} from './warehouse-finish-form/warehouse-finish-form.component';
import { OrderSummaryPair } from '@interfaces/likut';

@Component({
  selector: 'app-warehouse-finish',
  templateUrl: './warehouse-finish.component.html',
  styleUrls: ['./warehouse-finish.component.scss'],
  standalone: true,
  imports: [
    WarehouseFinishHeaderComponent,
    CommonModule,
    OrderSummaryComponent,
    WarehouseFinishFormComponent,
  ],
  providers: [WarehouseFinishService],
})
export class WarehouseFinishComponent {
  public texts = changeWarehouseText.finish;
  public warehouseFinishService = inject(WarehouseFinishService);

  protected handleOnSave(warehouseFinishData: WarehouseFinishData) {
    const payload = this.warehouseFinishService.buildPayLoad(warehouseFinishData);
    console.log(payload);
  }

  protected handleOnSend(warehouseFinishData: WarehouseFinishData) {
    const payload = this.warehouseFinishService.buildPayLoad(warehouseFinishData);
    console.log(payload);
  }

  public get orderSummaryPair(): OrderSummaryPair[] {
    return [
      { key: this.texts.totalItem, value: this.warehouseFinishService.totalProducts },
      { key: this.texts.totalPacks, value: this.warehouseFinishService.totalPacks },
      { key: this.texts.totalQty, value: this.warehouseFinishService.totalQuantities },
    ];
  }
}
