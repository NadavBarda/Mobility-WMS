import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChangeWarehouseOrderService } from '../../services/change-warehouse-order.service';
import { HttpService } from 'src/app/shared/services/http.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeWarehouseHeaderComponent } from '@components/change-warehouse/change-warehouse-header/change-warehouse-header.component';
import { ChangeWarehouseOrderHeaderComponent } from './change-warehouse-order-header/change-warehouse-order-header.component';
import { LikutService } from '@services/likut.service';
import { TextService } from '@services/text.service';
import { StoreService } from '@services/store.service';
import { MatDialog } from '@angular/material/dialog';
import { ProductSelectionPopupComponent } from './product-selection-popup/product-selection-popup.component';
import { OrderItemComponent } from './order-item/order-item.component';
import { OrderProduct } from 'src/app/Interfaces/likut/change-warehouse';
import { FinishTaskPopupComponent } from './finish-task-popup/finish-task-popup.component';
import { take } from 'rxjs/operators';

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
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  public textService = inject(TextService);
  public httpService = inject(HttpService);
  public likutService = inject(LikutService);
  public storeService = inject(StoreService);
  private changeWarehouseOrderService = inject(ChangeWarehouseOrderService);

  public products$ = this.changeWarehouseOrderService.selectedProducts$;
  public teudaName: string = 'בחירת פריטים למעבר';
  public searchControl = new FormControl('');

  // Events

  handleAddProductClick() {
    this.dialog.open(ProductSelectionPopupComponent, {
      width: '90%',
      maxWidth: '800px',
      maxHeight: '90vh',
      direction: 'rtl',
    });
  }

  handleFinishTask() {
    this.changeWarehouseOrderService.selectedProducts$.pipe(take(1)).subscribe((products) => {
      const dialogRef = this.dialog.open(FinishTaskPopupComponent, {
        width: '90%',
        maxWidth: '600px',
        maxHeight: '80vh',
        direction: 'rtl',
        data: products,
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          this.changeWarehouseOrderService.finishOrder().subscribe(
            () => {
              console.log('Order finished successfully');
              this.router.navigate(['/home']);
            },
            (error) => {
              console.error(error);
            }
          );
        }
      });
    });
  }

  removeProduct(product: OrderProduct) {
    this.changeWarehouseOrderService.removeSelectedProduct(product);
  }

  // Lifecycle

  ngOnInit() {
    const params = this.route.snapshot.queryParams;
    const originId = params['originId'];
    const destId = params['destId'];

    if (!originId || !destId) {
      this.router.navigate(['/home']);
      return;
    }

    this.changeWarehouseOrderService.setupService(originId, destId);
  }

  ngOnDestroy(): void {
    this.changeWarehouseOrderService.resetSelection();
  }
}
