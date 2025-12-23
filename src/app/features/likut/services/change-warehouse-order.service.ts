import { inject, Injectable } from '@angular/core';
import { OrderProduct, OrderProductResponse } from '@interfaces/likut/change-warehouse';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { HttpService } from 'src/app/shared/services/http.service';

@Injectable({
  providedIn: 'root',
})
export class ChangeWarehouseOrderService {
  private httpService: HttpService = inject(HttpService);
  private _products$ = new BehaviorSubject<OrderProduct[]>([]);
  private _selectedIds$ = new BehaviorSubject<Set<string>>(new Set());

  private _warehouseId: string | null = null;

  public products$ = this._products$.asObservable();
  public selectedProducts$: Observable<OrderProduct[]> = combineLatest([
    this._products$,
    this._selectedIds$,
  ]).pipe(
    map(([products, selectedIds]) => products.filter((p) => p.id && selectedIds.has(p.id))),
    shareReplay(1)
  );

  public setupService(warehouseId: string) {
    this._warehouseId = warehouseId;
    this.loadProducts(warehouseId);
  }

  public fetchProducts(warehouseId: string): Observable<OrderProductResponse> {
    const url = `/mobil/likut/LikutInvByEitur/${warehouseId}`;
    return this.httpService.get<OrderProductResponse>(url);
  }

  public loadProducts(warehouseId: string) {
    this.fetchProducts(warehouseId)
      .pipe(
        tap((res) => {
          const productsWithIds = res.recordset.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
          }));
          this._products$.next(productsWithIds);
        })
      )
      .subscribe();
  }

  public toggleProductSelection(product: OrderProduct) {
    if (!product.id) return;

    const currentIds = new Set(this._selectedIds$.value);
    if (currentIds.has(product.id)) {
      currentIds.delete(product.id);
    } else {
      currentIds.add(product.id);
    }
    this._selectedIds$.next(currentIds);
  }

  public removeSelectedProduct(product: OrderProduct) {
    if (!product.id) return;

    const currentIds = new Set(this._selectedIds$.value);
    if (currentIds.has(product.id)) {
      currentIds.delete(product.id);
      this._selectedIds$.next(currentIds);
    }
  }

  public isProductSelected(product: OrderProduct): boolean {
    return !!product.id && this._selectedIds$.value.has(product.id);
  }

  public resetSelection() {
    this._selectedIds$.next(new Set());
  }
}
