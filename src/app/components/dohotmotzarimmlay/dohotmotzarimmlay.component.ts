import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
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
    ProductSearch: ['', Validators.required],
    SectionSearch: ['', Validators.required],
    Yehidot: ['', Validators.required],
    Arizot: ['', Validators.required],
    ChangePrice: ['', Validators.required],
    ChangeDiscount: ['', Validators.required],
    HearaForProduct: ['', Validators.required],
    Bonus: ['', Validators.required],
    BonusArizot: ['', Validators.required],
  });
  public AllProducts: Product[];
  public AllProductsSearch: Product[];

  public MlayOne = true;
  public IdOne = false;
  public NameOne = false;
  public PriceOne = false;

  public toogleInputNew = false;

  public Mlayres;

  public Loading = false;

  reportSearch = null;

  nameLengthAverage = 0;

  windowWidth = window.innerWidth;

  shouldProductPopupShow;
  document = document;

  ItemExtraDetails = [];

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
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem('CustomerInformation') !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
      }
    }
    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
      this._ss.UserNameConnected = localStorage.getItem('UserName');
      this._ss.AgentIdConnected = localStorage.getItem('AgentId');
    } else {
      this.router.navigate(['login']);
    }
  }

  private loadAndProcessProducts(): void {
    if (localStorage.getItem('AllProducts') === null) {
      this.router.navigate(['clients']);
      return;
    }

    this.Loading = true;

    const unzipped = decompress(localStorage.getItem('AllProducts'));
    this.AllProducts = JSON.parse(unzipped);

    console.log(this.AllProducts);

    for (let z = 0; z < this.AllProducts.length; z++) {
      this.nameLengthAverage += this.AllProducts[z].Product_Name.length;
    }

    this.nameLengthAverage = Math.ceil(this.nameLengthAverage / this.AllProducts.length);

    // Take Of / And r For Tires Up //
    if (this._ss.CustomerInformation.CustExtra5 === '1') {
      for (let x = 0; x < this.AllProducts.length; x++) {
        this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name;
        this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name.replace(
          /[/xr\-\+]/gi,
          ''
        );
      }
    }
    ///// Take Of / And r For Tires Down/////

    this.getItemExtras();
    this.fetchMlayDataAndSort();
  }

  private fetchMlayDataAndSort(): void {
    const ProductDict = this.AllProducts.reduce((acc, curr) => {
      acc[curr.ProductId] = curr;
      return acc;
    }, {});

    this._ss.RefreshMlayServiceDefault1().subscribe(
      (res) => {
        this.Mlayres = res;
        this.Mlayres = this.Mlayres.recordset;
        for (let y = 0; y < this.Mlayres.length; y++) {
          this.hasMlyImp ||= 'mlyimp' in this.Mlayres[y];
          const product = ProductDict[this.Mlayres[y].it];
          if (!product) {
            continue;
          }
          product.Stock = this.Mlayres[y].mly;
          if (this.hasMlyImp) {
            product.futureStock = this.Mlayres[y].mlyimp;
          }
        }
        if (this.hasMlyImp) {
          console.log('has mlyimp column, displaying future stock');
        }
        // }

        this.AllProductsSearch = this.AllProducts;

        setTimeout(() => {
          this.sort('Stock', 'AllProducts');
          this.Loading = false;
        }, 1000);
      },
      (err) => {
        this.AllProductsSearch = this.AllProducts;

        // this.refreshSubjects()

        setTimeout(() => {
          this.sort('Stock', 'AllProducts');
          this.Loading = false;
        }, 1000);
      }
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByFnProduct(ap) {
    return ap.ProductId;
  }

  productToShowInPopup = [];

  handlePopup(ProductId: string) {
    // ProductId = ProductId.toLowerCase()

    const comparer = ProductId.toLowerCase();

    this.productToShowInPopup = this.ItemExtraDetails.filter(
      (search) => search.ProductID.toLowerCase() === comparer
    ).map((pop) => ({ ...pop, ProductID: ProductId }));
  }

  getItemExtras() {
    this._ss.getItemExtraProducts().subscribe({
      next: (res: any) => {
        if (res?.recordset?.length) {
          this.ItemExtraDetails = res.recordset;
        }
      },
      error: (err) => {},
    });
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

  searchFocus(value): void {
    this.searchActive = value;
  }

  public SearchClear() {
    this.AllProducts = this.AllProductsSearch;

    this.toogleInputNew = false;
    this.form.reset();

    // this.refreshSubjects()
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

    // if the search term is less than 3 characters, search in Product_Name and ProductId
    // if the search term is more than 3 characters, search in Product_Name, ProductId and ItemBarcode

    const keyToSearch: (keyof Product)[] = ['Product_Name', 'ProductId'];
    if (prodSearch.length > 2) {
      keyToSearch.push('ItemBarcode');
    }

    this.AllProducts = genericSearch(this.AllProductsSearch, prodSearch, keyToSearch, 100);
  }
}
