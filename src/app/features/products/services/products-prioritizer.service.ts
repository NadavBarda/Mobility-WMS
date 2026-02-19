import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';
import { PrioritizerProduct } from '@interfaces/prioritizer-products';
import { RecordsetResponse } from '@interfaces/recordset-response';

type ProductSettings = Omit<PrioritizerProduct, 'IsActive'>;

@Injectable()
export class ProductsPrioritizerService {
  private httpService = inject(HttpService);

  private readonly _products = new BehaviorSubject<PrioritizerProduct[]>([]);
  public readonly products$ = this._products.asObservable();

  public loading$ = this.httpService.loading$.asObservable();

  public getProducts() {
    this.httpService
      .get<RecordsetResponse<ProductSettings>>('/mobil/reports/productSettings')
      .subscribe((res) => this._products.next(res.recordset.map(this.parseProduct)));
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
