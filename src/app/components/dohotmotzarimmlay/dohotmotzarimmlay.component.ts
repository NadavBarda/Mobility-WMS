import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { decompress } from 'lz-string';
import { Subject, takeUntil, debounceTime, distinctUntilChanged, firstValueFrom } from 'rxjs';
import { genericSearch } from '../../Utility/search.util';
import { Product } from '../../Interfaces/product';

@Component({
  selector: 'app-dohotmotzarimmlay',
  templateUrl: './dohotmotzarimmlay.component.html',
  styleUrls: ['./dohotmotzarimmlay.component.scss'],
})
export class DohotmotzarimmlayComponent implements OnInit, OnDestroy {
  constructor(public storeService: StoreService, public router: Router, private fb: FormBuilder) {}

  public showFilterPopup = false;
  public history = history;

  public form = this.fb.group({
    ProductSearch: [''],
  });

  public AllProducts: Product[] = [];
  public AllProductsSearch: Product[] = [];

  public Loading = false;
  public nameLengthAverage = 0;
  public windowWidth = window.innerWidth;
  public ItemExtraDetails: any[] = [];
  public hasMlyImp = false;
  public productToShowInPopup: any[] = [];
  public isMobile = window.innerWidth <= 768;

  private destroy$ = new Subject<void>();
  private sortDirection: Record<string, boolean> = {};

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.initSearchSubscription();
    this.loadClientInformation();
    this.loadAndProcessProducts();
  }

  get productNameWidth(): number | null {
    if (this.isMobile) return 160;
    return this.nameLengthAverage > 24 ? this.nameLengthAverage * 12 : null;
  }

  private initSearchSubscription(): void {
    this.form.controls.ProductSearch.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.SearchProducts();
      });
  }

  private loadClientInformation(): void {
    const { CustomerInformation, UserName, AgentId } = localStorage;

    if (!UserName || !AgentId) {
      this.router.navigate(['login']);
      return;
    }

    this.storeService.UserNameConnected = UserName;
    this.storeService.AgentIdConnected = AgentId;

    if (this.storeService.CustomerInformation || !CustomerInformation) return;

    const decompressed = decompress(CustomerInformation);
    this.storeService.CustomerInformation = JSON.parse(decompressed);
  }

  private loadAndProcessProducts(): void {
    const products = this.getStoredProducts();
    if (!products) {
      this.router.navigate(['clients']);
      return;
    }

    this.Loading = true;
    this.AllProducts = products;

    this.calculateAverageNameLength();
    this.cleanProductNames();

    this.getItemExtras();
    this.fetchMlayDataAndSort();
  }

  private getStoredProducts(): Product[] | null {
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

  private calculateAverageNameLength(): void {
    if (this.AllProducts.length === 0) {
      this.nameLengthAverage = 0;
      return;
    }

    const totalLength = this.AllProducts.reduce((acc, p) => acc + (p.Product_Name?.length || 0), 0);
    this.nameLengthAverage = Math.ceil(totalLength / this.AllProducts.length);
  }

  private cleanProductNames(): void {
    if (this.storeService.CustomerInformation?.CustExtra5 !== '1') return;

    const regex = /[/xr\-\+]/gi;
    this.AllProducts.forEach((p) => {
      if (p.Product_Name) {
        p.Product_Name = p.Product_Name.replace(regex, '');
      }
    });
  }

  private async fetchMlayDataAndSort(): Promise<void> {
    this.Loading = true;

    try {
      const rawData = await this.fetchMlayData();
      const productMap = this.createProductMap();
      this.processStockUpdates(rawData, productMap);
    } catch (err) {
      console.error('Error fetching Mlay data:', err);
    } finally {
      this.finalizeUIState();
    }
  }

  private async fetchMlayData(): Promise<any[]> {
    const res = await firstValueFrom(this.storeService.RefreshMlayServiceDefault1());
    return typeof res === 'string' ? [] : res?.recordset || [];
  }

  private createProductMap(): Record<string, Product> {
    return this.AllProducts.reduce((acc, curr) => {
      acc[curr.ProductId] = curr;
      return acc;
    }, {} as Record<string, Product>);
  }

  private processStockUpdates(data: any[], productMap: Record<string, Product>): void {
    data.forEach((item) => {
      if ('mlyimp' in item) this.hasMlyImp = true;

      const product = productMap[item.it];
      if (product) {
        product.Stock = item.mly;
        if (this.hasMlyImp) product.futureStock = item.mlyimp;
      }
    });
  }

  private finalizeUIState(): void {
    this.AllProductsSearch = [...this.AllProducts];
    this.sort('Stock');
    this.Loading = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByFnProduct(_index: number, ap: Product): string {
    return ap.ProductId;
  }

  handlePopup(ProductId: string): void {
    const comparer = ProductId.toLowerCase();
    this.productToShowInPopup = this.ItemExtraDetails.filter(
      (search) => search.ProductID?.toLowerCase() === comparer
    ).map((pop) => ({ ...pop, ProductID: ProductId }));
  }

  getItemExtras(): void {
    this.storeService.getItemExtraProducts().subscribe((res: any) => {
      if (res?.recordset?.length) {
        this.ItemExtraDetails = res.recordset;
      }
    });
  }

  public BackToDohot(): void {
    this.router.navigate(['dohot-motzarim']);
  }

  public sort(valueToSortBy: keyof Product): void {
    const currentDirection = !!this.sortDirection[valueToSortBy as string];
    this.sortDirection = { [valueToSortBy as string]: !currentDirection };

    const collator = new Intl.Collator('he', { numeric: true, sensitivity: 'base' });

    this.AllProducts.sort((a, b) => {
      const valA = a[valueToSortBy];
      const valB = b[valueToSortBy];

      // Handle null/undefined
      if (valA === undefined || valA === null) return currentDirection ? 1 : -1;
      if (valB === undefined || valB === null) return currentDirection ? -1 : 1;

      return currentDirection
        ? collator.compare(String(valA), String(valB))
        : collator.compare(String(valB), String(valA));
    });
  }

  public SearchClear(): void {
    this.AllProducts = [...this.AllProductsSearch];
    this.form.reset({ ProductSearch: '' }, { emitEvent: false });
  }

  public SearchProducts(): void {
    window.scrollTo(0, 0);

    const prodSearch = this.form.controls.ProductSearch.value?.toLowerCase?.() || '';

    if (!prodSearch) {
      this.AllProducts = [...this.AllProductsSearch];
      return;
    }

    const keyToSearch: (keyof Product)[] = ['Product_Name', 'ProductId'];
    if (prodSearch.length > 2) {
      keyToSearch.push('ItemBarcode');
    }

    this.AllProducts = genericSearch(this.AllProductsSearch, prodSearch, keyToSearch, 100);
  }
}
