import { inject, Injectable } from '@angular/core';
import { OrderProduct, OrderProductResponse } from '@interfaces/likut/change-warehouse';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { HttpService } from 'src/app/shared/services/http.service';
import { StoreService } from '@services/store.service';

@Injectable({
  providedIn: 'root',
})
export class ChangeWarehouseOrderService {
  private httpService: HttpService = inject(HttpService);
  private storeService = inject(StoreService);
  private _products$ = new BehaviorSubject<OrderProduct[]>([]);
  private _selectedIds$ = new BehaviorSubject<Set<string>>(new Set());

  private originWarehouseId: string | null = null;
  private destinationWarehouseId: string | null = null;

  public products$ = this._products$.asObservable();
  public selectedProducts$: Observable<OrderProduct[]> = combineLatest([
    this._products$,
    this._selectedIds$,
  ]).pipe(
    map(([products, selectedIds]) => products.filter((p) => p.id && selectedIds.has(p.id))),
    shareReplay(1)
  );

  public setupService(originWarehouseId: string, destinationWarehouseId: string) {
    this.originWarehouseId = originWarehouseId;
    this.destinationWarehouseId = destinationWarehouseId;
    this.loadProducts();
  }

  public fetchProducts(): Observable<OrderProductResponse> {
    const url = `/mobil/likut/LikutInvByEitur/${this.originWarehouseId}`;
    return this.httpService.get<OrderProductResponse>(url);
  }

  public loadProducts(): void {
    this.fetchProducts().subscribe({
      next: (res) => this.proccessResponse(res),
      error: (error) => console.error('Error loading products:', error),
    });
  }

  private proccessResponse({ recordset }: OrderProductResponse) {
    const products = recordset.map((item) => ({
      ...item,
      id: crypto.randomUUID(),
    }));
    this._products$.next(products);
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

  public finishOrder() {
    const products = this._products$.value.filter((p) => this.isProductSelected(p));
    const CreatedDate = new Date().toISOString();
    const moveNum = `${new Date().getTime().toString()}${this.storeService.AgentIdConnected}`;

    const subPayload = products.map((p, index) => ({
      table: 'sub',
      ProductId: p.ProductId,
      QtyOrder: p.totalQTY,
      PackQtyOrder: p.totalpackQTY,
      EiturFrom: p.Eitur,
      Product_Name: p.Product_Name,
      MoveNum: moveNum,
      WarehouseToId: this.destinationWarehouseId,
      WarehouseFromId: this.originWarehouseId,
      LineNum: index + 1,
      DocType: '56',
      Count: 0,
      Status: '0',
      Tokef: p.Tokef,
    }));

    const mainPayload = {
      table: 'main',
      MoveNum: moveNum,
      WarehouseID: this.originWarehouseId,
      DestWarehouseID: this.destinationWarehouseId,
      UserID: this.storeService.AgentIdConnected,
      Status: '0',
      CreatedDate: CreatedDate,
      DocType: '56',
      Count: 0,
      ClientID: '',
    };

    const payload = [...subPayload, mainPayload];
    return this.httpService.post('/mobil/likut/finish-task-as-wmove-order', payload);
  }
}
