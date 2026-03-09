import { Injectable } from '@angular/core';
import { StoreService } from './store.service';
import { decompress } from 'lz-string';
import { Product } from '../Interfaces/product';
import { firstValueFrom } from 'rxjs';
import { StockOriginal } from '@interfaces/SQL-morning-responses';

@Injectable({
  providedIn: 'root',
})
export class DohotMotzarimMlayService {
  public warehouseStock: StockOriginal[] = [];

  constructor(private storeService: StoreService) {}

  public getStoredProducts(): Product[] | null {
    const raw = localStorage.getItem('AllProducts');
    if (!raw) return null;

    try {
      const unzipped = decompress(raw);
      return JSON.parse(unzipped) || [];
    } catch (err) {
      console.error('Failed to parse products from storage:', err);
      return null;
    }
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
    const res = await firstValueFrom(this.storeService.RefreshMlayServiceDefault1());
    return typeof res === 'string' ? [] : res?.recordset || [];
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
    const warehouseStock = await this.fetchWarehouseStock();
    this.warehouseStock = warehouseStock;
    const stockOriginal = localStorage.getItem('StockOriginal');

    if (stockOriginal) {
      this.handleSetupOriginalStock(products, stockOriginal);
    }
    return warehouseStock;
  }

  handleSetupOriginalStock(products: Product[], stockOriginal: string) {
    const productsSet = new Set(products.map((prod) => prod.ProductId.toLowerCase()));
    const stock: StockOriginal[] = JSON.parse(decompress(stockOriginal));

    if (stock.length) {
      const filteredStock = stock.filter((stock) =>
        productsSet.has(stock.StockItemCode.toLowerCase())
      );

      if (filteredStock.length) {
        this.warehouseStock = filteredStock;
      }
    }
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
