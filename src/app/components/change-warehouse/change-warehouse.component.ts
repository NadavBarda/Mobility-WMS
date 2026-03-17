import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatDialog } from '@angular/material/dialog';
import { Location } from '@angular/common';

import { ActivatedRoute, Router } from '@angular/router';
import { Product2 } from '@interfaces/all-products';
import { LikutScanService } from '@services/likut-scan.service';
import { DuplicationError, IllegalActionError } from '@utils/Errors';
import { decompress } from 'lz-string';
import {
  Observable,
  Subscription,
  Subject,
  BehaviorSubject,
  fromEvent,
  takeUntil,
  map,
  startWith,
  combineLatest,
  take,
  merge,
  firstValueFrom,
  filter,
} from 'rxjs';
import {
  LikutSubSQL,
  LikutKabalaSubSQL,
  LikutProductBarcodeWithDefinition,
  scanHistoryOriginSource,
  LStatusesDict,
  LikutBarcodeScanItem,
  MustFillEiturDict,
} from '@interfaces/likut';
import {
  AllProducts,
  NewLikutMekabelDisplay,
  NewWarehouseMoveLikutRow,
  Product,
} from '@interfaces/SQL-morning-responses';

import { AdminTypes } from '@interfaces/users';
import { AlertService } from '@services/alert.service';
import { BarcodeService } from '@services/barcode.service';
import { BottomPopupService } from '@services/bottom-popup.service';
import { IndexedDBService } from '@services/indexed-db.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { TextService } from '@services/text.service';
import { AudioService } from '@services/audio.service';
import { MAX_DISCOUNT, MAX_PRODUCT_PRICE } from 'src/app/Utility/constants-products';
import { formatNumberToMaxPrecision, genericSearchingFunction } from 'src/app/Utility/functions';
import { environment } from 'src/environments/environment';
import { SubAppModes } from '../likut-clients/likut-clients.component';
import { getLineIdentifier } from '@components/likut-task/methods';
import { LikutTaskChooseScanToAddComponent } from '@components/likut-task/likut-task-choose-scan-to-add/likut-task-choose-scan-to-add.component';
import { LikutTaskManuallyAddScanComponent } from '@components/likut-task/likut-task-manually-add-scan/likut-task-manually-add-scan.component';
import { ChangeWarehouseTaskService } from 'src/app/features/likut/services/change-warehouse-task.service';
import { ProductsDbService } from '../../shared/services/db/products.service';

type ProductDisplayBase = { product?: AllProducts; matchesSearch?: boolean };

export type ProductDisplayLikutOrTruck = ProductDisplayBase | LikutProductDisplayNewRoute;

export type LikutProductDisplayNewRoute = ProductDisplayBase & {
  likut: LikutSubSQL;
  opened?: boolean;
  mismatchedQuantitiesToShowChecker?: boolean;
  quantitiesMatchOrExceed?: boolean;
};

export type LikutMekabelDisplay = {
  likut: any;
  opened?: boolean;
  matchesSearch?: boolean;
  taskIdentifier: string;
  quantitiesMatchOrExceed?: boolean;
  anyQuantities?: boolean;
};

@Component({
  selector: 'app-change-warehouse',
  templateUrl: './change-warehouse.component.html',
  styleUrls: ['./change-warehouse.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeWarehouseComponent implements OnInit, OnDestroy {
  private _router = inject(Router);
  private _fb = inject(FormBuilder);
  private dialog = inject(MatDialog);
  public textService = inject(TextService);
  private _location = inject(Location);
  private alertService = inject(AlertService);
  likutScanService = inject(LikutScanService);
  public likutService = inject(LikutService);
  public storeService = inject(StoreService);
  private _idb = inject(IndexedDBService);
  private _barcode = inject(BarcodeService);
  private _change = inject(ChangeDetectorRef);
  private _bottomPopup = inject(BottomPopupService);
  private _route = inject(ActivatedRoute);
  private audioService = inject(AudioService);
  public changeWarehouseTaskService = inject(ChangeWarehouseTaskService);
  private _productsDb = inject(ProductsDbService);

  private isNavigatingToFinish = false;

  isDevelopment = environment.development;

  productSearch = new FormControl('', { nonNullable: true });

  form = this._fb.group({
    collected: [<number>null],
    collectedPacks: [<number>null],
    price: [<number>null],
    discount: [<number>null],
    eiturFrom: new FormControl('', { nonNullable: true }),
    eiturTo: new FormControl('', { nonNullable: true }),
    remark: new FormControl('', { nonNullable: true }),
    warehouse: new FormControl('', { nonNullable: true }),
  });
  allProducts: Record<string, AllProducts> = {};

  Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

  checkboxState: { [productIDAndTeudaNumAndLineNum: string]: boolean } = {};
  validQuantitiesState: { [productIDAndTeudaNumAndLineNum: string]: boolean } = {};

  lineIdentifier = getLineIdentifier;

  isCheckerReturnPopupOpen$ = new BehaviorSubject(false);

  pageMode$ = new BehaviorSubject<SubAppModes>(location.pathname.split('/')[1] as SubAppModes);
  likutProductDisplayNewRoutes$ = new BehaviorSubject<LikutProductDisplayNewRoute[]>([]);
  isEditQuantityPopupShown$ = new BehaviorSubject(false);

  selectedProducts$ = new BehaviorSubject<LikutMekabelDisplay[]>([]);

  shouldUseMultiplierCalculator =
    this.storeService.CustomerInformation.LikutScanner_CalculatorToggle === '1';

  readonly totalShown$ = new BehaviorSubject(0);

  windowVisibilityObservable$: Observable<Event>;
  windowVisibilitySubscription$: Subscription;

  totalPackQ: number;

  private destroy$ = new Subject<void>();

  windowWidth = innerWidth;

  isBarcodePopupOpen$ = new BehaviorSubject(false);
  @ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;
  video: HTMLVideoElement;
  mediaStream: MediaStream;
  intervalID: NodeJS.Timeout;

  currentlyEditedTask: ProductDisplayLikutOrTruck;
  currentlyEditedTaskLikutMekabel: LikutMekabelDisplay;

  currentlyEditedTaskPreviousCollectedValue = 0;
  currentlyEditedTaskPreviousCollectedPacksValue = 0;
  isLocal = !environment.production;

  isAddNewProductForChangeWarehousePopupShown$ = new BehaviorSubject(false);
  addProductFormControl = new FormControl('', { nonNullable: true });
  addProductSearch$ = new Observable<AllProducts[]>();
  allProductsForAddNewProductPopup: AllProducts[] = [];
  productsAlreadyAddedSet = new Set<string>();

  productToBeDeleted$ = new BehaviorSubject<LikutMekabelDisplay | null>(null);
  melaketProductToBeDeleted$ = new BehaviorSubject<LikutProductDisplayNewRoute | null>(null);
  isDeleteProductPopupShown$ = combineLatest([
    this.productToBeDeleted$,
    this.melaketProductToBeDeleted$,
  ]).pipe(map((values) => values.some((value) => !!value)));

  anyScansForCurrentItem$ = this.likutScanService.likutBarcodeScansDisplay$.pipe(
    map((scans) => !!scans.length)
  );

  likutProductDisplayNewRoutesDisplay$ = combineLatest([
    this.likutProductDisplayNewRoutes$,
    this.likutScanService.likutBarcodeScansDictionary$,
  ]).pipe(
    map(([products, totalScansDict]) => {
      if (!this.likutService.isMelaketAgent) {
        return products;
      }

      // 1. Calculate totals and 'quantitiesMatchOrExceed' immutably
      return products.map((product) => {
        const scans =
          totalScansDict[this.likutScanService.getTaskIdentifierForScan(product.likut)] || [];

        // Use reduce to cleanly get totals, starting with the product's base quantities
        const { totalQuantity, totalPackQuantity } = scans.reduce(
          (totals, scan) => {
            totals.totalQuantity += scan.qty;
            totals.totalPackQuantity += scan.packQty;
            return totals;
          },
          {
            // Initial value for the accumulator
            totalQuantity: product.likut.LikutQty,
            totalPackQuantity: product.likut.LikutPackQty,
          }
        );

        // Determine match status based on the "pack-first" logic
        let quantitiesMatchOrExceed: boolean;
        if (product.likut.TeudaPackQuantity) {
          quantitiesMatchOrExceed = totalPackQuantity >= product.likut.TeudaPackQuantity;
        } else if (product.likut.TeudaQuantity) {
          quantitiesMatchOrExceed = totalQuantity >= product.likut.TeudaQuantity;
        } else {
          // If 0 is ordered for both, it's considered matched
          quantitiesMatchOrExceed = true;
        }

        // Return a *new* product object, not a mutated one
        return {
          ...product,
          quantitiesMatchOrExceed,
        };
      });
    }),
    map((products) => {
      // 2. Perform an immutable sort
      if (this.likutService.sortByMatchedQuantities && this.likutService.isMelaketAgent) {
        // Create a copy with [...products] before sorting
        return [...products].sort((a, b) => {
          // Sort logic is fine, just needs to be on a new array
          if (a.quantitiesMatchOrExceed && !b.quantitiesMatchOrExceed) {
            return 1;
          }
          if (!a.quantitiesMatchOrExceed && b.quantitiesMatchOrExceed) {
            return -1;
          }
          return 0;
        });
      }

      return products;
    })
  );
  taskID = new Date().getTime() + '000' + this.storeService.AgentIdConnected;

  relevantBarcodeDefinitions: LikutProductBarcodeWithDefinition[] = [];

  // Template Variables
  inlineItemSize = this.windowWidth > 767 && this.windowWidth < 1099 ? 134 * 1.2 : 134; // is tablet zoom css on, or pc putting 2 inline in 1 row.
  isMobile = this.windowWidth < 768;
  worksInBothSinglesAndPackQuantity = true;
  worksInSinglesQuantity = false;
  worksInPackQuantity = false;
  showLikutExtra1InParenthesis = this.likutService.showLikutExtra1InParenthesis;
  dontShowParenthesisAtAll = this.likutService.dontShowParenthesisAtAll;
  canSeeTeudaPrice = this.likutService.canSeeTeudaPrice;
  canAddNewItemsAsMelaket = this.likutService.isMelaketAgentAndCanAddNewItems;
  teudaName = this.textService.store.teudaName;
  refreshStockOnEntryAndDisplay = this.likutService.refreshStockOnTaskEntry;
  readonly showBarcodeFromLikut = this.likutService.getBarcodeFromSubTable;
  readonly showTeudaItemRemark = this.likutService.showTeudaItemRemark;
  readonly hideCheckboxAndPencil = this.likutService.hideCheckboxAndPencil;
  readonly hideCheckbox = this.likutService.hideCheckbox;

  readonly isMelaket = this.likutService.isMelaketAgent;
  private readonly shouldIgnoreScanListeningWhilePopupOpen =
    this.likutScanService.parameters.shouldIgnoreScanListeningWhilePopupOpen;

  // StoreService Locals
  readonly CustImageDomain: string = this.storeService.CustomerInformation?.CustImageDomain;
  LikutType: string = this.storeService.CustomerInformation?.LikutType;
  readonly LStatuses = LStatusesDict;

  @ViewChild(CdkVirtualScrollViewport)
  readonly virtualScroll: CdkVirtualScrollViewport;
  @ViewChild('collected') readonly collectedInput: ElementRef<HTMLInputElement>;
  @ViewChild('collectedPacks')
  readonly collectedPacksInput: ElementRef<HTMLInputElement>;
  @ViewChild('price') readonly priceInput: ElementRef<HTMLInputElement>;

  async ngOnInit() {
    this.teudaName = 'העברה בין מחסנים';

    window.scrollTo(0, 0);

    // 2. Load Core Data (Products & Warehouses)
    const products = await this.loadAndVerifyProducts();
    if (!products) {
      this.handleMissingDataError();
      return; // Stop initialization
    }

    if (!this.loadWarehouses()) {
      alert('לא נמצאו מחסנים');
      return; // Stop initialization
    }

    // 3. Process Loaded Data
    this.processLoadedProducts(products);

    // fetch sub task list if move num is provided
    this.setupSubTaskListListener();
    this.setupRouteParams();

    this.populateValidQuantitiesState();

    // 4. Setup Component Features & Listeners
    this.setupWindowVisibilityListener();
    this.setupLikutParameters();
    this.setupFormInteractivity();
    this.setupTotalCountListener();

    // 5. Finalize Setup
    this.initExistingTasks();
    this.handleUsingRefresh();
    this.handleLikutScannerFunctionality(); // Second call from original
  }

  /**
   * Attempts to load products first from localStorage, then from IndexedDB.
   * @returns The loaded product array, or null if loading fails.
   */
  private async loadAndVerifyProducts(): Promise<AllProducts[] | '' | null> {
    // let products: any = localStorage.getItem('AllProducts') || '';
    // if (products) {
    //   products = JSON.parse(decompress(products)) as Product2[] | '';
    // }

    // if (!products || !this.Admin) {
    //   try {
    //     // Try to get from IndexedDB as a fallback
    //     const dbProducts = await this._idb.getAllProductsDB();
    //     products = dbProducts[0];
    //   } catch (error) {
    //     return null; // Indicate failure
    //   }
    // }

    const products = (await this._productsDb.getAllProducts()) as AllProducts[];
    return products;
  }

  /**
   * Tries to load warehouses from localStorage.
   * @returns true if warehouses were loaded, false otherwise.
   */
  private loadWarehouses(): boolean {
    const warehouses = localStorage.getItem('LikutMekabelWarehouses');
    if (!warehouses) {
      return false;
    }
    this.likutService.likutMekabelWarehouses$.next(JSON.parse(decompress(warehouses)));
    return true;
  }

  /**
   * Handles the error case where essential data (products) is missing.
   */
  private handleMissingDataError(): void {
    localStorage.setItem('Updating', 'true');
    localStorage.removeItem('refresh');
    alert(this.textService.store.missingStoredData);
    void this._router.navigate(['home'], { replaceUrl: true });
  }

  /**
   * Sets up a listener to check for date changes when the window visibility changes.
   */
  private setupWindowVisibilityListener(): void {
    this.windowVisibilityObservable$ = fromEvent(window, 'visibilitychange');
    this.windowVisibilitySubscription$ = this.windowVisibilityObservable$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const ls = localStorage.getItem('lastupdate');
        if (ls === null) {
          this._router.navigate(['home']);
          return;
        }

        const Datetwo = JSON.parse(ls);
        const date = new Date().toISOString().slice(0, 10);

        if (Datetwo.toString().slice(0, 10) !== date) {
          this._router.navigate(['home']);
        }
      });
  }

  /**
   * Processes the loaded product list into various formats needed by the component.
   */
  private processLoadedProducts(products: AllProducts[] | ''): void {
    this.allProducts = (products as AllProducts[]).reduce((p, c) => {
      delete c.Stock;
      p[c.ProductId] = c;
      return p;
    }, {});

    this.allProductsForAddNewProductPopup = products as AllProducts[];

    if (this.canAddNewItemsAsMelaket) {
      this.productsAlreadyAddedSet = new Set(
        this.likutService.likutOpenedNewRoutesState.sub.map((sub) => sub.ProductId)
      );
    }
  }

  /**
   * Sets up Likut-specific parameters, barcodes, and refreshes admin types.
   */
  private setupLikutParameters(): void {
    this.likutService.refreshAllAdminTypes();
    this._barcode.updateCharacters();

    const taskArray: (LikutSubSQL | LikutKabalaSubSQL)[] =
      this.likutService.likutOpenedNewRoutesState.sub;
    this.relevantBarcodeDefinitions = this.likutScanService.getBarcodesDefinitions(taskArray);

    this.resolveQuantityTypesParametersFromCustomerInformation();
  }

  /**
   * Handles route parameters to initialize tasks.
   */
  private async setupRouteParams(): Promise<void> {
    this.changeWarehouseTaskService.isOldTask$.next(false);
    const params = await firstValueFrom(this._route.params);
    if (params && params['moveNum']) {
      const moveNum = params['moveNum'];
      this.changeWarehouseTaskService.loadSubTaskList(moveNum, this.allProducts);
    }
  }

  /**
   * Subscribes to task list updates from the service.
   */
  private setupSubTaskListListener(): void {
    this.changeWarehouseTaskService.subTaskList$
      .pipe(
        takeUntil(this.destroy$),
        filter((list) => list.length > 0)
      )
      .subscribe((newTasks) => {
        this.currentTasks = newTasks;
        this.likutService.likutWarehouseMove.main.rows = newTasks.map((t) => t.likut);
        console.log(this.likutService.likutWarehouseMove.main.rows);
        this.selectedProducts$.next(newTasks);
      });
  }

  /**
   * Initializes tasks from the existing state in LikutService (e.g., when navigating back from finish screen).
   */
  private initExistingTasks(): void {
    const rows = this.likutService.likutWarehouseMove.main.rows;
    if (!rows || rows.length === 0) return;

    this.currentTasks = rows.map((row) => ({
      opened: false,
      likut: row,
      taskIdentifier: this.likutService.getLineIdentifier(row),
    }));

    this.currentTasks.forEach((task) => {
      this.productsAlreadyAddedSet.add(task.likut.ProductId);
      this.likutService.addMekabelWarehouseControl(task.likut);
    });

    this.selectedProducts$.next(this.currentTasks);
  }

  /**
   * Subscribes to product lists to keep a running total.
   */
  private setupTotalCountListener(): void {
    merge(this.likutProductDisplayNewRoutes$, this.selectedProducts$)
      .pipe(
        map((value) => value.length),
        takeUntil(this.destroy$)
      )
      .subscribe((val) => this.totalShown$.next(val));

    // Set initial value
    this.totalShown$.next(
      this.likutProductDisplayNewRoutes$.value.length || this.selectedProducts$.value.length
    );
  }

  openDialog(currentTask: LikutSubSQL | LikutKabalaSubSQL, isSurface: boolean) {
    this.likutScanService.handleOpenManuallyAddScanPopup(currentTask, isSurface);

    if (this.isProductWithLikut(this.currentlyEditedTask)) {
      this.currentlyEditedTask.likut.LikutPackQty = +formatNumberToMaxPrecision(
        +this.currentlyEditedTask.likut.LikutPackQty || 0
      );
      this.totalPackQ = this.currentlyEditedTask.likut.LikutPackQty;
      this.likutScanService.updateQForLine(this.totalPackQ);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();

    if (this.mediaStream) {
      for (const track of this.mediaStream.getTracks()) {
        this.mediaStream.removeTrack(track);
      }
    }
    if (this.video) {
      this.video.srcObject = null;
      this.video.pause();
    }

    this.normalizeCurrentlyEdittedTaskNumbers();

    clearInterval(this.intervalID);
    if (this.isNavigatingToFinish === false) {
      // If we are NOT navigating to the finish page, clear the data
      this.likutScanService.clearScanHistory();
      this.changeWarehouseTaskService.reset();
      this.likutService.likutWarehouseMove.main.rows = [];
    }
  }

  resolveQuantityTypesParametersFromCustomerInformation() {
    this.worksInBothSinglesAndPackQuantity = true;
    this.worksInSinglesQuantity = false;
    this.worksInPackQuantity = false;
    this.LikutType = '0';
  }

  handleUsingRefresh() {
    if (this.likutService.isMekabel) {
      this.refreshLikutMekabelSubjects();
      return;
    }
    this.refreshLikutNewRouteSubjects('allProductsDisplay');

    return;
  }

  // when typing for item we come to this func

  currentTasks: LikutMekabelDisplay[] = [];

  refreshLikutMekabelSubjects() {
    const productSearchValue: string = this.productSearch.value.toLowerCase();
    const searchTerms = productSearchValue ? productSearchValue.split(' ') : [];
    const hasSearch = searchTerms.length > 0;

    // Combine mapping and searching into one pass
    const allProducts: LikutMekabelDisplay[] = this.currentTasks.map((displayItem) => {
      let isMatch = false;

      // Only run search logic if there are search terms
      if (hasSearch) {
        const { ProductName, ProductId, Barcode } = displayItem.likut;

        // Prepare searchable strings (as per original logic)
        const prodName = (ProductName || '').replace(/\s/g, '').toLowerCase();
        const prodId = (ProductId || '').replace(/\s/g, '').toLowerCase();
        const barcode = (Barcode || '').replace(/\s/g, '').toLowerCase();

        // Check if *every* search term is included in *at least one* of the fields
        isMatch = searchTerms.every(
          (term) =>
            (prodName && prodName.includes(term)) ||
            (prodId && prodId.includes(term)) ||
            (barcode && barcode.includes(term))
        );
      }

      return {
        ...displayItem,
        matchesSearch: isMatch, // Explicitly set to false if no search
      };
    });
    console.log('refreshLikutMekabelSubjects allProducts:', allProducts);

    this.selectedProducts$.next(allProducts);
    const firstMatch = allProducts.find((display) => display.matchesSearch);

    if (firstMatch) {
      const indexToScroll = allProducts.findIndex(
        (display) => display.likut.ProductId === firstMatch.likut.ProductId
      );

      if (indexToScroll > -1) {
        this.virtualScroll.scrollToIndex(indexToScroll);
      }
    }
  }

  refreshLikutNewRouteSubjects(type: 'allProductsDisplay') {
    const productSearchValue: string = this.productSearch.value.toLowerCase();
    const len = productSearchValue.length;

    let allProducts: LikutProductDisplayNewRoute[] =
      this.likutService.likutOpenedNewRoutesState.sub.map((likut) => ({
        product: this.allProducts[likut.ProductId],
        likut,
      }));

    if (len) {
      const splitValue = productSearchValue.split(' ');

      allProducts = allProducts.map((display) => {
        let counter = 0;

        if (!display.product) return display;

        const { Product_Name, ProductId, ItemBarcode, ItemExtra1 } = display.product;

        const prodNameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
          productIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
          itemBarcodeWithoutSpaces = (ItemBarcode || '').replace(/\s/g, '').toLowerCase(),
          itemExtra1WithoutSpaces = (ItemExtra1 || '').replace(/\s/g, '').toLowerCase(),
          allStrings =
            typeof prodNameWithoutSpaces === 'string' &&
            typeof itemBarcodeWithoutSpaces === 'string' &&
            typeof itemExtra1WithoutSpaces === 'string' &&
            typeof productIdWithoutSpaces === 'string';

        // V8 optimizes this if statement, maybe
        if (allStrings) {
          for (let j = 0; j < splitValue.length; j++) {
            if (
              (prodNameWithoutSpaces && prodNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
              (productIdWithoutSpaces && productIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
              (itemBarcodeWithoutSpaces && itemBarcodeWithoutSpaces.indexOf(splitValue[j]) > -1) ||
              (itemExtra1WithoutSpaces && itemExtra1WithoutSpaces.indexOf(splitValue[j]) > -1)
            ) {
              counter++;
            }
          }

          if (counter >= splitValue.length) {
            return { ...display, matchesSearch: true };
          }
        }
        return display;
      });
    }

    if (type === 'allProductsDisplay') {
      if (this.likutService.isCheckerAgent) {
        for (const display of allProducts) {
          display.mismatchedQuantitiesToShowChecker =
            display.likut.TeudaQuantity !== display.likut.LikutQty ||
            display.likut.TeudaPackQuantity !== display.likut.LikutPackQty;
        }
      }

      this.likutProductDisplayNewRoutes$.next(allProducts);
      const isAnyMatch = allProducts.filter((likut) => likut.matchesSearch);
      if (isAnyMatch.length) {
        this.virtualScroll.scrollToIndex(
          allProducts.findIndex(
            (display) => display.product?.ProductId === isAnyMatch[0].product!.ProductId
          )
        );
      }
    }
  }

  handlePopupOpen({ product, isPencil }: { product: LikutMekabelDisplay; isPencil: boolean }) {
    this.handleLikutMekabelPopupOpen(product);
    if (isPencil) {
      this.openDialog(this.currentlyEditedTaskLikutMekabel.likut, false);
    }
  }

  handleLikutMekabelPopupOpen(task: LikutMekabelDisplay) {
    task.opened = true;
    this.currentlyEditedTaskLikutMekabel = task;

    this.likutScanService.refreshFilter(task.likut);

    this.showHideProductDetailPopup(true);

    this.form.patchValue({
      collected: task.likut.QTY,
      collectedPacks: task.likut.PackQTY,
      warehouse: task.likut.WarehouseToID,
    });

    setTimeout(() => {
      this.collectedInput?.nativeElement.focus();
      this.likutService.likutCheckboxStateFormGroup.reset(
        this.likutService.likutCheckboxStateFormGroup.value
      );
    }, 0);
  }

  handlePopupClose() {
    this.normalizeCurrentlyEdittedTaskNumbers();
    this.refreshLikutMekabelSubjects();
    this.currentlyEditedTaskLikutMekabel.opened = false;

    this.currentlyEditedTask = this.currentlyEditedTaskLikutMekabel = null;
    this.form.reset();
    this.likutScanService.resetFilter();

    this.showHideProductDetailPopup(false);
  }

  showHideProductDetailPopup(value: boolean): void {
    this.isEditQuantityPopupShown$.next(value);
  }

  getTotalQuantityOfCurrentlyEditedTask(): number {
    const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();

    let totalQuantity = 0;

    if (this.worksInPackQuantity || this.worksInBothSinglesAndPackQuantity) {
      totalQuantity += +packs;
    }

    if (this.worksInSinglesQuantity || this.worksInBothSinglesAndPackQuantity) {
      totalQuantity += +singles;
    }

    return totalQuantity;
  }

  handleChangeValidityColor(quantities: {
    singles: number;
    packs: number;
    lineIdentifier: string;
    collected: number;
    collectedPacks: number;
    totalQuantity: number;
  }): boolean {
    const { singles, packs, lineIdentifier, collected, collectedPacks, totalQuantity } = quantities;

    // --- 1. Calculate Validity ---
    // The logic is separated into its own block, making it easy to read.
    let isValid: boolean;
    if (this.worksInBothSinglesAndPackQuantity) {
      // Get form values with fallbacks
      const formSingles = +this.form.controls.collected.value || collected;
      const formPacks = +this.form.controls.collectedPacks.value || collectedPacks;
      isValid = formSingles === +singles && formPacks === +packs;
    } else {
      isValid = this.form.controls.collected.value === totalQuantity;
    }

    // --- 2. Set Core State ---
    // The first side effect: always update the state.
    this.validQuantitiesState[lineIdentifier] = isValid;

    // --- 3. Handle "Checker Agent" Side Effects ---
    // This logic is now in one place, not duplicated.
    if (this.likutService.isCheckerAgent) {
      if ('mismatchedQuantitiesToShowChecker' in this.currentlyEditedTask) {
        this.currentlyEditedTask.mismatchedQuantitiesToShowChecker = !isValid;

        // This stream only triggers if it's *also* in the 'both' mode
        if (this.worksInBothSinglesAndPackQuantity) {
          this.likutProductDisplayNewRoutes$.next([...this.likutProductDisplayNewRoutes$.value]);
        }
      }
    }

    if (this.worksInBothSinglesAndPackQuantity) {
      return false;
    }

    return !this.likutService.isCheckerAgent;
  }

  handleIfBackspaceOnEmptyInput(e: Event) {
    if (!(e instanceof KeyboardEvent) || ['.', 'Backspace'].includes(e.key)) return;

    const inputs = [
      { input: this.collectedInput, control: 'collected' },
      { input: this.collectedPacksInput, control: 'collectedPacks' },
    ];

    inputs.forEach(({ input, control }) => {
      if (!input?.nativeElement) return;
      if (e.target === input.nativeElement && this.form.controls[control].value === null) {
        this.form.controls[control].setValue(0);
      }
    });
  }

  async moveToFinishTask() {
    // 1. Check if all warehouses are set
    if (!this.validateAllWarehousesSet() || !this.isEiturValid()) {
      return;
    }

    // 2. Existing logic
    if (!this.likutService.isCheckerAgent || this.canCheckerProceed()) {
      this.isNavigatingToFinish = true;
      void this._router.navigate(['likut', 'tasks', 'warehouse', 'finish']);
    }
  }

  private isEiturValid(): boolean {
    const conditionStr = this.storeService.CustomerInformation.LikutScanner_MustFillEitur;

    if (!conditionStr) return true;

    const conditions = conditionStr.split('_');
    const isExempt = conditions.includes(MustFillEiturDict.noCheck);
    const requiresValidation =
      conditions.includes(MustFillEiturDict.checkForAll) ||
      conditions.includes(MustFillEiturDict.changeWarehouse);

    if (isExempt || !requiresValidation) {
      return true;
    }

    const rows = this.likutService.likutWarehouseMove.main.rows;
    const rowsWithoutEitur = rows.filter((row) => {
      if (row.EiturFrom?.trim() && row.EiturTo?.trim()) return false;

      // Otherwise evaluate the scans.
      const scans = this.likutScanService.getAllScansForTask(row as any);
      if (!scans || scans.length === 0) return true; // Needs eitur but no scans found

      // Check if any scan is missing an eitur
      return scans.some((scan) => !scan.eitur?.trim());
    });

    if (rowsWithoutEitur.length > 0) {
      this.displayEiturAlert(rowsWithoutEitur);
      return false;
    }

    return true;
  }

  private displayEiturAlert(products: NewWarehouseMoveLikutRow[]): void {
    const productNames = products.map((row) => row.ProductName || row.ProductId).join(', ');

    this.audioService.playAudio('scan-not-found');
    this.alertService.customAlert(`שים לב, חסר איתור (מקור או יעד) לפריטים הבאים: ${productNames}`);
  }

  private canCheckerProceed(): boolean {
    const uncheckedItem = Object.entries(this.checkboxState).find(([_, state]) => !state);

    const hasNoItems = Object.entries(this.checkboxState).length === 0;
    const problemExists = !!uncheckedItem || hasNoItems;

    if (!problemExists) {
      return true; // All good, can proceed.
    }

    if (!this.isLocal) {
      alert(this.textService.store.cantFinishAlert);

      // If the problem was an unchecked item, scroll to it
      if (uncheckedItem) {
        this.scrollToUncheckedItem(uncheckedItem[0]);
      }
      return false; // Cannot proceed
    }
    // If we are in local dev, bypass the alert and allow proceeding
    return true;
  }

  /**
   * Scrolls the virtual scroller to the specified unchecked item.
   */
  private scrollToUncheckedItem(uncheckedItemId: string): void {
    const productId = uncheckedItemId.split(' - ')[0];

    const indexToScroll = this.likutProductDisplayNewRoutes$.value.findIndex(
      (prod) => prod.product.ProductId === productId
    );

    if (indexToScroll > -1) {
      this.virtualScroll.scrollToIndex(indexToScroll);
    }
  }

  SearchClear() {
    this.productSearch.reset();
  }

  handleBarcodePopupClose() {
    if (this.mediaStream) {
      for (const track of this.mediaStream.getTracks()) {
        this.mediaStream.removeTrack(track);
      }
    }
    if (this.video) {
      this.video.srcObject = null;
      this.video.pause();
    }

    clearInterval(this.intervalID);
    this.isBarcodePopupOpen$.next(false);
  }

  async handleSendLikutBackToMelaket() {
    try {
      this.alertService.customAlert(this.textService.store.processSuccessful[0]);
      this.isCheckerReturnPopupOpen$.next(false);
      this.handleGoBack();
    } catch (error) {
      alert(this.textService.store.couldntPatch);
    }
  }

  async handleGoBack(destination: 'back' | 'home' = 'back') {
    try {
      switch (destination) {
        case 'back':
          this._location.back();
          break;

        case 'home':
          await this._router.navigate(['home'], { replaceUrl: true });
          break;
      }
    } catch (error) {
      console.error('Navigation failed:', error);
      alert(this.textService.store.navigationError || 'Navigation failed. Please try again.');
    }
  }

  setupFormInteractivity() {
    this.form.controls.collected.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (value) => {
        if (value === null) return;

        if (+value < 0 || isNaN(+value)) {
          this.form.controls.collected.reset();
        }

        const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();

        this.syncTaskQuantityWithForm({
          quantity:
            this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity
              ? 'single'
              : 'pack',
        });

        const { collected, collectedPacks } = this.getCollectedInCurrentlyEditedProduct();
        const totalQuantity = this.getTotalQuantityOfCurrentlyEditedTask();

        let lineIdentifier = '';

        if (this.isProductWithLikut(this.currentlyEditedTask)) {
          const modeTyped = 'likut';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEditedTask.likut,
          });
        }
        this.handleChangeValidityColor({
          lineIdentifier,
          collected,
          collectedPacks,
          packs,
          singles,
          totalQuantity,
        });
      },
    });

    this.form.controls.collectedPacks.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (value) => {
        if (value === null) return;

        if (+value < 0 || isNaN(+value)) {
          this.form.controls.collectedPacks.reset();
        }

        const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();

        this.syncTaskQuantityWithForm({ quantity: 'pack' });

        const { collected, collectedPacks } = this.getCollectedInCurrentlyEditedProduct();
        const totalQuantity = this.getTotalQuantityOfCurrentlyEditedTask();

        let lineIdentifier = '';

        if (this.isProductWithLikut(this.currentlyEditedTask)) {
          const modeTyped = 'likut';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEditedTask.likut,
          });
        }

        this.handleChangeValidityColor({
          collected,
          collectedPacks,
          lineIdentifier,
          packs,
          singles,
          totalQuantity,
        });
      },
    });
    this.form.controls.price.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (value === null || !this.likutService.isCheckerAgentAndCanEdit) return;

        if (+value < 0 || isNaN(+value)) {
          this.form.controls.price.reset(0);
        }

        if (+value > MAX_PRODUCT_PRICE) {
          this.form.controls.price.reset(MAX_PRODUCT_PRICE);
        }

        if (this.isProductWithLikut(this.currentlyEditedTask)) {
          this.currentlyEditedTask.likut.LikutPrice = +this.form.controls.price.value || 0;
        }

        if (this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)) {
          this.currentlyEditedTaskLikutMekabel.likut.PriceOut =
            +this.form.controls.price.value || 0;
        }
      },
    });

    this.form.controls.discount.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (+value < 0 || isNaN(+value)) {
          this.form.controls.discount.reset();
        }

        if (+value > MAX_DISCOUNT) {
          this.form.controls.discount.reset(MAX_DISCOUNT);
        }

        if (this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)) {
          this.currentlyEditedTaskLikutMekabel.likut.DiscountOut =
            +this.form.controls.discount.value || 0;
        }
      },
    });

    this.form.controls.eiturFrom.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (!value) return;

        if (value.includes('*')) {
          this.form.controls.eiturFrom.reset(value.replace('*', ''));
          return;
        }

        if (value.length > 100) {
          this.form.controls.eiturFrom.reset(value.slice(0, 100));
        }

        if (this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)) {
          this.currentlyEditedTaskLikutMekabel.likut.EiturFrom =
            this.form.controls.eiturFrom.value || '';
        }
      },
    });

    this.form.controls.eiturTo.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (value === null) return;

        if (value.includes('*')) {
          this.form.controls.eiturTo.reset(value.replace('*', ''));
          return;
        }

        if (value.length > 100) {
          this.form.controls.eiturTo.reset(value.slice(0, 100));
        }

        if (this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)) {
          this.currentlyEditedTaskLikutMekabel.likut.EiturTo =
            this.form.controls.eiturTo.value || '';
        }
      },
    });

    this.form.controls.remark.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (value === null) return;

        if (value.includes('*')) {
          this.form.controls.remark.reset(value.replace('*', ''));
          return;
        }
        if (value.length > 100) {
          this.form.controls.remark.reset(value.slice(0, 100));
        }

        if (this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)) {
          this.currentlyEditedTaskLikutMekabel.likut.ItemRemark =
            this.form.controls.remark.value || '';
        }
      },
    });

    this.form.controls.warehouse.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (value === null || value === '') return;

        this.currentlyEditedTaskLikutMekabel.likut.WarehouseToID =
          this.form.controls.warehouse.value || '';
      },
    });

    this.productSearch.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.handleUsingRefresh();
    });

    this.addProductSearch$ = this.addProductFormControl.valueChanges.pipe(
      startWith(''),
      map((value) => {
        const name = value;
        return name
          ? this._filterProduct(name as string)
          : this.allProductsForAddNewProductPopup
              .filter((prod) => !this.productsAlreadyAddedSet.has(prod.ProductId))
              .slice(0, 50);
      })
    );
  }

  async syncTaskQuantityWithForm(options: { quantity: 'single' | 'pack' }) {
    if (options.quantity === 'single') {
      if (this.isProductWithLikut(this.currentlyEditedTask)) {
        this.currentlyEditedTask.likut.LikutQty = this.currentlyEditedTaskPreviousCollectedValue =
          +this.form.controls.collected.value;
        this._change.detectChanges();
        return;
      }
    }

    if (options.quantity === 'pack') {
      if (this.isProductWithLikut(this.currentlyEditedTask)) {
        this.currentlyEditedTask.likut.LikutPackQty =
          this.currentlyEditedTaskPreviousCollectedPacksValue =
            +this.form.controls.collectedPacks.value;
        return;
      }
    }
  }

  openSnackbarForNoBarcode(barcode: string) {
    this._bottomPopup.show(
      `${this.textService.store.barcodeNotFound[0]} ${barcode} ${this.textService.store.barcodeNotFound[1]}`,
      { action: '' }
    );
    this.audioService.playAudio('scan-not-found');
  }

  openSnackbarForDuplicatePackageID() {
    this._bottomPopup.show(`לא ניתן להוסיף אריזה זאת שוב`);
  }

  openSnackbarForAlreadyCheckedAndCannotBeScanned() {
    this._bottomPopup.show(`לא ניתן לסרוק פריט זה כעת`);
  }

  populateValidQuantitiesState() {
    this.validQuantitiesState = this.likutService.likutOpenedNewRoutesState.sub.reduce((p, c) => {
      let isQuantityCollected = false;
      if (this.worksInBothSinglesAndPackQuantity) {
        isQuantityCollected =
          c.LikutQty === c.TeudaQuantity && c.LikutPackQty === c.TeudaPackQuantity;
      }
      if (this.worksInPackQuantity) {
        isQuantityCollected = c.LikutPackQty === c.TeudaPackQuantity;
      }
      if (this.worksInSinglesQuantity) {
        isQuantityCollected = c.LikutQty === c.TeudaQuantity;
      }

      const identifier = getLineIdentifier({ mode: 'likut', task: c });
      p[identifier] = isQuantityCollected;

      return p;
    }, {});
  }
  getSinglesAndPacksInCurrentlyEdittedProduct(): {
    singles: number;
    packs: number;
  } {
    const singles = 0,
      packs = 0;

    if (this.isProductWithLikut(this.currentlyEditedTask)) {
      return {
        singles: this.currentlyEditedTask.likut.TeudaQuantity,
        packs: this.currentlyEditedTask.likut.TeudaPackQuantity,
      };
    }

    return { singles, packs };
  }

  normalizeCurrentlyEdittedTaskNumbers() {
    if (!this.currentlyEditedTask && !this.currentlyEditedTaskLikutMekabel) return;
    if (this.isProductWithLikut(this.currentlyEditedTask)) {
      this.currentlyEditedTask.likut.LikutQty = +formatNumberToMaxPrecision(
        +this.currentlyEditedTask.likut.LikutQty || 0
      );
      this.currentlyEditedTask.likut.LikutPackQty = +formatNumberToMaxPrecision(
        +this.currentlyEditedTask.likut.LikutPackQty || 0
      );
      this.totalPackQ = this.currentlyEditedTask.likut.LikutPackQty;
      return;
    }

    if (this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)) {
      this.currentlyEditedTaskLikutMekabel.likut.TeudaQtyKabala = +formatNumberToMaxPrecision(
        +this.currentlyEditedTaskLikutMekabel.likut.TeudaQtyKabala || 0
      );
      this.currentlyEditedTaskLikutMekabel.likut.TeudaPackQtyKabala = +formatNumberToMaxPrecision(
        +this.currentlyEditedTaskLikutMekabel.likut.TeudaPackQtyKabala || 0
      );
      this.currentlyEditedTaskLikutMekabel.likut.PriceOut = +formatNumberToMaxPrecision(
        +this.currentlyEditedTaskLikutMekabel.likut.PriceOut || 0
      );
      this.currentlyEditedTaskLikutMekabel.likut.DiscountOut = +formatNumberToMaxPrecision(
        +this.currentlyEditedTaskLikutMekabel.likut.DiscountOut || 0
      );
      return;
    }
  }

  getCollectedInCurrentlyEditedProduct() {
    const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();
    let itemID = '',
      collected = 0,
      collectedPacks = 0,
      docID = '';

    if (this.isProductWithLikut(this.currentlyEditedTask)) {
      itemID = this.currentlyEditedTask.likut.ProductId;
      collected = this.currentlyEditedTask.likut.LikutQty;
      collectedPacks = this.currentlyEditedTask.likut.LikutPackQty;
      docID = this.currentlyEditedTask.likut.TeudaNum;
      return { singles, packs, itemID, collected, collectedPacks, docID };
    }

    return { singles, packs, itemID, collected, collectedPacks, docID };
  }

  enforceMaxTextLength(e: Event, mode: 'eiturTo' | 'remark' | 'eiturFrom') {
    if (e instanceof KeyboardEvent && e.target instanceof HTMLTextAreaElement) {
      this.form.controls[mode].reset(e.target.value.slice(0, 100));
    }
  }

  openAddNewProductForMekabelPopup() {
    this.isAddNewProductForChangeWarehousePopupShown$.next(true);
  }

  handleRouteSelectNewProductForMekabelOrMelaket(e: MatAutocompleteSelectedEvent) {
    const addedItem = this.handleAddNewProductToTaskForMekabel(e.option.value);
    this.handleAddSelectedProductForMekabel(addedItem);
    this.refreshBarcodeDefinitions();
  }

  handleAddSelectedProductForMekabel(product: LikutMekabelDisplay) {
    this.likutService.addMekabelWarehouseControl(product.likut);
    this.isAddNewProductForChangeWarehousePopupShown$.next(false);
    this.addProductFormControl.reset();

    const alreadyExist = this.productsAlreadyAddedSet.has(product.likut.ProductId);
    if (alreadyExist) return;
    this.productsAlreadyAddedSet.add(product.likut.ProductId);
    this.handleLikutMekabelPopupOpen(product);
  }

  handleAddNewProductToTaskForMekabel(product: Product): NewLikutMekabelDisplay {
    const likutDisplay = this.handleGenerateLikutMekabelDisplayFromAllProducts(product);
    const { likut } = likutDisplay;
    const alreadyInList = this.selectedProducts$.value.find(
      (currItem) => currItem.likut.ProductId == likut.ProductId
    );
    if (!alreadyInList) {
      this.likutService.likutWarehouseMove.main.rows.push(likut);
      this.currentTasks = [...this.currentTasks, likutDisplay]; // Update local cache immutably
      this.selectedProducts$.next(this.currentTasks);
    }
    return likutDisplay;
  }

  handleGenerateLikutMekabelDisplayFromAllProducts(product: Product): NewLikutMekabelDisplay {
    const likut: NewWarehouseMoveLikutRow = {
      Barcode: product.ItemBarcode,
      MoveId: '',
      ProductId: product.ProductId,
      TeudaNum: this.likutService.likutWarehouseMove.main.refrenceNumber,
      Extra1: '',
      Extra2: '',
      LineNum: this.likutService.likutWarehouseMove.main.rows.length + 1,
      MoveNum: this.likutService.likutWarehouseMove.main.refrenceNumber,
      Price: product.Price,
      ProductName: product.Product_Name,
      TeudaLineNum: this.likutService.likutWarehouseMove.main.rows.length + 1,
      TeudaType: 123,
      WarehouseFromID: this.likutService.likutWarehouseMove.main.WarehouseID,
      WarehouseToID: null,
      QTY: 0,
      PackQTY: 0,
      Status: '',
      EiturFrom: '',
      EiturTo: '',
      OrderQty: 0,
      OrderPackQty: 0,
    };

    return {
      opened: false,
      likut,
      taskIdentifier: this.likutService.getLineIdentifier(likut),
    };
  }

  handleDeleteLikutMekabelProduct(product: LikutMekabelDisplay) {
    const lineNumToDelete = product.likut.TeudaLineNum;

    const currentRows = this.likutService.likutWarehouseMove.main.rows;

    this.likutService.likutWarehouseMove.main.rows = currentRows
      .filter((row) => row.TeudaLineNum !== lineNumToDelete)
      .map((row, i) => ({
        ...row,
        TeudaLineNum: i + 1, // Re-index from 1
        LineNum: i + 1, // Also re-index LineNum
      }));

    this.refreshLikutMekabelSubjects();

    // 4. Perform the rest of the cleanup
    this.productsAlreadyAddedSet.delete(product.likut.ProductId);
    this.productToBeDeleted$.next(null);

    this.refreshBarcodeDefinitions();
    this.likutScanService.clearItemFromScanHistory(product.likut);

    this.handlePopupClose();
  }

  handleDeleteLikutMelaketProduct(product: LikutProductDisplayNewRoute) {
    this.likutService.likutOpenedNewRoutesState.sub =
      this.likutService.likutOpenedNewRoutesState.sub
        .filter((row) => row.TeudaLineNum !== product.likut.TeudaLineNum)
        .map((row, i) => ({ ...row, TeudaLineNum: +i + 1 }));
    this.likutProductDisplayNewRoutes$.next(
      this.likutProductDisplayNewRoutes$.value
        .filter((prod) => prod.likut.TeudaLineNum !== product.likut.TeudaLineNum)
        .map((prod, i) => ({
          ...prod,
          likut: { ...prod.likut, TeudaLineNum: +i + 1 },
        }))
    );
    this.productsAlreadyAddedSet.delete(product.likut.ProductId);
    this.melaketProductToBeDeleted$.next(null);

    this.refreshBarcodeDefinitions();
    this.likutScanService.clearItemFromScanHistory(product.likut);

    this.handlePopupClose();
  }

  openScannerForAddNewProductPopup(e: Event) {
    this.isAddNewProductForChangeWarehousePopupShown$.next(false);
    e.stopPropagation();
    this.isBarcodePopupOpen$.next(true);
  }
  //likut-scan
  handleLikutScannerFunctionality() {
    this._barcode
      .createBarcodeStream()
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (barcodeScan) => {
        if (this.dialog.openDialogs.length) return;
        // might be redundant since barcodeStream already filters shift
        barcodeScan = barcodeScan.toLowerCase().replaceAll('shift', '');

        if (this.isEditQuantityPopupShown$.value) {
          if (this.shouldIgnoreScanListeningWhilePopupOpen) return;
          if (
            this.isProductWithLikut(this.currentlyEditedTask) ||
            this.isProductWithLikutMekabel(this.currentlyEditedTaskLikutMekabel)
          ) {
            const { weight } = this.deconstructBarcode(barcodeScan);

            if (!isFinite(+weight) || weight <= 0) {
              return;
            }

            // TODO add confirm quantity for task check in here as well

            let task: LikutKabalaSubSQL | LikutSubSQL = this.currentlyEditedTaskLikutMekabel?.likut;

            if (this.isProductWithLikut(this.currentlyEditedTask)) {
              task = this.currentlyEditedTask.likut;
              if (this.checkboxState[getLineIdentifier({ mode: 'likut', task })]) {
                this.openSnackbarForAlreadyCheckedAndCannotBeScanned();
                return;
              }
            }

            this.likutScanService.addCustomBarcodeScan({
              quantity: weight,
              task,
              source: scanHistoryOriginSource.popupScreen_BarcodeStream,
              barcode: barcodeScan,
            });
          }
          return;
        }

        let definitionsToCheck = this.relevantBarcodeDefinitions;

        try {
          // handle special case for EAN13 barcode
          const definitions = this.likutScanService.handleCheckScanBarcodeForMoreThanOneDefinition({
            barcode: barcodeScan,
            productWithBarcodeDefinitions: this.relevantBarcodeDefinitions,
          });
          if (barcodeScan.length === 13 && definitions.length > 1) {
            const definitionsWithLikutRows = definitions.map((definition) => ({
              definition,
              likutRow: this.likutService.likutOpenedNewRoutesState.sub.find(
                (row) => row.ProductId === definition.productWithBarcode.ProductId
              ),
            }));

            await new Promise<void>((resolve) => {
              // open popup for user to select the correct product
              const dialogRef = this.dialog.open(LikutTaskChooseScanToAddComponent, {
                data: { definitionsWithLikutRows, barcodeScan },
                width: '100%',
                maxWidth: 'unset',
                panelClass: 'likut-task-choose-scan-to-add',
              });

              dialogRef
                .afterClosed()
                .pipe(take(1))
                .subscribe(async (result) => {
                  if (!result) return resolve();
                  const { definition } = result;
                  const scanItem = this.likutScanService.handleScanBarcodeCheckAndAddToHistory({
                    barcode: barcodeScan,
                    productWithBarcodeDefinitions: [definition],
                    source: scanHistoryOriginSource.mainScreen_BarcodeStream,
                    checkboxStateDictionary: this.checkboxState,
                  });
                  if (this.likutService.hasLikutCheckTotalQuantity && scanItem) {
                    const line = this.likutService.likutOpenedNewRoutesState.sub.find((row) =>
                      this.likutScanService.isScanForTask(scanItem, row)
                    );

                    if (this.likutScanService.handleShouldConfirmQuantityForTask(line)) {
                      // ask user if to confirm the quantity
                      const confirmation =
                        await this.alertService.customConfirmAlertWithoutBackdropClose(
                          `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
                        );
                      if (!confirmation) {
                        this.likutScanService.handleRemoveFromScanHistory(scanItem.uuid);
                        return;
                      }
                    }
                  }

                  if (scanItem.needsManualQTY) {
                    this.handleManualQTYPopupAndAddition(scanItem);
                  }

                  resolve();
                });
            });

            return;
          }

          const scanItem = this.likutScanService.handleScanBarcodeCheckAndAddToHistory({
            barcode: barcodeScan,
            productWithBarcodeDefinitions: definitionsToCheck,
            source: scanHistoryOriginSource.mainScreen_BarcodeStream,
            checkboxStateDictionary: this.checkboxState,
          });
          if (this.likutService.hasLikutCheckTotalQuantity && scanItem) {
            const line = this.likutService.likutOpenedNewRoutesState.sub.find((row) =>
              this.likutScanService.isScanForTask(scanItem, row)
            );

            if (
              this.likutScanService.handleShouldConfirmQuantityForTask(line) &&
              line.LStatus !== '5'
            ) {
              // ask user if to confirm the quantity
              const confirmation = await this.alertService.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this.likutScanService.handleRemoveFromScanHistory(scanItem.uuid);
                return;
              }
            }
          }

          if (scanItem) {
            if (scanItem.needsManualQTY) {
              this.handleManualQTYPopupAndAddition(scanItem);
              return;
            }
            return;
          }
        } catch (err) {
          if (err instanceof DuplicationError) {
            this.openSnackbarForDuplicatePackageID();
            return;
          }

          if (err instanceof IllegalActionError) {
            this.openSnackbarForAlreadyCheckedAndCannotBeScanned();
            return;
          }
        }

        const definitions = this.likutScanService.getBarcodesDefinitions([], {
          shouldFilterByRelevantTask: false,
        });
        const relevantBarcodeDefinition = this.likutScanService.matchBarcodeToCorrectDefinition(
          barcodeScan,
          definitions
        );

        if (!relevantBarcodeDefinition) {
          this.openSnackbarForNoBarcode(barcodeScan);
          return;
        }

        const prod = this.allProductsForAddNewProductPopup.find(
          (prod) => prod.ProductId === relevantBarcodeDefinition.productWithBarcode.ProductId
        );

        if (!prod) {
          this.openSnackbarForNoBarcode(barcodeScan);
          return;
        }

        this.audioService.playAudio('scan-found');

        const response = await this.alertService.customConfirmAlertWithoutBackdropClose(
          `האם להוסיף פריט ${relevantBarcodeDefinition.productWithBarcode.ProductId} - ${prod.Product_Name} למשימה?`
        );

        if (!response) {
          return;
        }
        const display = this.handleAddNewProductToTaskForMekabel(prod);

        this.handleAddSelectedProductForMekabel(display);

        // to here
        this.likutScanService.handleScanBarcodeCheckAndAddToHistory({
          barcode: barcodeScan,
          productWithBarcodeDefinitions: [relevantBarcodeDefinition],
          source: scanHistoryOriginSource.mainScreen_BarcodeStream,
          checkboxStateDictionary: {},
        });

        this.refreshBarcodeDefinitions();
      });
  }

  deconstructBarcode(barcode: string): { barcode: string; weight: number } {
    barcode = barcode
      .trim()
      .split('')
      .filter(
        (char) =>
          char !== this._barcode.barcodePrefixCharacter &&
          char !== this._barcode.barcodeSuffixCharacter
      )
      .join('');

    const weight = +barcode.slice(7, 12) / 1000;
    barcode = barcode.slice(1, 7);
    return { barcode, weight };
  }

  handleManualQTYPopupAndAddition(scanItem: LikutBarcodeScanItem) {
    const duplicatedScan = structuredClone(scanItem);
    this.likutScanService.handleRemoveFromScanHistory(scanItem.uuid);
    const dialog = this.dialog.open(LikutTaskManuallyAddScanComponent, {
      width: '100%',
      maxWidth: 'unset',
      data: { likut: {}, useOnlyOneScan: true },
    });
    dialog.afterClosed().subscribe((result?: { quantity: number }) => {
      if (result) {
        duplicatedScan.qty = +result.quantity;
        duplicatedScan.source = scanHistoryOriginSource.popupScreen_Manual;
        this.likutScanService.manuallyAddScanItem(duplicatedScan);
      }
    });
    return;
  }

  displayFnProduct(input: AllProducts): string {
    return input?.Product_Name || '';
  }

  refreshBarcodeDefinitions() {
    this.relevantBarcodeDefinitions = this.likutScanService.getBarcodesDefinitions(
      this.likutService.likutOpenedNewRoutesState.sub
    );
  }

  private _filterProduct(name: string | AllProducts): AllProducts[] {
    const filterValue = typeof name === 'string' ? name.toLowerCase() : '';

    return genericSearchingFunction(filterValue, this.allProductsForAddNewProductPopup, [
      'Product_Name',
      'ProductId',
      'ItemBarcode',
    ]).filter((prod) => !this.productsAlreadyAddedSet.has(prod.ProductId));
  }

  // type completion for template
  isProductWithLikut(
    product: ProductDisplayBase | LikutProductDisplayNewRoute | LikutMekabelDisplay | any
  ): product is LikutProductDisplayNewRoute {
    if (!product) return false;
    return 'likut' in product && 'TeudaQuantity' in product.likut;
  }
  isProductWithLikutMekabel(
    product: ProductDisplayBase | LikutProductDisplayNewRoute | LikutMekabelDisplay
  ): product is LikutMekabelDisplay {
    if (!product) return false;
    return 'likut' in product;
  }

  private validateAllWarehousesSet(): boolean {
    const rows = this.likutService.likutWarehouseMove.main.rows;
    if (!rows.length) {
      this.alertService.customAlert(`לא נבחרו פריטים למחסן`);
      return false;
    }
    const invalidRow = rows.find((row) => !row.WarehouseToID);
    if (invalidRow) {
      this.alertService.customAlert(`לא נבחר מחסן יעד לכל הפריטים`);
      const indexToScroll = this.selectedProducts$.value.findIndex(
        (display) => display.likut.ProductId === invalidRow.ProductId
      );

      if (indexToScroll > -1) {
        this.virtualScroll.scrollToIndex(indexToScroll);
      }

      return false;
    }

    return true;
  }

  trackByFn(index: number, item: LikutMekabelDisplay): string {
    return item.taskIdentifier;
  }
}
