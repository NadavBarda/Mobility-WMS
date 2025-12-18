import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChangeWarehouseOrderService } from '../../services/change-warehouse-order.service';
import { HttpService } from 'src/app/shared/services/http.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-change-warehouse-order',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  templateUrl: './change-warehouse-order.component.html',
  styleUrls: ['./change-warehouse-order.component.scss'],
})
export class ChangeWarehouseOrderComponent implements OnInit {
  private changeWarehouseOrderService = inject(ChangeWarehouseOrderService);
  private route = inject(ActivatedRoute);
  public httpService = inject(HttpService);

  public products$ = this.changeWarehouseOrderService.products$;
  public originId: string | null = null;
  public destId: string | null = null;

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.originId = params['originId'];
      this.destId = params['destId'];

      if (this.originId) {
        this.changeWarehouseOrderService.loadProducts(this.originId);
      }
    });
  }
}
