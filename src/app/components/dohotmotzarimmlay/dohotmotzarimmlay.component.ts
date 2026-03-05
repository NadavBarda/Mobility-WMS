import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { decompress } from 'lz-string';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { genericSearch } from '../../Utility/search.util';
import { Product } from '../../Interfaces/product';
import { DohotMotzarimMlayService } from 'src/app/services/dohot-motzarim-mlay.service';

@Component({
  selector: 'app-dohotmotzarimmlay',
  templateUrl: './dohotmotzarimmlay.component.html',
  styleUrls: ['./dohotmotzarimmlay.component.scss'],
})
export class DohotmotzarimmlayComponent implements OnInit, OnDestroy {
  storeService = inject(StoreService);
  router = inject(Router);
  fb = inject(FormBuilder);
  dmlayService = inject(DohotMotzarimMlayService);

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
    const products = this.dmlayService.getStoredProducts();
    if (!products) {
      this.router.navigate(['clients']);
      return;
    }

    this.Loading = true;
    this.AllProducts = products;

    this.nameLengthAverage = this.dmlayService.calculateAverageNameLength(this.AllProducts);
    this.dmlayService.cleanProductNames(this.AllProducts);

    this.getItemExtras();
    this.fetchMlayDataAndSort();
  }

  private async fetchMlayDataAndSort(): Promise<void> {
    this.Loading = true;

    try {
      const rawData = await this.dmlayService.fetchMlayData();
      const productMap = this.dmlayService.createProductMap(this.AllProducts);
      const { hasMlyImp } = this.dmlayService.processStockUpdates(rawData, productMap);
      this.hasMlyImp = hasMlyImp;
    } catch (err) {
      console.error('Error fetching Mlay data:', err);
    } finally {
      this.finalizeUIState();
    }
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
