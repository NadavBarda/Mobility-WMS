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

import { Params, Router } from '@angular/router';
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
  delay,
  take,
  merge,
  switchMap,
  of,
  throwError,
  tap,
  skip,
} from 'rxjs';
import {
  LikutSubSQL,
  LikutKabalaSubSQL,
  LikutProductBarcodeWithDefinition,
  scanHistoryOriginSource,
  LStatusesDict,
  LikutBarcodeScanItem,
} from '@interfaces/likut';
import { AllProducts } from '@interfaces/SQL-morning-responses';

import { AdminTypes } from '@interfaces/users';
import { AlertService } from '@services/alert.service';
import { BarcodeService } from '@services/barcode.service';
import { BottomPopupService } from '@services/bottom-popup.service';
import { IndexedDBService } from '@services/indexed-db.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { TextService } from '@services/text.service';
import { MAX_DISCOUNT, MAX_PRODUCT_PRICE } from 'src/app/Utility/constants-products';
import { formatNumberToMaxPrecision, genericSearchingFunction } from 'src/app/Utility/functions';
import { environment } from 'src/environments/environment';
import { SubAppModes } from '../likut-clients/likut-clients.component';
import { getLineIdentifier } from '@components/likut-task/methods';
import { LikutTaskChooseScanToAddComponent } from '@components/likut-task/likut-task-choose-scan-to-add/likut-task-choose-scan-to-add.component';
import { LikutTaskManuallyAddScanComponent } from '@components/likut-task/likut-task-manually-add-scan/likut-task-manually-add-scan.component';

type ProductDisplayBase = { product?: AllProducts; matchesSearch?: boolean };

export type ProductDisplay = ProductDisplayBase;

export type ProductDisplayLikutOrTruck = ProductDisplay | LikutProductDisplayNewRoute;

export type LikutProductDisplayNewRoute = ProductDisplayBase & {
  likut: LikutSubSQL;
  opened?: boolean;
  mismatchedQuantitiesToShowChecker?: boolean;
  quantitiesMatchOrExceed?: boolean;
};

export type LikutMekabelDisplay = {
  likut: LikutKabalaSubSQL | any;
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
  _likutScan = inject(LikutScanService);
  public _ss = inject(StoreService);
  private _router = inject(Router);
  private _fb = inject(FormBuilder);
  public _likut = inject(LikutService);
  private _alert = inject(AlertService);
  private dialog = inject(MatDialog);
  private _bottomPopup = inject(BottomPopupService);
  private _change = inject(ChangeDetectorRef);
  public _text = inject(TextService);
  private _idb = inject(IndexedDBService);
  private _barcode = inject(BarcodeService);

  // the list of products after being selected
  selectedProducts$ = new BehaviorSubject<ProductDisplay[]>(
    JSON.parse(localStorage.getItem('selectedProducts') || '[]')
  );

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
  AllOrder = [];
  Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

  checkboxState: { [productIDAndTeudaNumAndLineNum: string]: boolean } = {};
  validQuantitiesState: { [productIDAndTeudaNumAndLineNum: string]: boolean } = {};

  lineIdentifier = getLineIdentifier;

  clientName: string;

  isCheckerReturnPopupOpen$ = new BehaviorSubject(false);

  pageMode$ = new BehaviorSubject<SubAppModes>(location.pathname.split('/')[1] as SubAppModes);
  likutProductDisplayNewRoutes$ = new BehaviorSubject<LikutProductDisplayNewRoute[]>([]);
  isEditQuantityPopupShown$ = new BehaviorSubject(false);
  isNormalPopupShown$ = this.isEditQuantityPopupShown$.pipe(
    map((value) => value && !this.isLikutMekabel)
  );
  isLikutMekabelPopupShown$ = this.isEditQuantityPopupShown$.pipe(map((value) => value));

  likutMekabelDisplay$ = new BehaviorSubject<LikutMekabelDisplay[] | any>([]);

  shouldUseMultiplierCalculator =
    this._ss.CustomerInformation.LikutScanner_CalculatorToggle === '1';

  readonly totalShown$ = new BehaviorSubject(0);

  windowVisibilityObservable$: Observable<Event>;
  windowVisibilitySubscription$: Subscription;

  totalPackQ;

  private destroy$ = new Subject<void>();

  windowWidth = innerWidth;

  isBarcodePopupOpen$ = new BehaviorSubject(false);
  supportsVideo = true;
  @ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;
  video: HTMLVideoElement;
  mediaStream: MediaStream;
  detectedCode = '';
  intervalID;

  currentlyEdittedTask: ProductDisplayLikutOrTruck;
  currentlyEdittedTaskLikutMekabel: LikutMekabelDisplay;

  currentlyEdittedLikutTask$ = new BehaviorSubject<LikutProductDisplayNewRoute | null>(null);
  currentlyEdittedLikutMekabelTask$ = new BehaviorSubject<LikutMekabelDisplay | null>(null);

  currentlyEdittedTaskPreviousCollectedValue = 0;
  currentlyEdittedTaskPreviousCollectedPacksValue = 0;

  canAddScansOrQuantitiesToCurrentlyEdittedLineMekabel$ = combineLatest([
    this.isEditQuantityPopupShown$,
    this.currentlyEdittedLikutMekabelTask$,
    this._likut.likutCheckboxStateFormGroup.valueChanges.pipe(
      startWith(this._likut.likutCheckboxStateFormGroup.value)
    ),
  ]).pipe(
    map(([_, task, form]) => {
      if (!task) {
        return false;
      }

      return !form[task.taskIdentifier];
    })
  );

  isLocal = !environment.production;

  // isLikut = location.pathname.includes('likut');
  isLikut = false;
  isLikutMekabel = location.pathname.includes('mekabel');

  isNewTask = true;

  isLikutScannerActive = true;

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
  //likut-scan
  anyScansForCurrentItem$ = this._likutScan.likutBarcodeScansDisplay$.pipe(
    map((scans) => !!scans.length)
  );

  likutProductDisplayNewRoutesDisplay$ = combineLatest([
    this.likutProductDisplayNewRoutes$,
    this._likutScan.likutBarcodeScansDictionary$,
  ]).pipe(
    map(([products, totalScansDict]) => {
      if (!this._likut.isMelaketAgent) {
        return products;
      }

      return products.map((product) => {
        let totalQuantity = product.likut.LikutQty;
        let totalPackQuantity = product.likut.LikutPackQty;
        const scans = totalScansDict[this._likutScan.getTaskIdentifierForScan(product.likut)];
        if (!scans) {
          product.quantitiesMatchOrExceed =
            totalQuantity >= product.likut.TeudaQuantity &&
            totalPackQuantity >= product.likut.TeudaPackQuantity;
          return product;
        }

        for (const scan of scans) {
          totalQuantity += scan.qty;
          totalPackQuantity += scan.packQty;
        }

        if (product.likut.TeudaPackQuantity) {
          product.quantitiesMatchOrExceed = totalPackQuantity >= product.likut.TeudaPackQuantity;
        } else if (product.likut.TeudaQuantity) {
          product.quantitiesMatchOrExceed = totalQuantity >= product.likut.TeudaQuantity;
        }

        return product;
      });
    }),
    map((products) => {
      if (this._likut.sortByMatchedQuantities && this._likut.isMelaketAgent) {
        products.sort((a, b) => {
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
  likutMekabelDisplayWithScans$ = combineLatest([
    this.likutMekabelDisplay$,
    this._likutScan.likutBarcodeScansDictionary$,
  ]).pipe(
    map(([products, totalScansDict]) => {
      return products.map((product) => {
        let totalQuantity = product.likut.TeudaQtyKabala;
        let totalPackQuantity = product.likut.TeudaPackQtyKabala;
        const scans = totalScansDict[this._likutScan.getTaskIdentifierForScan(product.likut)];
        product.anyQuantities = totalQuantity > 0 || totalPackQuantity > 0;
        product.taskIdentifier = this._likut.getLineIdentifier(product.likut);
        if (!scans) {
          product.quantitiesMatchOrExceed =
            totalQuantity >= product.likut.TeudaQty &&
            totalPackQuantity >= product.likut.TeudaPackQty;
          return product;
        }

        for (const scan of scans) {
          totalQuantity += scan.qty;
          totalPackQuantity += scan.packQty;
        }
        product.anyQuantities ||= totalQuantity > 0 || totalPackQuantity > 0;

        if (product.likut.TeudaPackQty) {
          product.quantitiesMatchOrExceed = totalPackQuantity >= product.likut.TeudaPackQty;
        } else if (product.likut.TeudaQty) {
          product.quantitiesMatchOrExceed = totalQuantity >= product.likut.TeudaQty;
        }

        return product;
      });
    })
  );

  taskID = new Date().getTime() + '000' + this._ss.AgentIdConnected;

  private canGoAboveOriginalQuantity = this._likut.canGoOverQuantities || this.isNewTask;

  relevantBarcodeDefinitions: LikutProductBarcodeWithDefinition[] = [];
  shouldConsiderBarcodeDefinitions = this.isLikutScannerActive;

  // Template Variables
  inlineItemSize = this.windowWidth > 767 && this.windowWidth < 1099 ? 134 * 1.2 : 134; // is tablet zoom css on, or pc putting 2 inline in 1 row.
  isMobile = this.windowWidth < 768;
  worksInBothSinglesAndPackQuantity = true;
  worksInSinglesQuantity = false;
  worksInPackQuantity = false;
  showLikutExtra1InParenthesis = this._likut.showLikutExtra1InParenthesis;
  dontShowParenthesisAtAll = this._likut.dontShowParenthesisAtAll;
  canSeeTeudaPrice = this._likut.canSeeTeudaPrice;
  canAddNewItemsAsMelaket = this._likut.isMelaketAgentAndCanAddNewItems;
  teudaName = this._text.store.teudaName;
  refreshStockOnEntryAndDisplay = this._likut.refreshStockOnTaskEntry;
  readonly showBarcodeFromLikut = this._likut.getBarcodeFromSubTable;
  showEitur: boolean | null = null;
  readonly showTeudaItemRemark = this._likut.showTeudaItemRemark;
  readonly hideCheckboxAndPencil = this._likut.hideCheckboxAndPencil;

  readonly isMelaket = this._likut.isMelaketAgent;
  private readonly shouldIgnoreScanListeningWhilePopupOpen =
    this._likutScan.parameters.shouldIgnoreScanListeningWhilePopupOpen;

  // StoreService Locals
  readonly CustImageDomain: string = this._ss.CustomerInformation?.CustImageDomain;
  LikutType: string = this._ss.CustomerInformation?.LikutType;
  readonly LStatuses = LStatusesDict;

  @ViewChild(CdkVirtualScrollViewport) readonly virtualScroll: CdkVirtualScrollViewport;
  @ViewChild('collected') readonly collectedInput: ElementRef<HTMLInputElement>;
  @ViewChild('collectedPacks') readonly collectedPacksInput: ElementRef<HTMLInputElement>;
  @ViewChild('price') readonly priceInput: ElementRef<HTMLInputElement>;

  readonly totalHandled$ = combineLatest([
    this.likutProductDisplayNewRoutes$,
    this.isEditQuantityPopupShown$,
    this._likutScan.likutBarcodeScans$,
  ]).pipe(
    // TODO is this delay necessary?
    delay(0),
    map(([products, _, allScans]) => {
      if (this._likut.isCheckerAgent) {
        return Object.values(this.checkboxState).filter((value) => value).length;
      }
      if (allScans.length) {
        const activeProducts = new Set(allScans.map(this._likutScan.getScanIdentifierForTask));
        return products.filter(
          (product) =>
            product.likut.LikutQty > 0 ||
            product.likut.LikutPackQty > 0 ||
            activeProducts.has(this._likutScan.getTaskIdentifierForScan(product.likut))
        ).length;
      }
      return products.filter(
        (product) => product.likut.LikutQty > 0 || product.likut.LikutPackQty > 0
      ).length;
    }),
    startWith(0)
  );

  readonly totalHandledMekabel$ = combineLatest([
    this.likutMekabelDisplay$,
    this.isEditQuantityPopupShown$,
    this._likutScan.likutBarcodeScans$,
  ]).pipe(
    // TODO is this delay necessary?
    delay(0),
    map(([products, _, allScans]) => {
      if (allScans.length) {
        const activeProducts = new Set(allScans.map(this._likutScan.getScanIdentifierForTask));
        return products.filter(
          (product) =>
            product.likut.TeudaQtyKabala > 0 ||
            product.likut.TeudaPackQtyKabala > 0 ||
            activeProducts.has(this._likutScan.getTaskIdentifierForScan(product.likut))
        ).length;
      }
      return products.filter(
        (product) => product.likut.TeudaQtyKabala > 0 || product.likut.TeudaPackQtyKabala > 0
      ).length;
    }),
    startWith(0)
  );

  readonly totalHandledDisplay$ = combineLatest([
    this.totalHandled$,
    this.totalHandledMekabel$,
  ]).pipe(map((args) => args.find(Boolean) || 0));

  readonly totalPackHandledLikut$ = combineLatest([
    this.likutProductDisplayNewRoutes$,
    this.isEditQuantityPopupShown$,
    this._likutScan.likutBarcodeScans$,
  ]).pipe(
    delay(0),
    map(([products, _, allScans]) => {
      const totalPacksInProducts = products.reduce((p, c) => p + c.likut.LikutPackQty, 0);
      let totalPackFromScans = 0;
      if (allScans.length) {
        totalPackFromScans = allScans.reduce((p, c) => p + c.packQty, 0);
      }
      return totalPacksInProducts + totalPackFromScans;
    }),
    startWith(0)
  );
  readonly totalPackHandledMekabel$ = combineLatest([
    this.likutMekabelDisplay$,
    this.isEditQuantityPopupShown$,
    this._likutScan.likutBarcodeScans$,
  ]).pipe(
    delay(0),
    map(([products, _, allScans]) => {
      const totalPacksInProducts = products.reduce((p, c) => p + c.likut.TeudaPackQtyKabala, 0);
      let totalPackFromScans = 0;
      if (allScans.length) {
        totalPackFromScans = allScans.reduce((p, c) => p + c.packQty, 0);
      }
      return totalPacksInProducts + totalPackFromScans;
    }),
    startWith(0)
  );

  readonly totalPacksOrderedLikut$ = combineLatest([
    this.likutProductDisplayNewRoutes$,
    this.isEditQuantityPopupShown$,
  ]).pipe(
    delay(0),
    map(([products, _]) => {
      return products.reduce((p, c) => p + c.likut.TeudaPackQuantity, 0);
    }),
    startWith(0)
  );

  readonly totalPacksOrderedMekabel$ = combineLatest([
    this.likutMekabelDisplay$,
    this.isEditQuantityPopupShown$,
  ]).pipe(
    delay(0),
    map(([products, _]) => {
      return products.reduce((p, c) => p + c.likut.TeudaPackQtyKabala, 0);
    }),
    startWith(0)
  );

  readonly totalPackHandled$ = combineLatest([
    this.totalPackHandledLikut$,
    this.totalPackHandledMekabel$,
  ]).pipe(map((args) => args.find(Boolean) || 0));
  readonly totalPacksOrdered$ = combineLatest([
    this.totalPacksOrderedLikut$,
    this.totalPacksOrderedMekabel$,
  ]).pipe(map((args) => args.find(Boolean) || 0));
  readonly totalPacks$ = combineLatest([this.totalPackHandled$, this.totalPacksOrdered$]).pipe(
    map(([handled, ordered]) => ({ handled, ordered }))
  );

  // readonly totalShownAndHandled$ = combineLatest([this.totalShown$, this.totalHandledDisplay$]).pipe(map(([shown, handled]) => ({ shown, handled })));
  readonly totalShownAndHandled$ = combineLatest([
    combineLatest([this.totalShown$, this.totalHandledDisplay$]),
    this.totalPacks$,
  ]).pipe(map(([[shown, handled], packs]) => ({ shown, handled, packs })));

  handleSelectedProducts() {
    console.log('---------handleSelectedProducts-------');
    this.selectedProducts$.pipe(skip(2), takeUntil(this.destroy$)).subscribe((selectedProducts) => {
      console.log(selectedProducts);
      localStorage.setItem('selectedProducts', JSON.stringify(selectedProducts));
    });
  }

  async ngOnInit() {
    this.selectedProducts$.subscribe((selectedProducts) => {
      console.log(selectedProducts);
    });
    this.handleSelectedProducts();
    this.handleLikutScannerFunctionality();
    this.clientName = this._likut.likutWarehouseMove.main.clientName;
    this.teudaName = 'העברה בין מחסנים';

    let products: any = localStorage.getItem('AllProducts') || '';
    products = JSON.parse(decompress(products)) as Product2[] | '';
    const warehouses = localStorage.getItem('LikutMekabelWarehouses');
    if (!warehouses) {
      alert('לא נמצאו מחסנים');
      return;
    }
    this._likut.likutMekabelWarehouses$.next(JSON.parse(decompress(warehouses)));

    if (!products || !this.Admin) {
      try {
        products = await this._idb.getAllProductsDB();
        products = products[0];
      } catch (error) {
        localStorage.setItem('Updating', 'true');

        localStorage.removeItem('refresh');
        alert(this._text.store.missingStoredData);
        this._router.navigate(['home'], { replaceUrl: true });
        return;
      }
    }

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

    window.scrollTo(0, 0);

    this._likut.refreshAllAdminTypes();
    this._barcode.updateCharacters();

    if (this.shouldConsiderBarcodeDefinitions) {
      // prettier-ignore
      let taskArray: (LikutSubSQL | LikutKabalaSubSQL)[] = this.isLikutMekabel
			? this._likut.likutMekabelOpenedState.main.rows
			: this._likut.likutOpenedNewRoutesState.sub;

      this.relevantBarcodeDefinitions = this._likutScan.getBarcodesDefinitions(taskArray);
      console.log('Relevant Barcode Definitions\n', this.relevantBarcodeDefinitions);
    }

    this.resolveQuantityTypesParametersFromCustomerInformation();

    this.populateValidQuantitiesState();

    this.allProducts = (products as AllProducts[]).reduce((p, c) => {
      delete c.Stock;
      p[c.ProductId] = c;
      return p;
    }, {});

    this.handleForgetOriginalStock();

    await this.handleBuildStockRecord(products);

    if (this.isNewTask || this.canAddNewItemsAsMelaket) {
      this.allProductsForAddNewProductPopup = products;
    }

    this.handleUsingRefresh();

    this.setupFormInteractivity();

    this.likutProductDisplayNewRoutes$.pipe(
      tap((value) => console.log('likutProductDisplayNewRoutes$', value))
    );

    this.likutMekabelDisplay$.pipe(tap((value) => console.log('likutMekabelDisplay$', value)));

    merge(this.selectedProducts$, this.likutProductDisplayNewRoutes$, this.likutMekabelDisplay$)
      .pipe(
        tap((value) => console.log('value:', value)),
        map((value) => value.length),
        takeUntil(this.destroy$)
      )
      .subscribe((val) => this.totalShown$.next(val));

    this.totalShown$.next(
      this.selectedProducts$.value.length ||
        this.likutProductDisplayNewRoutes$.value.length ||
        this.likutMekabelDisplay$.value.length
    );
    this.likutMekabelDisplay$.subscribe((value) => this.selectedProducts$.next(value));

    // TODO see if needs adjusted. maybe can add more than 1 product per task
    if (this.canAddNewItemsAsMelaket) {
      this.productsAlreadyAddedSet = new Set(
        this._likut.likutOpenedNewRoutesState.sub.map((sub) => sub.ProductId)
      );
    }

    this.handleLikutScannerFunctionality();
  }

  openDialog(currentTask, isSurface: boolean) {
    this._likutScan.handleOpenManuallyAddScanPopup(currentTask, isSurface);
    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      this.currentlyEdittedTask.likut.LikutPackQty = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTask.likut.LikutPackQty || 0
      );
      this.totalPackQ = this.currentlyEdittedTask.likut.LikutPackQty;
      this._likutScan.updateQForLine(this.totalPackQ);
      return;
    }

    // this._likutScan.updateQForLine(this.totalQ);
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
  }

  resolveQuantityTypesParametersFromCustomerInformation() {
    this.worksInBothSinglesAndPackQuantity = this._ss.CustomerInformation.LikutType === '0';
    this.worksInSinglesQuantity = this._ss.CustomerInformation.LikutType === '1';
    this.worksInPackQuantity = this._ss.CustomerInformation.LikutType === '2';
    if (this.isNewTask) {
      this.worksInBothSinglesAndPackQuantity = true;
      this.worksInSinglesQuantity = false;
      this.worksInPackQuantity = false;
      this.LikutType = '0';
    }
  }

  async handleBuildStockRecord(products: AllProducts[]) {
    if (!this.refreshStockOnEntryAndDisplay || !this.isLikut) {
      return;
    }

    await new Promise<void>((resolve) => {
      this._ss
        .RefreshMlayServiceDefault1()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            if (typeof res === 'string' || !res.recordset?.length) {
              return resolve();
            }

            const stockRecord = res.recordset.reduce((p, c) => {
              p[c.it] = c;
              return p;
            }, {} as Record<string, { it: string; mly: number }>);

            for (const product of products) {
              if (stockRecord[product.ProductId]) {
                product.Stock = stockRecord[product.ProductId].mly || 0;
              }
            }

            for (const item of this._likut.likutOpenedNewRoutesState.sub) {
              if (stockRecord[item.ProductId]) {
                item.Stock = stockRecord[item.ProductId].mly || 0;
              }
            }

            for (const item of this._likut.likutMekabelOpenedState.main.rows) {
              if (stockRecord[item.ProductId]) {
                item.Stock = stockRecord[item.ProductId].mly || 0;
              }
            }

            resolve();
          },
          error: () => {
            resolve();
          },
        });
    });
  }

  handleUsingRefresh() {
    if (this._likut.isMekabel) {
      this.refreshLikutMekabelSubjects('allProductsDisplay');
      return;
    }
    this.refreshLikutNewRouteSubjects('allProductsDisplay');

    return;
  }

  // when typing for item we come to this func

  refreshLikutMekabelSubjects(type: 'allProductsDisplay') {
    const productSearchValue: string = this.productSearch.value.toLowerCase();
    const len = productSearchValue.length;
    console.log(productSearchValue);

    let allProducts: LikutMekabelDisplay[] = this._likut.likutMekabelOpenedState.main.rows.map(
      (likut) => ({ likut, taskIdentifier: this._likut.getLineIdentifier(likut) })
    );

    if (len) {
      const splitValue = productSearchValue.split(' ');

      allProducts = allProducts.map((display) => {
        let counter = 0;

        const { ProductName, ProductId, Barcode } = display.likut;

        const prodNameWithoutSpaces = (ProductName || '').replace(/\s/g, '').toLowerCase(),
          productIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
          itemBarcodeWithoutSpaces = (Barcode || '').replace(/\s/g, '').toLowerCase(),
          allStrings =
            typeof prodNameWithoutSpaces === 'string' &&
            typeof itemBarcodeWithoutSpaces === 'string' &&
            typeof productIdWithoutSpaces === 'string';

        // V8 optimizes this if statement, maybe
        if (allStrings) {
          for (let j = 0; j < splitValue.length; j++) {
            if (
              (prodNameWithoutSpaces && prodNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
              (productIdWithoutSpaces && productIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
              (itemBarcodeWithoutSpaces && itemBarcodeWithoutSpaces.indexOf(splitValue[j]) > -1)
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
      // if (this._likut.isCheckerAgent) {
      // 	for (const display of allProducts) {
      // 		display.mismatchedQuantitiesToShowChecker = display.likut.TeudaQty !== display.likut.TeudaQtyKabala || display.likut.TeudaPackQty !== display.likut.TeudaPackQtyKabala;
      // 	}
      // }

      this.likutMekabelDisplay$.next(allProducts);
      const isAnyMatch = allProducts.filter((likut) => likut.matchesSearch);
      if (isAnyMatch.length) {
        this.virtualScroll.scrollToIndex(
          allProducts.findIndex(
            (display) => display.likut.ProductId === isAnyMatch[0].likut.ProductId
          )
        );
      }
    }
  }
  refreshLikutNewRouteSubjects(type: 'allProductsDisplay') {
    const productSearchValue: string = this.productSearch.value.toLowerCase();
    const len = productSearchValue.length;

    let allProducts: LikutProductDisplayNewRoute[] = this._likut.likutOpenedNewRoutesState.sub.map(
      (likut) => ({ product: this.allProducts[likut.ProductId], likut })
    );

    // if (this.showEitur === null) {
    // 	this.showEitur = allProducts.some(product => product.likut.Eitur);
    // }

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
      if (this._likut.isCheckerAgent) {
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

  handlePopupOpen(task: ProductDisplayLikutOrTruck | LikutMekabelDisplay) {
    console.log(task);
    if (this.isProductWithLikutMekabel(task)) {
      console.log('test1');
      this.handleLikutMekabelPopupOpen(task);
      return;
    }
    if ((!this._likut.isMelaketAgent && !this._likut.isCheckerAgentAndCanEdit) || !task.product) {
      return;
    }

    this.currentlyEdittedTask = task;

    if (this.isProductWithLikut(task)) {
      task.opened = true;
      this.currentlyEdittedLikutTask$.next(task);
      this._likutScan.refreshFilter(task.likut);
      this.currentlyEdittedTaskPreviousCollectedValue = +task.likut.LikutQty;
      this.currentlyEdittedTaskPreviousCollectedPacksValue = +task.likut.LikutPackQty;
    }

    this.form.controls.collected.reset();
    this.form.controls.collectedPacks.reset();
    this.form.controls.price.reset();

    this.showHideProductDetailPopup(true);

    // setTimeout(() => {
    // 	if (this.isLikutScannerActive) return
    // 	if (this.collectedInput) {
    // 		this.collectedInput.nativeElement.focus();
    // 		return;
    // 	}
    // 	if (this.collectedPacksInput) {
    // 		this.collectedPacksInput.nativeElement.focus();
    // 	}
    // }, 0);
  }

  handleLikutMekabelPopupOpen(task: LikutMekabelDisplay) {
    console.log(task);
    task.opened = true;
    this.currentlyEdittedTaskLikutMekabel = task;
    this.currentlyEdittedLikutMekabelTask$.next(task);

    this._likutScan.refreshFilter(task.likut);

    // this.form.controls.collected.reset();
    // this.form.controls.collectedPacks.reset();
    // this.form.controls.price.reset();

    this.showHideProductDetailPopup(true);

    setTimeout(() => {
      this.collectedInput?.nativeElement.focus();
      // hack to refresh view for OnPush
      this._likut.likutCheckboxStateFormGroup.reset(this._likut.likutCheckboxStateFormGroup.value);
    }, 0);
  }

  handlePopupClose() {
    this.normalizeCurrentlyEdittedTaskNumbers();
    console.log(this.totalPackQ);
    this.currentlyEdittedTask = this.currentlyEdittedTaskLikutMekabel = null;
    this.currentlyEdittedLikutTask$.next(null);
    this.currentlyEdittedLikutMekabelTask$.next(null);

    this.form.reset();
    this._likutScan.resetFilter();

    this.showHideProductDetailPopup(false);
  }

  showHideProductDetailPopup(value: boolean): void {
    this.isEditQuantityPopupShown$.next(value);
  }

  handleQuantityButtonPress(
    action: 'increment' | 'decrement',
    quantity: 'single' | 'pack' = 'single'
  ) {
    console.log('action ' + action);
    console.log('quantity ' + quantity);
    // if (!('likut' in this.currentlyEdittedTask)) return;
    if (!this.worksInBothSinglesAndPackQuantity && !this.isNewTask) {
      quantity = this.worksInSinglesQuantity ? 'single' : 'pack';
      console.log('quantity ' + quantity);
    }
    this.handleQuantityIncrementOrDecrement(action, quantity);

    const { collected, collectedPacks, packs, singles } =
      this.getCollectedInCurrentlyEdittedProduct();

    const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

    const mode: Parameters<typeof getLineIdentifier>[0]['mode'] = this.pageMode$.value;

    let identifier: string;

    identifier = getLineIdentifier({
      mode: mode as 'likut-mekabel',
      task: this.currentlyEdittedTaskLikutMekabel.likut,
    });
    this.likutMekabelDisplay$.next(this.likutMekabelDisplay$.value);

    if (
      !this.handleChangeValidityColor({
        collected,
        collectedPacks,
        lineIdentifier: identifier,
        packs,
        singles,
        totalQuantity,
      })
    ) {
      return;
    }

    // TODO What about collectedPAcks?
  }

  getTotalQuantityOfCurrentlyEdittedTask(): number {
    console.log('total');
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
    const { singles, packs, collected, collectedPacks, lineIdentifier, totalQuantity } = quantities;

    if (this.isLikutMekabel) {
      this.validQuantitiesState[lineIdentifier] =
        (+this.form.controls.collected.value || collected) === +singles &&
        (+this.form.controls.collectedPacks.value || collectedPacks) === +packs;

      return false;
    }

    if (this.worksInBothSinglesAndPackQuantity) {
      this.validQuantitiesState[lineIdentifier] =
        (+this.form.controls.collected.value || collected) === +singles &&
        (+this.form.controls.collectedPacks.value || collectedPacks) === +packs;
      if (this._likut.isCheckerAgent) {
        if ('mismatchedQuantitiesToShowChecker' in this.currentlyEdittedTask) {
          this.currentlyEdittedTask.mismatchedQuantitiesToShowChecker =
            !this.validQuantitiesState[lineIdentifier];
          this.likutProductDisplayNewRoutes$.next([...this.likutProductDisplayNewRoutes$.value]);
        }
        return false;
      }
      return false;
    }

    this.validQuantitiesState[lineIdentifier] =
      this.form.controls.collected.value === totalQuantity;
    if (this._likut.isCheckerAgent) {
      if ('mismatchedQuantitiesToShowChecker' in this.currentlyEdittedTask) {
        this.currentlyEdittedTask.mismatchedQuantitiesToShowChecker =
          !this.validQuantitiesState[lineIdentifier];
      }
      return false;
    }

    return true;
  }

  async handleQuantityIncrementOrDecrement(
    action: 'increment' | 'decrement',
    quantity: 'single' | 'pack'
  ) {
    const field = quantity === 'single' ? 'QTY' : 'PackQTY';
    const controlName = quantity === 'single' ? 'collected' : 'collectedPacks';

    if (action === 'increment') {
      this.currentlyEdittedTaskLikutMekabel.likut[field]++;
    }

    if (action === 'decrement') {
      this.currentlyEdittedTaskLikutMekabel.likut[field] = Math.max(
        this.currentlyEdittedTaskLikutMekabel.likut[field] - 1,
        0
      );
    }

    this.form.controls[controlName].setValue(this.currentlyEdittedTaskLikutMekabel.likut[field]);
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

  async handleCheckboxPress(line: ProductDisplay | LikutProductDisplayNewRoute) {
    if (this.isLikut && 'likut' in line) {
      line.opened = true;
      if (!line.product) return;

      this.likutProductDisplayNewRoutes$.next([...this.likutProductDisplayNewRoutes$.value]);

      const identifier = getLineIdentifier({ mode: 'likut', task: line.likut });

      const state = this.checkboxState[identifier];
      if (this._likut.isCheckerAgent) {
        // this.checkboxState[identifier] = !state;
        this._change.detectChanges();
        return;
      }
      const likutProduct = this._likut.likutOpenedNewRoutesState.sub.find(
        (likut) =>
          likut.TeudaNum === line.likut.TeudaNum && likut.TeudaLineNum === line.likut.TeudaLineNum
      );

      if (likutProduct) {
        const scansDictionary = this._likutScan.buildScanDictionary();
        if (scansDictionary[this._likutScan.getTaskIdentifierForScan(likutProduct)]) {
          const confirmation = await this._alert.customConfirmAlert(
            `האם אתה בטוח שברצונך לבטל את כל סריקות המוצר ${line.product.Product_Name}?`
          );
          if (!confirmation) {
            line.opened = false;
            this.checkboxState[identifier] = false;
            this.likutProductDisplayNewRoutes$.next([...this.likutProductDisplayNewRoutes$.value]);
            return;
          }
          this._likutScan.clearItemFromScanHistory(likutProduct);
        }

        if (this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity) {
          likutProduct.LikutQty = state ? 0 : line.likut.TeudaQuantity;
          line.likut.LikutQty = likutProduct.LikutQty;
        }

        if (this.worksInBothSinglesAndPackQuantity || this.worksInPackQuantity) {
          likutProduct.LikutPackQty = state ? 0 : line.likut.TeudaPackQuantity;
          line.likut.LikutPackQty = likutProduct.LikutPackQty;
        }

        this.likutProductDisplayNewRoutes$.next([...this.likutProductDisplayNewRoutes$.value]);

        // this._change.detectChanges();
      } else {
        console.log('i should never show');
      }
    }
  }

  async handleCheckboxPressLikutMekabel(line: LikutMekabelDisplay) {
    line.opened = true;

    const lineIdentifier = getLineIdentifier({ mode: 'likut-mekabel', task: line.likut });
    const control = this._likut.likutCheckboxStateFormGroup.get(lineIdentifier);
    if (!control) {
      throw new Error('Control not found');
    }
    const newCheckState = !control.value;

    const likutProduct = this._likut.likutMekabelOpenedState.main.rows.find(
      (likut) =>
        likut.TeudaNum === line.likut.TeudaNum && likut.TeudaLineNum === line.likut.TeudaLineNum
    );

    if (likutProduct) {
      const scansDictionary = this._likutScan.buildScanDictionary();
      if (scansDictionary[this._likutScan.getTaskIdentifierForScan(likutProduct)]) {
        const confirmation = await this._alert.customConfirmAlert(
          `האם אתה בטוח שברצונך לבטל את כל סריקות המוצר ${line.likut.ProductName}?`
        );
        if (!confirmation) {
          line.opened = false;
          // this.checkboxState[lineIdentifier] = false;
          control.setValue(false);
          this.likutMekabelDisplay$.next([...this.likutMekabelDisplay$.value]);
          this._change.markForCheck();
          return;
        }
        this._likutScan.clearItemFromScanHistory(likutProduct);
      }

      if (this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity) {
        likutProduct.TeudaQtyKabala = newCheckState ? line.likut.TeudaQty : 0;
        line.likut.TeudaQtyKabala = likutProduct.TeudaQtyKabala;
      }

      if (this.worksInBothSinglesAndPackQuantity || this.worksInPackQuantity) {
        likutProduct.TeudaPackQtyKabala = newCheckState ? line.likut.TeudaPackQty : 0;
        line.likut.TeudaPackQtyKabala = likutProduct.TeudaPackQtyKabala;
      }

      // this.likutProductDisplayNewRoutes$.next([...this.likutProductDisplayNewRoutes$.value]);

      // this._change.detectChanges();
      this.likutMekabelDisplay$.next([...this.likutMekabelDisplay$.value]);
    } else {
      console.log('i should never show');
    }

    // if (this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity) {
    // 	line.likut.TeudaQtyKabala = newCheckState ? line.likut.TeudaQty : 0;
    // }

    // if (this.worksInBothSinglesAndPackQuantity || this.worksInPackQuantity) {
    // 	line.likut.TeudaPackQtyKabala = newCheckState ? line.likut.TeudaPackQty : 0;
    // }

    // const { TeudaQty: singles, TeudaPackQty: packs, TeudaQtyKabala: collected, TeudaPackQtyKabala: collectedPacks } = line.likut;

    // this.handleChangeValidityColor({ collected, collectedPacks, lineIdentifier, packs, singles, totalQuantity: 0 });

    // this.likutMekabelDisplay$.next(this.likutMekabelDisplay$.value);
  }

  async moveToFinishTask() {
    const subPath = this.pageMode$.value;

    if (!this._likut.isCheckerAgent) {
      let totalQuantities: number;

      console.log('isLikut');
      totalQuantities = this._likutScan.getTotalCollectedQuantityForRows(
        this.likutProductDisplayNewRoutes$.value.map((row) => row.likut)
      );

      if (this.isLikutMekabel) {
        this._likutScan.getTotalCollectedQuantityForRows(
          this.likutMekabelDisplay$.value.map((row) => row.likut)
        );
        console.log(this.likutMekabelDisplay$.value.length);
        if (!this.likutMekabelDisplay$.value.length) {
          alert('לא ניתן לסיים משימה ללא מוצרים');
          return;
        }

        // if product has quantities, it must have a warehouse selected, otherwise it must not have a warehouse selected
        const rowsWithWarehouseSelected = new Set(this._likut.getRowsWithWarehouseSelected());

        this.likutMekabelDisplayWithScans$
          .pipe(
            map((rows) =>
              rows.find((row) => {
                const hasQuantities = row.anyQuantities;
                const hasWarehouse = rowsWithWarehouseSelected.has(row.taskIdentifier);
                if (hasQuantities) {
                  return !hasWarehouse;
                }
                return hasWarehouse;
              })
            ),
            switchMap((rowMissingWarehouseOrQuantity) => {
              if (rowMissingWarehouseOrQuantity) {
                const index = this.likutMekabelDisplay$.value.findIndex(
                  (display) => display === rowMissingWarehouseOrQuantity
                );
                this.virtualScroll.scrollToIndex(index);
                return throwError(() => new Error('Missing warehouse or quantity'));
              }
              return of(null);
            }),
            takeUntil(this.destroy$)
          )
          .subscribe({
            next: () => {
              const queryParams: Params = {};
              if (this.isNewTask) {
                queryParams['new'] = true;
              }
              this._router.navigate(['likut', 'finish', 'mekabel'], { queryParams });
            },
            error: () => {
              alert('יש לבחור מחסן לכל המוצרים עם כמויות');
            },
          });
        return;
      }
      console.log(totalQuantities);
      // if (!totalQuantities) {
      // 	this._alert.customAlert('לא ניתן לסיים משימה ללא כמויות');
      // 	return;
      // }

      this._router.navigate([subPath, 'finish']);
      return;
    }

    let uncheckedItem = Object.entries(this.checkboxState).find(([_, state]) => !state);

    let array: LikutSubSQL[];

    if (this.isLikut) {
      array = this._likut.likutOpenedNewRoutesState.sub.filter(
        (sub) => this.allProducts[sub.ProductId]
      );
      uncheckedItem = Object.entries(this.checkboxState).find(
        ([productid, state]) => !state && this.allProducts[productid.split(' - ')[0]]
      );
    }

    if (
      uncheckedItem ||
      !Object.entries(this.checkboxState).length ||
      Object.entries(this.checkboxState).length !== array.length
    ) {
      if (!this.isLocal) {
        alert(this._text.store.cantFinishAlert);
        if (uncheckedItem) {
          this.virtualScroll.scrollToIndex(
            this.likutProductDisplayNewRoutes$.value.findIndex(
              (prod) => prod.product.ProductId === uncheckedItem[0].split(' - ')[0]
            )
          );
        }
        return;
      }
    }

    this._router.navigate([subPath, 'finish']);
  }

  SearchClear() {
    this.productSearch.reset();
  }

  handleBarcodePopupOpen() {
    this.isBarcodePopupOpen$.next(true);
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

    this.detectedCode = '';

    this.isBarcodePopupOpen$.next(false);
  }

  async handleSendLikutBackToMelaket() {
    try {
      this._alert.customAlert(this._text.store.processSuccessful[0]);
      this.isCheckerReturnPopupOpen$.next(false);
      this.handleMelaketGoBack();
    } catch (error) {
      alert(this._text.store.couldntPatch);
    }
  }

  async handleMelaketGoBack(destination: 'back' | 'home' = 'back') {
    try {
      await this.handleChangeOpenedBy();

      if (this.isLikut) {
        this._likut.resetLikutState();
      }
      if (destination === 'back') {
        history.back();
        return;
      }
      if (destination === 'home') {
        this._router.navigate(['home'], { replaceUrl: true });
        return;
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
    }
  }
  async handleChangeOpenedBy(): Promise<void> {
    if (this.isLikutMekabel || this.isDevelopment) return;
    if (this.isLikut) {
      return await new Promise((resolve, reject) => {
        const teudaNums = [
          ...new Set(this._likut.likutOpenedNewRoutesState.sub.map((likut) => likut.TeudaNum)),
        ];
        this._ss
          .getLikutByTeudaNumMain(teudaNums, 'freeup')
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (res) => {
              if (typeof res === 'string') {
                return reject();
              }
              resolve();
            },
            error: () => {
              reject();
            },
          });
      });
    }
  }

  setupFormInteractivity() {
    this.form.controls.collected.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (value) => {
        console.log(value);
        if (value === null) return;

        if (+value < 0 || isNaN(+value)) {
          this.form.controls.collected.reset();
        }

        const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();

        if (+value > singles && !this.canGoAboveOriginalQuantity) {
          this.form.controls.collected.reset(singles);
        }

        if (this.isProductWithLikut(this.currentlyEdittedTask) && !this.isLikutMekabel) {
          const previousValue =
            this.currentlyEdittedTaskPreviousCollectedValue ??
            +this.currentlyEdittedTask.likut.LikutQty;
          if (
            this.isLikut &&
            this._likut.hasLikutCheckTotalQuantity === 'quantity' &&
            previousValue < +value
          ) {
            const line = this.getCurrentLineInTask();
            if (this._likutScan.handleShouldConfirmQuantityForTask(line, +value)) {
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this.form.controls.collected.reset(previousValue, { emitEvent: false });
              }
            }
          }
        }

        this.syncTaskQuantityWithForm({
          quantity:
            this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity
              ? 'single'
              : 'pack',
        });

        const { collected, collectedPacks } = this.getCollectedInCurrentlyEdittedProduct();
        const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

        let lineIdentifier = '';

        if (this.isProductWithLikut(this.currentlyEdittedTask)) {
          const modeTyped = 'likut';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.likut,
          });
        }

        if (this.isLikutMekabel) {
          const modeTyped = 'likut-mekabel';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTaskLikutMekabel.likut,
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
        console.log(value);
        if (value === null) return;

        if (+value < 0 || isNaN(+value)) {
          this.form.controls.collectedPacks.reset();
        }

        const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();

        if (+value > packs && !this.canGoAboveOriginalQuantity) {
          this.form.controls.collectedPacks.reset(packs);
        }

        if (this.isProductWithLikut(this.currentlyEdittedTask) && !this.isLikutMekabel) {
          const previousValue =
            this.currentlyEdittedTaskPreviousCollectedPacksValue ??
            +this.currentlyEdittedTask.likut.LikutPackQty;
          if (
            this.isLikut &&
            this._likut.hasLikutCheckTotalQuantity === 'pack' &&
            previousValue < +value
          ) {
            const line = this.getCurrentLineInTask();
            if (this._likutScan.handleShouldConfirmQuantityForTask(line, value)) {
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this.form.controls.collectedPacks.reset(previousValue, { emitEvent: false });
              }
            }
          }
        }

        this.syncTaskQuantityWithForm({ quantity: 'pack' });

        const { collected, collectedPacks } = this.getCollectedInCurrentlyEdittedProduct();
        const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

        let lineIdentifier = '';

        if (this.isProductWithLikut(this.currentlyEdittedTask)) {
          const modeTyped = 'likut';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.likut,
          });
        }

        if (this.isLikutMekabel) {
          const modeTyped = 'likut-mekabel';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTaskLikutMekabel.likut,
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
        if (!this.isLikutMekabel && (value === null || !this._likut.isCheckerAgentAndCanEdit))
          return;

        if (+value < 0 || isNaN(+value)) {
          this.form.controls.price.reset(0);
        }

        if (+value > MAX_PRODUCT_PRICE) {
          this.form.controls.price.reset(MAX_PRODUCT_PRICE);
        }

        if (this.isProductWithLikut(this.currentlyEdittedTask)) {
          this.currentlyEdittedTask.likut.LikutPrice = +this.form.controls.price.value || 0;
        }

        if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
          this.currentlyEdittedTaskLikutMekabel.likut.PriceOut =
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

        if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
          this.currentlyEdittedTaskLikutMekabel.likut.DiscountOut =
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

        if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
          this.currentlyEdittedTaskLikutMekabel.likut.EiturFrom =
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

        if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
          this.currentlyEdittedTaskLikutMekabel.likut.EiturTo =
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

        if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
          this.currentlyEdittedTaskLikutMekabel.likut.ItemRemark =
            this.form.controls.remark.value || '';
        }
      },
    });

    this.form.controls.warehouse.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (value === null || value === '') return;

        this.currentlyEdittedTaskLikutMekabel.likut.WarehouseFromID =
          this.form.controls.warehouse.value || '';
        console.log(this.form.value);
      },
    });
    this.productSearch.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.handleUsingRefresh();
    });

    if (this.isNewTask || this.canAddNewItemsAsMelaket) {
      this.addProductSearch$ = this.addProductFormControl.valueChanges.pipe(
        startWith(''),
        map((value) => {
          console.log(value);
          const name = value;
          return name
            ? this._filterProduct(name as string)
            : this.allProductsForAddNewProductPopup
                .filter((prod) => !this.productsAlreadyAddedSet.has(prod.ProductId))
                .slice(0, 50);
        })
      );
    }
    console.log(this.form.value);
  }

  async syncTaskQuantityWithForm(options: { quantity: 'single' | 'pack' }) {
    if (options.quantity === 'single') {
      if (this.isProductWithLikut(this.currentlyEdittedTask)) {
        this.currentlyEdittedTask.likut.LikutQty = this.currentlyEdittedTaskPreviousCollectedValue =
          +this.form.controls.collected.value;
        this._change.detectChanges();
        return;
      }

      if (this.isLikutMekabel) {
        this.currentlyEdittedTaskLikutMekabel.likut.TeudaQtyKabala =
          +this.form.controls.collected.value;
      }
    }

    if (options.quantity === 'pack') {
      if (this.isProductWithLikut(this.currentlyEdittedTask)) {
        this.currentlyEdittedTask.likut.LikutPackQty =
          this.currentlyEdittedTaskPreviousCollectedPacksValue =
            +this.form.controls.collectedPacks.value;
        return;
      }

      if (this.isLikutMekabel) {
        this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQtyKabala =
          +this.form.controls.collectedPacks.value;
      }
    }
  }

  openSnackbarForNoBarcode(barcode: string) {
    this._bottomPopup.show(
      `${this._text.store.barcodeNotFound[0]} ${barcode} ${this._text.store.barcodeNotFound[1]}`,
      { action: '' }
    );
  }

  openSnackbarForDuplicatePackageID() {
    this._bottomPopup.show(`לא ניתן להוסיף אריזה זאת שוב`);
  }

  openSnackbarForAlreadyCheckedAndCannotBeScanned() {
    this._bottomPopup.show(`לא ניתן לסרוק פריט זה כעת`);
  }

  populateValidQuantitiesState() {
    if (this.isLikutMekabel) {
      this.validQuantitiesState = this._likut.likutMekabelOpenedState.main.rows.reduce((p, c) => {
        const packs = c.TeudaPackQty === c.TeudaPackQtyKabala,
          singles = c.TeudaQtyKabala === c.TeudaQty,
          identifier = getLineIdentifier({ mode: 'likut-mekabel', task: c });
        if (this.worksInBothSinglesAndPackQuantity) {
          p[identifier] = packs && singles;
        }
        if (this.worksInPackQuantity) {
          p[identifier] = packs;
        }
        if (this.worksInSinglesQuantity) {
          p[identifier] = singles;
        }

        return p;
      }, {});

      return;
    }

    this.validQuantitiesState = this._likut.likutOpenedNewRoutesState.sub.reduce((p, c) => {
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

  handlePressEnterOnSearch(e?: KeyboardEvent) {
    if (e.key !== 'Enter') return;
    let relevantProducts: (ProductDisplay | LikutProductDisplayNewRoute)[] =
      this.selectedProducts$.value.filter((f) => f.matchesSearch);

    if (this.isLikut && !relevantProducts.length) {
      relevantProducts = this.likutProductDisplayNewRoutes$.value.filter((f) => f.matchesSearch);
    }

    if (relevantProducts.length === 1) {
      const prod = relevantProducts[0];

      if (this.isLikut && 'likut' in prod) {
        const likut = this._likut.likutOpenedNewRoutesState.sub.find(
          (opened) => opened.ProductId === prod.product?.ProductId
        );
        if (
          likut &&
          !this._likut.isCheckerAgent &&
          this._ss.CustomerInformation.LikutSearch === '1'
        ) {
          const identifier = getLineIdentifier({ mode: 'likut', task: likut });
          this.checkboxState[identifier] = true;

          prod.opened = true;

          likut.LikutQty = likut.TeudaQuantity;
          likut.LikutPackQty = likut.TeudaPackQuantity;
        }
      }
    }
  }

  getSinglesAndPacksInCurrentlyEdittedProduct(): { singles: number; packs: number } {
    const singles = 0,
      packs = 0;

    if (this.isLikutMekabel) {
      return {
        singles: this.currentlyEdittedTaskLikutMekabel.likut.TeudaQty,
        packs: this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQty,
      };
    }

    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      return {
        singles: this.currentlyEdittedTask.likut.TeudaQuantity,
        packs: this.currentlyEdittedTask.likut.TeudaPackQuantity,
      };
    }

    return { singles, packs };
  }

  normalizeCurrentlyEdittedTaskNumbers() {
    if (!this.currentlyEdittedTask && !this.currentlyEdittedTaskLikutMekabel) return;
    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      this.currentlyEdittedTask.likut.LikutQty = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTask.likut.LikutQty || 0
      );
      this.currentlyEdittedTask.likut.LikutPackQty = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTask.likut.LikutPackQty || 0
      );
      this.totalPackQ = this.currentlyEdittedTask.likut.LikutPackQty;
      console.log(this.currentlyEdittedTask.likut.LikutPackQty);
      return;
    }

    if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
      this.currentlyEdittedTaskLikutMekabel.likut.TeudaQtyKabala = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTaskLikutMekabel.likut.TeudaQtyKabala || 0
      );
      this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQtyKabala = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQtyKabala || 0
      );
      this.currentlyEdittedTaskLikutMekabel.likut.PriceOut = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTaskLikutMekabel.likut.PriceOut || 0
      );
      this.currentlyEdittedTaskLikutMekabel.likut.DiscountOut = +formatNumberToMaxPrecision(
        +this.currentlyEdittedTaskLikutMekabel.likut.DiscountOut || 0
      );
      return;
    }
  }

  getCollectedInCurrentlyEdittedProduct() {
    const { singles, packs } = this.getSinglesAndPacksInCurrentlyEdittedProduct();
    let itemID = '',
      collected = 0,
      collectedPacks = 0,
      docID = '';

    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      itemID = this.currentlyEdittedTask.likut.ProductId;
      collected = this.currentlyEdittedTask.likut.LikutQty;
      collectedPacks = this.currentlyEdittedTask.likut.LikutPackQty;
      docID = this.currentlyEdittedTask.likut.TeudaNum;
      return { singles, packs, itemID, collected, collectedPacks, docID };
    }

    if (this.isLikutMekabel) {
      itemID = this.currentlyEdittedTaskLikutMekabel.likut.ProductId;
      collected = this.currentlyEdittedTaskLikutMekabel.likut.TeudaQtyKabala;
      collectedPacks = this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQtyKabala;
      docID = this.currentlyEdittedTaskLikutMekabel.likut.TeudaNum;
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
    if (this.isNewTask) {
      console.log(e);
      this.handleSelectNewProductForMekabel(e);
      return;
    }

    this.handleSelectNewProductForMelaket(e);
  }

  handleSelectNewProductForMelaket(e: MatAutocompleteSelectedEvent) {
    console.log(e.option.value);
    const addedItem = this.handleAddNewProductToTaskForMelaket(e.option.value);
    this.handleAddSelectedProductForMelaket(addedItem);
    this.refreshBarcodeDefinitions();
  }

  handleSelectNewProductForMekabel(e: MatAutocompleteSelectedEvent) {
    console.log(e.option.value);
    const addedItem = this.handleAddNewProductToTaskForMekabel(e.option.value);
    console.log(addedItem);
    this.handleAddSelectedProductForMekabel(addedItem);
    this.refreshBarcodeDefinitions();
  }

  handleAddSelectedProductForMekabel(
    product: LikutMekabelDisplay,
    options: { skipPopup: boolean } = { skipPopup: false }
  ) {
    console.log(product);
    this.productsAlreadyAddedSet.add(product.likut.ProductId);
    console.log(this.productsAlreadyAddedSet);
    this._likut.addMekabelWarehouseControl(product.likut);
    this.isAddNewProductForChangeWarehousePopupShown$.next(false);
    this.addProductFormControl.reset();
    options.skipPopup = false;
    if (options.skipPopup) return;
    this.handleLikutMekabelPopupOpen(product);
  }
  handleAddSelectedProductForMelaket(
    product: LikutProductDisplayNewRoute,
    options: { skipPopup: boolean } = { skipPopup: false }
  ) {
    this.productsAlreadyAddedSet.add(product.likut.ProductId);
    this.isAddNewProductForChangeWarehousePopupShown$.next(false);
    this.addProductFormControl.reset();
    if (options.skipPopup) return;
    this.handlePopupOpen(product);
  }

  handleAddNewProductToTaskForMekabel(product) {
    console.log(product);
    console.log(this.form.controls.collected.value);
    const likutDisplay = this.handleGenerateLikutMekabelDisplayFromAllProducts(product);
    const { likut } = likutDisplay;

    this._likut.likutWarehouseMove.main.rows.push(likut);
    console.log(this._likut.likutWarehouseMove);

    this.likutMekabelDisplay$.next([
      ...this.likutMekabelDisplay$.value,
      { likut, taskIdentifier: this._likut.getLineIdentifier(likut) },
    ]);
    console.log(likutDisplay);
    return likutDisplay;
  }

  handleAddNewProductToTaskForMelaket(product) {
    console.log(product);
    const productDisplay = this._likut.handleGenerateProductDisplayFromAllProducts({
      product,
      manuallyAdded: true,
    });

    this._likut.likutWarehouseMove.main.rows.push(productDisplay.likut);
    console.log(this._likut.likutWarehouseMove);

    this.likutProductDisplayNewRoutes$.next([
      ...this.likutProductDisplayNewRoutes$.value,
      productDisplay,
    ]);

    return productDisplay;
  }

  handleForgetOriginalStock() {
    if (this.isLikutMekabel) {
      for (const product of this._likut.likutMekabelOpenedState.main.rows) {
        delete product.Stock;
      }
      return;
    }

    if (this.isLikut) {
      for (const product of this._likut.likutOpenedNewRoutesState.sub) {
        delete product.Stock;
      }
    }
  }

  handleGenerateLikutMekabelDisplayFromAllProducts(product) {
    const likut = {
      // Barcode: product.ItemBarcode,
      // DiscountOut: 0,
      // Eitur: '',
      // ItemRemark: '',
      // PriceOut: 0,
      MoveId: '',
      ProductId: product.ProductId,
      TeudaNum: this._likut.likutWarehouseMove.main.refrenceNumber,
      Extra1: '',
      Extra2: '',
      LineNum: this._likut.likutWarehouseMove.main.rows.length + 1,
      MoveNum: this._likut.likutWarehouseMove.main.refrenceNumber,
      // ItemPicName: product.ItemPicName,
      // ItemStatus: '0',
      Price: product.Price,
      ProductName: product.Product_Name,
      TeudaLineNum: this._likut.likutWarehouseMove.main.rows.length + 1,
      TeudaType: 123,
      // TeudaType: this._likut.likutMekabelOpenedState.main.doctype.num,
      WarehouseFromID: this.form.controls.warehouse.value,
      WarehouseToID: this._likut.likutWarehouseMove.main.WarehouseID,
      QTY: '',
      PackQTY: '',
      Status: '',
      Count: product.Count,
      EiturFrom: '',
      EiturTo: '',
    };
    return {
      opened: true,
      likut,
      taskIdentifier: this._likut.getLineIdentifier(likut),
    };
  }

  handleDeleteLikutMekabelProduct(product: LikutMekabelDisplay) {
    const index = this._likut.likutMekabelOpenedState.main.rows.findIndex(
      (row) => row.TeudaLineNum === product.likut.TeudaLineNum
    );
    this._likut.likutMekabelOpenedState.main.rows.splice(index, 1);
    this._likut.likutMekabelOpenedState.main.rows = [
      ...this._likut.likutMekabelOpenedState.main.rows.map((row, i) => ({
        ...row,
        TeudaLineNum: +i + 1,
      })),
    ];
    this.likutMekabelDisplay$.next(
      this.likutMekabelDisplay$.value
        .filter((prod) => prod.likut.TeudaLineNum !== product.likut.TeudaLineNum)
        .map((prod, i) => ({ ...prod, likut: { ...prod.likut, TeudaLineNum: +i + 1 } }))
    );
    this.productsAlreadyAddedSet.delete(product.likut.ProductId);
    this.productToBeDeleted$.next(null);
    if (this.isLikutScannerActive) {
      this.refreshBarcodeDefinitions();
      this._likutScan.clearItemFromScanHistory(product.likut);
    }
    this.handlePopupClose();
  }

  handleDeleteLikutMelaketProduct(product: LikutProductDisplayNewRoute) {
    //likut-scan
    this._likut.likutOpenedNewRoutesState.sub = this._likut.likutOpenedNewRoutesState.sub
      .filter((row) => row.TeudaLineNum !== product.likut.TeudaLineNum)
      .map((row, i) => ({ ...row, TeudaLineNum: +i + 1 }));
    this.likutProductDisplayNewRoutes$.next(
      this.likutProductDisplayNewRoutes$.value
        .filter((prod) => prod.likut.TeudaLineNum !== product.likut.TeudaLineNum)
        .map((prod, i) => ({ ...prod, likut: { ...prod.likut, TeudaLineNum: +i + 1 } }))
    );
    this.productsAlreadyAddedSet.delete(product.likut.ProductId);
    this.melaketProductToBeDeleted$.next(null);
    if (this.isLikutScannerActive) {
      this.refreshBarcodeDefinitions();
      this._likutScan.clearItemFromScanHistory(product.likut);
    }
    this.handlePopupClose();
  }

  openScannerForAddNewProductPopup(e: Event) {
    e.stopPropagation();
    this.handleBarcodePopupOpen();
  }
  //likut-scan
  handleLikutScannerFunctionality() {
    this._barcode
      .createBarcodeStream()
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (barcodeScan) => {
        if (this.dialog.openDialogs.length) return;
        console.log('scan barcode');
        // might be redundant since barcodeStream already filters shift
        barcodeScan = barcodeScan.toLowerCase().replaceAll('shift', '');

        if (this.isEditQuantityPopupShown$.value) {
          if (this.shouldIgnoreScanListeningWhilePopupOpen) return;
          console.log(this.currentlyEdittedTask);
          if (
            this.isProductWithLikut(this.currentlyEdittedTask) ||
            this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)
          ) {
            const { weight } = this.deconstructBarcode(barcodeScan);

            if (!isFinite(+weight) || weight <= 0) {
              console.log('not a valid weight');
              return;
            }

            // TODO add confirm quantity for task check in here as well

            let task: LikutKabalaSubSQL | LikutSubSQL =
              this.currentlyEdittedTaskLikutMekabel?.likut;
            console.log(task);
            if (this.isProductWithLikut(this.currentlyEdittedTask)) {
              task = this.currentlyEdittedTask.likut;
              if (this.checkboxState[getLineIdentifier({ mode: 'likut', task })]) {
                this.openSnackbarForAlreadyCheckedAndCannotBeScanned();
                return;
              }
            }

            this._likutScan.addCustomBarcodeScan({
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
          const definitions = this._likutScan.handleCheckScanBarcodeForMoreThanOneDefinition({
            barcode: barcodeScan,
            productWithBarcodeDefinitions: this.relevantBarcodeDefinitions,
          });
          if (barcodeScan.length === 13 && definitions.length > 1) {
            const definitionsWithLikutRows = definitions.map((definition) => ({
              definition,
              likutRow: this._likut.likutOpenedNewRoutesState.sub.find(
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
                  console.log(123);
                  const scanItem = this._likutScan.handleScanBarcodeCheckAndAddToHistory({
                    barcode: barcodeScan,
                    productWithBarcodeDefinitions: [definition],
                    source: scanHistoryOriginSource.mainScreen_BarcodeStream,
                    checkboxStateDictionary: this.checkboxState,
                  });

                  if (this._likut.hasLikutCheckTotalQuantity && scanItem && !this.isLikutMekabel) {
                    console.log(1);
                    // check total ordered vs all quantity and ask user if to confirm if the quantity is over the total ordered
                    // without mekabel
                    const line = this._likut.likutOpenedNewRoutesState.sub.find((row) =>
                      this._likutScan.isScanForTask(scanItem, row)
                    );

                    if (this._likutScan.handleShouldConfirmQuantityForTask(line)) {
                      // ask user if to confirm the quantity
                      const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                        `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
                      );
                      if (!confirmation) {
                        this._likutScan.handleRemoveFromScanHistory(scanItem.uuid);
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

          console.log('barcodeScan ' + barcodeScan);
          console.log('definitions ' + definitionsToCheck);

          const scanItem = this._likutScan.handleScanBarcodeCheckAndAddToHistory({
            barcode: barcodeScan,
            productWithBarcodeDefinitions: definitionsToCheck,
            source: scanHistoryOriginSource.mainScreen_BarcodeStream,
            checkboxStateDictionary: this.checkboxState,
          });
          console.log(scanItem);
          if (this._likut.hasLikutCheckTotalQuantity && scanItem && !this.isLikutMekabel) {
            console.log(12);
            // check total ordered vs all quantity and ask user if to confirm if the quantity is over the total ordered
            // without mekabel
            const line = this._likut.likutOpenedNewRoutesState.sub.find((row) =>
              this._likutScan.isScanForTask(scanItem, row)
            );
            console.log(line);

            if (this._likutScan.handleShouldConfirmQuantityForTask(line) && line.LStatus !== '5') {
              // ask user if to confirm the quantity
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this._likutScan.handleRemoveFromScanHistory(scanItem.uuid);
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
        ////  identification and add it
        // if (this.canAddNewItemsAsMelaket || this.isLikutMekabel) {
        console.log('11');
        const definitions = this._likutScan.getBarcodesDefinitions([], {
          shouldFilterByRelevantTask: false,
        });
        const relevantBarcodeDefinition = this._likutScan.matchBarcodeToCorrectDefinition(
          barcodeScan,
          definitions
        );
        if (relevantBarcodeDefinition) {
          const prod = this.allProductsForAddNewProductPopup.find(
            (prod) => prod.ProductId === relevantBarcodeDefinition.productWithBarcode.ProductId
          );
          if (!prod) {
            this.openSnackbarForNoBarcode(barcodeScan);
            return;
          }
          const response = await this._alert.customConfirmAlertWithoutBackdropClose(
            `האם להוסיף פריט ${relevantBarcodeDefinition.productWithBarcode.ProductId} - ${prod.Product_Name} למשימה?`
          );
          if (!response) {
            return;
          }
          console.log(prod);
          if (prod) {
            // if (this.isLikutMekabel) {
            const display = this.handleAddNewProductToTaskForMekabel(prod);
            this.handleAddSelectedProductForMekabel(display);
            // } else {
            // 	const display = this.handleAddNewProductToTaskForMelaket(prod);
            // 	this.handleAddSelectedProductForMelaket(display, { skipPopup: true });
            // }
            console.log(barcodeScan);
            console.log(relevantBarcodeDefinition);
            this._likutScan.handleScanBarcodeCheckAndAddToHistory({
              barcode: barcodeScan,
              productWithBarcodeDefinitions: [relevantBarcodeDefinition],
              source: scanHistoryOriginSource.mainScreen_BarcodeStream,
              // if we are adding a new product, it wont be in the checkbox state
              checkboxStateDictionary: {},
            });

            this.refreshBarcodeDefinitions();

            return;
          }
        }

        this.openSnackbarForNoBarcode(barcodeScan);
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
    this._likutScan.handleRemoveFromScanHistory(scanItem.uuid);
    const dialog = this.dialog.open(LikutTaskManuallyAddScanComponent, {
      width: '100%',
      maxWidth: 'unset',
      data: { likut: {}, useOnlyOneScan: true },
    });
    dialog.afterClosed().subscribe((result?: { quantity: number }) => {
      if (result) {
        duplicatedScan.qty = +result.quantity;
        duplicatedScan.source = scanHistoryOriginSource.popupScreen_Manual;
        this._likutScan.manuallyAddScanItem(duplicatedScan);
      }
    });
    return;
  }

  displayFnProduct(input: AllProducts): string {
    return input?.Product_Name || '';
  }

  refreshBarcodeDefinitions() {
    if (this.isLikutMekabel) {
      this.relevantBarcodeDefinitions = this._likutScan.getBarcodesDefinitions(
        this._likut.likutMekabelOpenedState.main.rows
      );
    } else {
      this.relevantBarcodeDefinitions = this._likutScan.getBarcodesDefinitions(
        this._likut.likutOpenedNewRoutesState.sub
      );
    }
  }

  getCurrentLineInTask(): LikutSubSQL | LikutKabalaSubSQL {
    if (this.isLikutMekabel) {
      return this.currentlyEdittedTaskLikutMekabel.likut;
    }
    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      return this.currentlyEdittedTask.likut;
    }
    return null;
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
    product: ProductDisplay | LikutProductDisplayNewRoute | LikutMekabelDisplay | any
  ): product is LikutProductDisplayNewRoute {
    console.log(product);
    if (!product) return false;
    return 'likut' in product && 'TeudaQuantity' in product.likut;
  }
  isProductWithLikutMekabel(
    product: ProductDisplay | LikutProductDisplayNewRoute | LikutMekabelDisplay
  ): product is LikutMekabelDisplay {
    console.log(product);
    if (!product) return false;
    return 'likut' in product;
  }
}
