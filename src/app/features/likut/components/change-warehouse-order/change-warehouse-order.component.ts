import { Component, inject, OnInit } from '@angular/core';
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
import { Location } from '@angular/common';

@Component({
  selector: 'app-change-warehouse-order',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    ChangeWarehouseHeaderComponent,
    ChangeWarehouseOrderHeaderComponent,
  ],
  templateUrl: './change-warehouse-order.component.html',
  styleUrls: ['./change-warehouse-order.component.scss'],
})
export class ChangeWarehouseOrderComponent implements OnInit {
  private changeWarehouseOrderService = inject(ChangeWarehouseOrderService);
  private route = inject(ActivatedRoute);
  public httpService = inject(HttpService);
  public likutService = inject(LikutService);
  public textService = inject(TextService);
  public storeService = inject(StoreService);
  private location = inject(Location);

  public products$ = this.changeWarehouseOrderService.products$;
  public originId: string | null = null;
  public destId: string | null = null;
  public teudaName: string = 'העברה בין מחסנים';
  public searchControl = new FormControl('');

  handleGoBack() {
    this.location.back();
  }

  openAddNewProductForMekabelPopup() {
    console.log('openAddNewProductForMekabelPopup');
  }

  ngOnInit() {
    const params = this.route.snapshot.queryParams;
    this.originId = params['originId'];
    this.destId = params['destId'];

    console.log(this.originId, this.destId);

    if (this.originId) {
      this.changeWarehouseOrderService.loadProducts(this.originId);
    }
  }
}
