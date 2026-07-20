import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { HttpService } from '../../../shared/services/http.service';
import { StoreService } from '@services/store.service';
import { Product } from 'src/app/Interfaces/product';
import { ProductsDbService } from 'src/app/shared/services/db/products.service';

export interface ProductGridViewModel {
  products: Product[];
  productRows: Product[][];
  filteredCount: number;
  isLoading: boolean;
  searchTerm: string;
  columnsCount: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductGridService {
  private httpService = inject(HttpService);
  private storeService = inject(StoreService);
  private productsDbService = inject(ProductsDbService);

  private productsSubject = new BehaviorSubject<Product[]>([]);
  private isLoadingSubject = new BehaviorSubject<boolean>(true);
  private searchTermSubject = new BehaviorSubject<string>('');
  private columnsCountSubject = new BehaviorSubject<number>(5);

  public readonly vm$: Observable<ProductGridViewModel> = combineLatest([
    this.productsSubject.asObservable(),
    this.searchTermSubject.asObservable(),
    this.columnsCountSubject.asObservable(),
    this.isLoadingSubject.asObservable(),
  ]).pipe(
    map(([products, searchTerm, columnsCount, isLoading]) => {
      let filtered = products;
      const term = searchTerm.toLowerCase().trim();
      if (term) {
        filtered = products.filter(
          (p) =>
            p.ProductId.toLowerCase().includes(term) ||
            (p.Product_Name && p.Product_Name.toLowerCase().includes(term))
        );
      }

      const rows: Product[][] = [];
      for (let i = 0; i < filtered.length; i += columnsCount) {
        rows.push(filtered.slice(i, i + columnsCount));
      }

      return {
        products,
        productRows: rows,
        filteredCount: filtered.length,
        isLoading,
        searchTerm,
        columnsCount,
      };
    })
  );

  public updateSearchTerm(term: string): void {
    this.searchTermSubject.next(term);
  }

  public updateColumnsCount(count: number): void {
    this.columnsCountSubject.next(count);
  }

  public async fetchProducts(): Promise<void> {
    this.isLoadingSubject.next(true);

    // 1. Try StoreService memory cache
    if (this.storeService.AllProductsFromLocalStorage?.length) {
      this.productsSubject.next(this.storeService.AllProductsFromLocalStorage);
      this.isLoadingSubject.next(false);
      return;
    }

    // 2. Try Dexie DB cache
    try {
      const dbProducts = await this.productsDbService.getAllProducts();
      if (dbProducts && dbProducts.length > 0) {
        const typedProducts = dbProducts as Product[];
        this.productsSubject.next(typedProducts);
        this.storeService.AllProductsFromLocalStorage = typedProducts;
        if (typeof this.storeService.createAllProductsDictionary === 'function') {
          this.storeService.createAllProductsDictionary();
        }
        this.isLoadingSubject.next(false);
        return;
      }
    } catch (e) {
      console.error('Error parsing cached AllProducts from Dexie DB:', e);
    }

    // 3. Fallback to API call using HttpService & persist to Dexie DB
    const agentId = this.storeService.AgentIdConnected || '';
    this.httpService
      .get<any>(`mobil/user/allproducts/${agentId}`)
      .pipe(
        catchError((err) => {
          console.error('Error fetching products:', err);
          return of({ recordset: [] });
        })
      )
      .subscribe(async (res) => {
        let fetchedProducts: Product[] = [];
        if (res && res.recordset) {
          fetchedProducts = res.recordset;
        } else if (Array.isArray(res)) {
          fetchedProducts = res;
        }

        if (fetchedProducts.length) {
          this.productsSubject.next(fetchedProducts);
          this.storeService.AllProductsFromLocalStorage = fetchedProducts;
          if (typeof this.storeService.createAllProductsDictionary === 'function') {
            this.storeService.createAllProductsDictionary();
          }
          await this.productsDbService.saveAll(fetchedProducts);
        } else {
          this.productsSubject.next([]);
        }
        this.isLoadingSubject.next(false);
      });
  }

  public getProductImageUrl(product: Product): string {
    const imageDomain = this.storeService.CustomerInformation?.CustImageDomain || '';
    const filename = product.ProductId;

    if (!filename) {
      return 'assets/images/placeholder.png';
    }

    if (filename.includes('/') || filename.includes('http')) {
      return filename;
    }

    return `${imageDomain}/${encodeURI(filename)}.jpg`;
  }

  public uploadProductImage(productId: string, file: File): Observable<any> {
    const renamedFile = new File([file], `${productId}.jpg`, { type: 'image/jpeg' });
    const formData = new FormData();
    formData.append('file', renamedFile);
    return this.httpService.post<any>('/mobil/new-image/product', formData);
  }
}
