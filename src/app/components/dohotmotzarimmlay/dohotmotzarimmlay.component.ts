import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { decompress } from 'lz-string';
import {
  Subject,
  takeUntil,
  debounceTime,
  distinctUntilChanged,
  finalize,
  firstValueFrom,
} from 'rxjs';
import { genericSearch } from '../../Utility/search.util';
import { Product } from '../../Interfaces/product';

@Component({
  selector: 'app-dohotmotzarimmlay',
  templateUrl: './dohotmotzarimmlay.component.html',
  styleUrls: ['./dohotmotzarimmlay.component.scss'],
})
export class DohotmotzarimmlayComponent implements OnInit, OnDestroy {
  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) {}

  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;
  history = history;

  public form = this._fb.group({
    ProductSearch: [''],
  });
  public AllProducts: Product[];
  public AllProductsSearch: Product[];

  public MlayOne = true;
  public IdOne = false;
  public NameOne = false;
  public PriceOne = false;

  public toogleInputNew = false;
  public Mlayres: any[];
  public Loading = false;
  reportSearch: any = null;
  nameLengthAverage = 0;
  windowWidth = window.innerWidth;
  shouldProductPopupShow: boolean = false;
  document = document;
  ItemExtraDetails: any[] = [];

  hasMlyImp = false;

  destroy$ = new Subject<void>();

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.initSearchSubscription();
    this.loadClientInformation();
    this.loadAndProcessProducts();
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

    // 1. Handle missing credentials early (The "Guard")
    if (!UserName || !AgentId) {
      this.router.navigate(['login']);
      return;
    }

    // 2. Assign session data
    this._ss.UserNameConnected = UserName;
    this._ss.AgentIdConnected = AgentId;

    // 3. Handle Customer Information only if service is empty
    if (this._ss.CustomerInformation || !CustomerInformation) return;

    const decompressed = decompress(CustomerInformation);
    this._ss.CustomerInformation = JSON.parse(decompressed);
  }

  private loadAndProcessProducts(): void {
    if (!localStorage.getItem('AllProducts')) {
      this.router.navigate(['clients']);
      return;
    }

    this.Loading = true;

    const unzipped = decompress(localStorage.getItem('AllProducts'));
    this.AllProducts = JSON.parse(unzipped);

    for (let z = 0; z < this.AllProducts.length; z++) {
      this.nameLengthAverage += this.AllProducts[z].Product_Name.length;
    }

    this.nameLengthAverage = Math.ceil(this.nameLengthAverage / this.AllProducts.length);

    const regex = /[/xr\-\+]/gi;

    if (this._ss.CustomerInformation.CustExtra5 === '1') {
      this.AllProducts.forEach((p) => (p.Product_Name = p.Product_Name.replace(regex, '')));
    }

    this.getItemExtras();
    this.fetchMlayDataAndSort();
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

  // 1. Fetching Logic
  private async fetchMlayData(): Promise<any[]> {
    const res = await firstValueFrom(this._ss.RefreshMlayServiceDefault1());
    return typeof res === 'string' ? [] : res?.recordset || [];
  }

  // 2. Mapping Logic
  private createProductMap(): Record<string, any> {
    return this.AllProducts.reduce((acc, curr) => {
      acc[curr.ProductId] = curr;
      return acc;
    }, {} as Record<string, any>);
  }

  // 3. Processing Logic
  private processStockUpdates(data: any[], productMap: Record<string, any>): void {
    data.forEach((item) => {
      // Check for property existence
      if ('mlyimp' in item) this.hasMlyImp = true;

      const product = productMap[item.it];
      if (product) {
        product.Stock = item.mly;
        // Use the class property to ensure consistency across the loop
        if (this.hasMlyImp) product.futureStock = item.mlyimp;
      }
    });
  }

  private finalizeUIState(): void {
    this.AllProductsSearch = [...this.AllProducts];
    this.sort('Stock', 'AllProducts');
    this.Loading = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByFnProduct(index: number, ap: Product) {
    return ap.ProductId;
  }

  productToShowInPopup: any[] = [];

  handlePopup(ProductId: string) {
    // ProductId = ProductId.toLowerCase()

    const comparer = ProductId.toLowerCase();

    this.productToShowInPopup = this.ItemExtraDetails.filter(
      (search) => search.ProductID.toLowerCase() === comparer
    ).map((pop) => ({ ...pop, ProductID: ProductId }));
  }

  getItemExtras() {
    this._ss
      .getItemExtraProducts()
      .subscribe((res: any) => res?.recordset?.length && (this.ItemExtraDetails = res.recordset));
  }

  public BackToDohot() {
    this.router.navigate(['dohot-motzarim']);
  }

  sortDirection: { [key: string]: boolean } = {};

  sort(valueToSortBy: string, arrayToSort: string) {
    const currentDirection = this.sortDirection[valueToSortBy];
    this.sortDirection = {};
    this.sortDirection[valueToSortBy] = !currentDirection;

    const collator = new Intl.Collator('he', { numeric: true, sensitivity: 'base' });

    if (currentDirection) {
      this[arrayToSort].sort((a, b) => collator.compare(a[valueToSortBy], b[valueToSortBy]));
    } else {
      this[arrayToSort].sort((a, b) => collator.compare(b[valueToSortBy], a[valueToSortBy]));
    }
  }

  public SearchClear() {
    this.AllProducts = this.AllProductsSearch;

    this.toogleInputNew = false;
    this.form.reset();
  }

  public toogleInputFunction() {
    this.toogleInputNew = true;
  }

  public SearchProducts() {
    this.toogleInputNew = true;
    window.scrollTo(0, 0);

    const prodSearch = this.form.controls.ProductSearch.value?.toLowerCase?.() || '';

    if (!prodSearch) {
      this.toogleInputNew = false;
      this.AllProducts = genericSearch(this.AllProductsSearch, '', [], 100);
      return;
    }

    const keyToSearch: (keyof Product)[] = ['Product_Name', 'ProductId'];
    if (prodSearch.length > 2) {
      keyToSearch.push('ItemBarcode');
    }

    this.AllProducts = genericSearch(this.AllProductsSearch, prodSearch, keyToSearch, 100);
  }
}
