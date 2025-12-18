import { inject, Injectable } from '@angular/core';
import { OrderProduct, OrderProductResponse } from '@interfaces/likut/change-warehouse';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';

@Injectable({
  providedIn: 'root',
})
export class ChangeWarehouseOrderService {
  private httpService = inject(HttpService);
  private products: OrderProduct[] = [];
  public products$: BehaviorSubject<OrderProduct[]> = new BehaviorSubject<OrderProduct[]>([]);

  public fetchProducts(warehouseId: string): Observable<OrderProductResponse> {
    const url = `/mobil/likut/LikutInvByEitur/${warehouseId}`;
    return this.httpService.get(url);
  }

  public loadProducts(warehouseId: string) {
    const response = this.fetchProducts(warehouseId);
    response.subscribe((res) => {
      this.products = res.recordset;
      this.products$.next(this.products);
    });
  }
}
