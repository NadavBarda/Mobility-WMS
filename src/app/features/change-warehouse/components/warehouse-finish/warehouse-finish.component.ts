import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { WarehouseFinishHeaderComponent } from './warehouse-finish-header/warehouse-finish-header.component';
import { OrderSummaryComponent } from '../../../../shared/components/order-summary/order-summary.component';
import { changeWarehouseText } from '../../change-warehouse.constants';
import { WarehouseFinishService } from '../../services/warehouse-finish.service';
import { WarehouseFinishFormComponent } from './warehouse-finish-form/warehouse-finish-form.component';
import { WarehouseFinishData } from '@interfaces/warehouse-move';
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
export class WarehouseFinishComponent implements OnInit {
  public texts = changeWarehouseText.finish;
  public warehouseFinishService = inject(WarehouseFinishService);
  private router = inject(Router); // 2. Inject Router

  public orderSummaryPair: OrderSummaryPair[] = [];

  ngOnInit(): void {
    this.orderSummaryPair = [
      { key: this.texts.totalItem, value: this.warehouseFinishService.totalProducts },
      { key: this.texts.totalPacks, value: this.warehouseFinishService.totalPacks },
      { key: this.texts.totalQty, value: this.warehouseFinishService.totalQuantities },
    ];
  }

  protected async handleOnSave(data: WarehouseFinishData) {
    await this.warehouseFinishService.sendData(data);
    this.handleGoHome();
  }

  protected handleOnSend(warehouseFinishData: WarehouseFinishData) {
    void this.handleOnSave(warehouseFinishData);
  }

  private handleGoHome() {
    // 1. Reset the state in the service (clear arrays/history)
    this.warehouseFinishService.resetMoveState();

    // 2. Navigate Home
    void this.router.navigate(['/home'], { replaceUrl: true });
  }
}
