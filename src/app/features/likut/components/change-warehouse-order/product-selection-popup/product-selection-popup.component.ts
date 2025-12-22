import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { ChangeWarehouseOrderService } from '../../../services/change-warehouse-order.service';
import { OrderProduct } from 'src/app/Interfaces/likut/change-warehouse';

import { OrderItemComponent } from '../order-item/order-item.component';

@Component({
  selector: 'app-product-selection-popup',
  standalone: true,
  imports: [CommonModule, MatDialogModule, OrderItemComponent],
  templateUrl: './product-selection-popup.component.html',
  styleUrls: ['./product-selection-popup.component.scss'],
})
export class ProductSelectionPopupComponent {
  private changeWarehouseOrderService = inject(ChangeWarehouseOrderService);

  public products$ = this.changeWarehouseOrderService.products$;

  toggleSelection(product: OrderProduct) {
    this.changeWarehouseOrderService.toggleProductSelection(product);
  }

  isSelected(product: OrderProduct): boolean {
    return this.changeWarehouseOrderService.isProductSelected(product);
  }
}
