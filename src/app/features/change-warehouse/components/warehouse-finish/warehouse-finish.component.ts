import { Component, inject } from '@angular/core';
import { WarehouseFinishHeaderComponent } from './warehouse-finish-header/warehouse-finish-header.component';

import { CommonModule } from '@angular/common';
import { OrderSummaryComponent } from '../../../../shared/components/order-summary/order-summary.component';
import { changeWarehouseText } from '../../change-warehouse.constants';
import { LikutService } from '@services/likut.service';
import { WarehouseFinishService } from '../../services/warehouse-finish.service';
import { WarehouseFinishFormComponent } from './warehouse-finish-form/warehouse-finish-form.component';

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
  public likutService = inject(LikutService);
  public texts = changeWarehouseText.finish;
  public warehouseFinishService = inject(WarehouseFinishService);
}
