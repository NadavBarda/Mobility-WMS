import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { decompress } from 'lz-string';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { genericSearch } from '../../Utility/search.util';
import { Product } from '../../Interfaces/product';
import { DohotMotzarimMlayService } from 'src/app/services/dohot-motzarim-mlay.service';
import { ColumnDefinition } from 'tabulator-tables';
import { ExcelService } from 'src/app/services/excel.service';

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
  excelService = inject(ExcelService);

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

  public mlayPopupProductName: string = '';
  public stockArrayToShow: any[] = [];
  public shouldStockPopupShow: boolean = false;

  public tabulatorColumns: ColumnDefinition[] = [];
  public tableHeight = 'calc(100vh - 200px)';

  private destroy$ = new Subject<void>();
  private nameField: keyof Product = 'Product_Name';
  private canOpenMlayPopup: boolean = false;

  constructor() {
    this.canOpenMlayPopup =
      this.storeService.CustomerInformation.GetOriginalStock !== '1' ||
      (this.storeService.Admin && this.storeService.Admin.toLowerCase().includes('b2b'));
  }

  ngOnInit(): void {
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
      .subscribe(() => this.SearchProducts());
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
      await this.dmlayService.loadWarehouseStock(this.AllProducts);
      const productMap = this.dmlayService.createProductMap(this.AllProducts);
      const { hasMlyImp } = this.dmlayService.processStockUpdates(rawData, productMap);
      this.hasMlyImp = hasMlyImp;
      // Trigger change detection for Tabulator by updating the reference
      this.AllProducts = [...this.AllProducts];
      console.log(this.AllProducts);
    } catch (err) {
      console.error('Error fetching Mlay data:', err);
    } finally {
      this.finalizeUIState();
    }
  }

  private finalizeUIState(): void {
    this.AllProductsSearch = [...this.AllProducts];
    this.initTabulatorColumns();
    this.Loading = false;
  }

  private initTabulatorColumns(): void {
    this.nameField =
      this.storeService.CustomerInformation?.CustExtra5 === '1' ? 'Product_NameD' : 'Product_Name';

    console.log(this.nameField);

    this.tabulatorColumns = [
      {
        title: 'שם פריט',
        field: this.nameField,
        headerHozAlign: 'center',
        hozAlign: 'right',
        formatter: 'textarea',
        width: this.isMobile ? 180 : this.productNameWidth || 250,
        responsive: 0,
        resizable: false,
        cellClick: (e, cell) => {
          e.stopPropagation();
          this.openMlayPopup(cell.getData() as Product);
        },
      },
      {
        title: 'מלאי',
        field: 'Stock',
        headerHozAlign: 'center',
        hozAlign: 'right',

        resizable: false,
        formatter: (cell) => {
          const val = cell.getValue();
          return new Intl.NumberFormat('he-IL', { useGrouping: true }).format(val || 0);
        },
        cellClick: (e, cell) => {
          e.stopPropagation();
          this.openMlayPopup(cell.getData() as Product);
        },
      },
      {
        title: 'מחיר',
        field: 'Price',
        headerHozAlign: 'center',
        hozAlign: 'right',

        resizable: false,
        formatter: (cell) => {
          const val = cell.getValue();
          return new Intl.NumberFormat('he-IL', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          }).format(val || 0);
        },
      },
    ];

    if (this.hasMlyImp) {
      this.tabulatorColumns.push({
        title: 'מלאי עתידי',
        field: 'futureStock',
        headerHozAlign: 'center',
        hozAlign: 'right',

        resizable: false,
        formatter: (cell) => {
          const val = cell.getValue();
          return new Intl.NumberFormat('he-IL', { useGrouping: true }).format(val || 0);
        },
      });
    }

    this.tabulatorColumns.push({
      title: 'קוד פריט',
      field: 'ProductId',
      headerHozAlign: 'right',
      hozAlign: 'right',

      resizable: false,
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onRowClick(product: Product): void {
    product && this.openMlayPopup(product);
  }

  openMlayPopup(product: Product) {
    if (!this.canOpenMlayPopup) return;
    this.mlayPopupProductName = product.Product_Name;
    const searchId = product.ProductId.toLowerCase();

    this.stockArrayToShow = this.dmlayService.warehouseStock
      .filter((s) => s.StockItemCode.toLowerCase() === searchId)
      .sort((a, b) => {
        const valA = a.StockOpen ?? a.Stock;
        const valB = b.StockOpen ?? b.Stock;
        return valB - valA;
      });

    if (!this.stockArrayToShow.length) return;

    this.shouldStockPopupShow = true;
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

    const ignoreRegexes = [/[/xr\-+]/gi];

    this.AllProducts = genericSearch(
      this.AllProductsSearch,
      prodSearch,
      keyToSearch,
      100,
      ignoreRegexes
    );
  }

  public downloadExcel(): void {
    const data = this.AllProducts.map((p) => {
      const obj: any = {
        'שם פריט': p[this.nameField],
        מלאי: p.Stock || 0,
        מחיר: p.Price || 0,
      };

      if (this.hasMlyImp) {
        obj['מלאי עתידי'] = p.futureStock || 0;
      }

      obj['קוד פריט'] = p.ProductId;

      return obj;
    });

    this.excelService.downloadCustomExcel(data, {
      filename: 'ריכוז מלאי',
      autoFilter: true,
    });
  }
}
