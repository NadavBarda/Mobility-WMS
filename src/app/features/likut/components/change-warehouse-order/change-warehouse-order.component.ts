import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChangeWarehouseOrderService } from '../../services/change-warehouse-order.service';
import { HttpService } from 'src/app/shared/services/http.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';
import { ChangeWarehouseHeaderComponent } from '@components/change-warehouse/change-warehouse-header/change-warehouse-header.component';
import { ChangeWarehouseOrderHeaderComponent } from './change-warehouse-order-header/change-warehouse-order-header.component';
import { LikutService } from '@services/likut.service';
import { TextService } from '@services/text.service';
import { StoreService } from '@services/store.service';

import { MatDialog } from '@angular/material/dialog';
import { ProductSelectionPopupComponent } from './product-selection-popup/product-selection-popup.component';
import { OrderItemComponent } from './order-item/order-item.component';
import { OrderProduct } from 'src/app/Interfaces/likut/change-warehouse';

@Component({
  selector: 'app-change-warehouse-order',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    ChangeWarehouseHeaderComponent,
    ChangeWarehouseOrderHeaderComponent,
    OrderItemComponent,
  ],
  templateUrl: './change-warehouse-order.component.html',
  styleUrls: ['./change-warehouse-order.component.scss'],
})
export class ChangeWarehouseOrderComponent implements OnInit, OnDestroy {
  ngOnDestroy(): void {
    this.changeWarehouseOrderService.resetSelection();
  }
  private dialog = inject(MatDialog);
  private changeWarehouseOrderService = inject(ChangeWarehouseOrderService);
  private route = inject(ActivatedRoute);
  public httpService = inject(HttpService);
  public likutService = inject(LikutService);
  public textService = inject(TextService);
  public storeService = inject(StoreService);

  public products$ = this.changeWarehouseOrderService.selectedProducts$;

  public originId: string | null = null;
  public destId: string | null = null;
  public teudaName: string = 'העברה בין מחסנים';
  public searchControl = new FormControl('');

  handleAddProductClick() {
    this.dialog.open(ProductSelectionPopupComponent, {
      width: '90%',
      maxWidth: '800px',
      maxHeight: '90vh',
      direction: 'rtl',
    });
  }

  removeProduct(product: OrderProduct) {
    this.changeWarehouseOrderService.removeSelectedProduct(product);
  }

  ngOnInit() {
    const params = this.route.snapshot.queryParams;
    this.originId = params['originId'];
    this.destId = params['destId'];

    if (this.originId) {
      this.changeWarehouseOrderService.loadProducts(this.originId);
    }
  }
}
