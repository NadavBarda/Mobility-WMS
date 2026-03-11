import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';
import { PrioritizerProduct } from '@interfaces/prioritizer-products';
import { RecordsetResponse } from '@interfaces/recordset-response';

type ProductSettings = Omit<PrioritizerProduct, 'IsActive'>;

@Injectable()
export class ProductsPrioritizerService {
  private httpService = inject(HttpService);

  private readonly _products = new BehaviorSubject<PrioritizerProduct[]>([]);
  public readonly products$ = this._products.asObservable();

  private readonly _filter = new BehaviorSubject<'all' | 'active' | 'inactive'>('all');
  private readonly _search = new BehaviorSubject<string>('');

  public loading$ = this.httpService.loading$;

  public readonly filteredProducts$ = combineLatest([
    this.products$,
    this._filter,
    this._search,
  ]).pipe(
    map(([products, filter, search]) => {
      let filtered = products;

      // Filter by status
      if (filter !== 'all') {
        const isActive = filter === 'active' ? 1 : 0;
        filtered = filtered.filter((p) => p.IsActive === isActive);
      }

      // Filter by search term
      if (search) {
        const searchTerm = search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.ProductName.toLowerCase().includes(searchTerm) ||
            p.ProductId.toString().includes(searchTerm)
        );
      }

      return filtered;
    })
  );

  public getProducts() {
    this.httpService
      .get<RecordsetResponse<ProductSettings>>('/mobil/reports/productSettings')
      .subscribe((res) => this._products.next(res.recordset.map(this.parseProduct)));
  }

  public setFilter(filter: 'all' | 'active' | 'inactive') {
    this._filter.next(filter);
  }

  public setSearch(term: string) {
    this._search.next(term);
  }

  public updateProductStatus(productId: string, pushActive: number) {
    return this.httpService.get<void>(
      `/mobil/reports/productSettings-Push-Update/${productId}/${pushActive}`
    );
  }

  private parseProduct(product: ProductSettings): PrioritizerProduct {
    return {
      ProductId: product.ProductId,
      ProductName: product.ProductName,
      PushActive: product.PushActive,
      IsActive: product.PushActive,
    };
  }
}
