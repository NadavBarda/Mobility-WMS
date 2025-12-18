import { inject, Injectable } from '@angular/core';
import { OrderProduct, OrderProductResponse } from '@interfaces/likut/change-warehouse';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';

@Injectable({
  providedIn: 'root',
})
export class ChangeWarehouseOrderService {
  private httpService: HttpService = inject(HttpService);
  private products: OrderProduct[] = [];
  public products$: BehaviorSubject<OrderProduct[]> = new BehaviorSubject<OrderProduct[]>([]);

  public fetchProducts(warehouseId: string): Observable<OrderProductResponse> {
    const url = `/mobil/likut/LikutInvByEitur/${warehouseId}`;
    return this.httpService.get<OrderProductResponse>(url);
  }

  public loadProducts(warehouseId: string) {
    this.fetchProducts(warehouseId).subscribe((res) => {
      this.products = res.recordset;
      this.products$.next(this.products);
    });
  }
}
