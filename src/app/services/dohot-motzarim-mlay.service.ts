import { inject, Injectable } from '@angular/core';
import { StoreService } from './store.service';
import { decompress } from 'lz-string';
import { Product } from '../Interfaces/product';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { StockOriginal } from '@interfaces/SQL-morning-responses';
import { ProductsDbService } from '../shared/services/db/products.service';

@Injectable({
  providedIn: 'root',
})
export class DohotMotzarimMlayService {
  private warehouseStockSubject = new BehaviorSubject<StockOriginal[]>([]);
  public warehouseStock$ = this.warehouseStockSubject.asObservable();
  private storeService = inject(StoreService);
  private productDbService = inject(ProductsDbService);

  get warehouseStock(): StockOriginal[] {
    return this.warehouseStockSubject.value;
  }

  public async getStoredProducts(): Promise<Product[]> {
    try {
      const products = await this.productDbService.getAllProducts();
      return products as Product[];
    } catch (error) {
      console.error('Failed to fetch products from storage:', error);
      return [];
    }

    // const raw = localStorage.getItem('AllProducts');
    // if (!raw) return null;

    // try {
    //   const unzipped = decompress(raw);
    //   return JSON.parse(unzipped) || [];
    // } catch (err) {
    //   console.error('Failed to parse products from storage:', err);
    //   return null;
    // }
  }

  public async init(products: Product[]) {
    const rawData = await this.fetchMlayData();
    await this.loadWarehouseStock(products);
    const productMap = this.createProductMap(products);
    const { hasMlyImp } = this.processStockUpdates(rawData, productMap);
    return hasMlyImp;
  }

  public calculateAverageNameLength(products: Product[]): number {
    if (products.length === 0) return 0;

    const totalLength = products.reduce((acc, p) => acc + (p.Product_Name?.length || 0), 0);
    return Math.ceil(totalLength / products.length);
  }

  public cleanProductNames(products: Product[]): void {
    if (this.storeService.CustomerInformation?.CustExtra5 !== '1') return;

    const regex = /[/xr\-\+]/gi;
    products.forEach((p) => {
      if (p.Product_Name) {
        p.Product_NameD = p.Product_Name;
        p.Product_Name = p.Product_Name.replace(regex, '');
      }
    });
  }

  public async fetchMlayData(): Promise<any[]> {
    try {
      const res = await firstValueFrom(this.storeService.RefreshMlayServiceDefault1());
      console.log(res);

      return typeof res === 'string' ? [] : res?.recordset || [];
    } catch (error) {
      console.error('Failed to fetch Mlay data:', error);
      return [];
    }
  }

  public createProductMap(products: Product[]): Record<string, Product> {
    return products.reduce((acc, curr) => {
      acc[curr.ProductId] = curr;
      return acc;
    }, {} as Record<string, Product>);
  }

  public processStockUpdates(
    data: any[],
    productMap: Record<string, Product>
  ): { hasMlyImp: boolean } {
    let hasMlyImp = false;
    data.forEach((item) => {
      if ('mlyimp' in item) hasMlyImp = true;

      const product = productMap[item.it];
      if (product) {
        product.Stock = item.mly;
        if ('mlyimp' in item) product.futureStock = item.mlyimp;
      }
    });
    return { hasMlyImp };
  }

  public async loadWarehouseStock(products: Product[]) {
    let warehouseStock = await this.fetchWarehouseStock();
    const stockOriginal = localStorage.getItem('StockOriginal');

    if (stockOriginal) {
      warehouseStock = this.handleSetupOriginalStock(products, stockOriginal) ?? warehouseStock;
    }
    this.warehouseStockSubject.next(warehouseStock);
  }

  handleSetupOriginalStock(products: Product[], stockOriginal: string) {
    const productsSet = new Set(products.map((prod) => prod.ProductId.toLowerCase()));
    const stock: StockOriginal[] = JSON.parse(decompress(stockOriginal));
    return stock?.filter((item) => productsSet.has(item.StockItemCode.toLowerCase())) ?? [];
  }

  private async fetchWarehouseStock() {
    try {
      const res = (await firstValueFrom(this.storeService.getStockFromStockTable())) as any;
      return res?.recordset || [];
    } catch (error) {
      console.error('Failed to fetch warehouse stock:', error);
      return [];
    }
  }
}
