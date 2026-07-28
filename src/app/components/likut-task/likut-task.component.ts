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
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';

import { ActivatedRoute, Params, Router, TitleStrategy } from '@angular/router';
import { Product2 } from '@interfaces/all-products';
import { generateDummyBarcodeFromDefinition, LikutScanService } from '@services/likut-scan.service';
import {
  DuplicationError,
  IllegalActionError,
  IllegalStateError,
  ValidationError,
} from '@utils/Errors';
import { compress, decompress } from 'lz-string';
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
  filter,
  scan,
  take,
  merge,
  switchMap,
  catchError,
  of,
  throwError,
  distinctUntilChanged,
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
import { AllProducts } from '@interfaces/SQL-morning-responses';
import {
  TruckDistributionSubOpened,
  TruckDistributionSubSQL,
} from '@interfaces/truck-distribution';
import { TruckLoadingSubOpened, TruckLoadingSubSQL } from '@interfaces/truck-loading';
import { AdminTypes } from '@interfaces/users';
import { AlertService } from '@services/alert.service';
import { BarcodeService } from '@services/barcode.service';
import { BottomPopupService } from '@services/bottom-popup.service';
import { IndexedDBService } from '@services/indexed-db.service';
import { LikutService } from '@services/likut.service';
import { StoreService } from '@services/store.service';
import { ScaleService } from '@services/scale.service';
import { TextService } from '@services/text.service';
import { TruckDistributionService } from '@services/truck-distribution.service';
import { TruckLoadingService } from '@services/truck-loading.service';
import { UtilService } from '@services/util.service';
import { MAX_DISCOUNT, MAX_PRODUCT_PRICE } from 'src/app/Utility/constants-products';
import {
  formatNumberToMaxPrecision,
  genericSearchingFunction,
  normalizeNumber,
  range,
} from 'src/app/Utility/functions';
import { environment } from 'src/environments/environment';
import { SubAppModes } from '../likut-clients/likut-clients.component';
import { getLineIdentifier } from './methods';
import { LikutTaskChooseScanToAddComponent } from './likut-task-choose-scan-to-add/likut-task-choose-scan-to-add.component';
import { OnlineStatusService } from '@services/online-status.service';
import { LikutTaskManuallyAddScanComponent } from './likut-task-manually-add-scan/likut-task-manually-add-scan.component';
import { validateMekableEitur } from './mekabel-eitur-validator';

type Opened = { opened?: boolean };

type ProductDisplayBase = { product?: AllProducts; matchesSearch?: boolean };
type ProductDisplayMode = {
  truckTask: (TruckLoadingSubOpened | TruckDistributionSubOpened) & Opened;
};

export type ProductDisplay = ProductDisplayBase & ProductDisplayMode;

export type ProductDisplayLikutOrTruck = ProductDisplay | LikutProductDisplayNewRoute;

export type LikutProductDisplayNewRoute = ProductDisplayBase & {
  likut: LikutSubSQL;
  opened?: boolean;
  mismatchedQuantitiesToShowChecker?: boolean;
  quantitiesMatchOrExceed?: boolean;
};

export type LikutMekabelDisplay = {
  likut: LikutKabalaSubSQL;
  opened?: boolean;
  matchesSearch?: boolean;
  taskIdentifier: string;
  quantitiesMatchOrExceed?: boolean;
  anyQuantities?: boolean;
};

import { AudioService } from '@services/audio.service';
import { LikutSaveService } from '../../features/likut/services/likut-save.service';
import {
  ACTION,
  LIKUT_ACTIONS,
  LIKUT_ACTIONS_SET,
  LikutAction,
} from 'src/app/constants/likut/actions';
import { LikutTaskService } from 'src/app/features/likut/services/likut-task.service';

@Component({
  selector: 'app-likut-task',
  templateUrl: './likut-task.component.html',
  styleUrls: ['./likut-task.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikutTaskComponent implements OnInit, OnDestroy {
  _likutScan = inject(LikutScanService);
  private _online = inject(OnlineStatusService);
  private _audio = inject(AudioService);
  private _likutSave = inject(LikutSaveService);
  action: LikutAction = LIKUT_ACTIONS.None;
  readonly LIKUT_ACTIONS = LIKUT_ACTIONS;
  constructor(
    public _ss: StoreService,
    private _router: Router,
    private _fb: FormBuilder,
    public _likut: LikutService,
    private _alert: AlertService,
    private dialog: MatDialog,
    private _bottomPopup: BottomPopupService,
    private _change: ChangeDetectorRef,
    public _text: TextService,
    public _truckLoading: TruckLoadingService,
    public _truckDistribution: TruckDistributionService,
    private _util: UtilService,
    private _idb: IndexedDBService,
    private _acr: ActivatedRoute,
    private _barcode: BarcodeService,
    private _scaleService: ScaleService,
    private route: ActivatedRoute,
    private likutTaskService: LikutTaskService
  ) {}

  isDevelopment = environment.development;

  productSearch = new FormControl('', { nonNullable: true });

  form = this._fb.group({
    collected: [<number>null],
    collectedPacks: [<number>null],
    price: [<number>null],
    discount: [<number>null],
    eitur: new FormControl('', { nonNullable: true }),
    remark: new FormControl('', { nonNullable: true }),
  });
  allProducts: Record<string, AllProducts> = {};
  AllOrder = [];
  Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

  checkboxState: { [productIDAndTeudaNumAndLineNum: string]: boolean } = {};
  validQuantitiesState: { [productIDAndTeudaNumAndLineNum: string]: boolean } = {};

  lineIdentifier = getLineIdentifier;

  clientName: string;

  productDisplay$ = new BehaviorSubject<ProductDisplay[]>([]);
  isCheckerReturnPopupOpen$ = new BehaviorSubject(false);
  isMelaketReleasePopupOpen$ = new BehaviorSubject(false);

  pageMode$ = new BehaviorSubject<SubAppModes>(location.pathname.split('/')[1] as SubAppModes);
  likutProductDisplayNewRoutes$ = new BehaviorSubject<LikutProductDisplayNewRoute[]>([]);
  isTrucks$ = this.pageMode$.pipe(map((page) => page.includes('truck')));
  isEditQuantityPopupShown$ = new BehaviorSubject(false);
  isNormalPopupShown$ = this.isEditQuantityPopupShown$.pipe(
    map((value) => value && !this.isLikutMekabel)
  );
  isLikutMekabelPopupShown$ = this.isEditQuantityPopupShown$.pipe(
    map((value) => value && this.isLikutMekabel)
  );
  isCompletionPopupShown$ = new BehaviorSubject(false);

  likutMekabelDisplay$ = new BehaviorSubject<LikutMekabelDisplay[]>([]);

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

  readonly LIKUT_MIN_WEIGHT = +this._ss.CustomerInformation.LikutMinWeight;
  readonly LIKUT_MAX_WEIGHT =
    this._ss.CustomerInformation.LikutMaxWeight === '0'
      ? 30
      : +this._ss.CustomerInformation.LikutMaxWeight;

  isOnline$ = this.pageMode$.pipe(
    switchMap((mode) => {
      switch (mode) {
        case 'truck-distribution':
          return this._online.isOnline$;
        default:
          return of(true);
      }
    })
  );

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

  isLikut = location.pathname.includes('likut');
  isLikutMekabel = location.pathname.includes('mekabel');
  isTruckLoading = location.pathname.includes('truck-loading');
  isTruckDistribution = location.pathname.includes('truck-distribution');
  isNewTask = this._acr.snapshot.queryParams['new'] === 'true';

  isLikutMekabelOrderTeudaType =
    this.isLikutMekabel && this._likut.isKabalaTeudaTypeOrder(this._likut.getCurrentTeudaType());
  isLikutMekabelReturnTeudaType =
    this.isLikutMekabel && this._likut.isKabalaTeudaTypeReturn(this._likut.getCurrentTeudaType());

  isLikutScannerActive =
    this.isLikut && this._likut.hasScannerBehavior && !this._likut.isCheckerAgent;
  mustHaveTokefInAllScans =
    this.isLikutScannerActive && this._ss.CustomerInformation.LikutScanner_MustFillTokef === '1';

  isAddNewProductForMekabelPopupOpen$ = new BehaviorSubject(false);
  addProductFormControl = new FormControl('', { nonNullable: true });
  addProductSearch$ = new Observable<AllProducts[]>();
  allProductsForAddNewProductPopup: AllProducts[] = [];
  selectedProductForAddNewProductPopup$ = new BehaviorSubject<AllProducts>(null);
  productsAlreadyAddedSet = new Set<string>();

  productToBeDeleted$ = new BehaviorSubject<LikutMekabelDisplay | null>(null);
  melaketProductToBeDeleted$ = new BehaviorSubject<LikutProductDisplayNewRoute | null>(null);
  isDeleteProductPopupShown$ = combineLatest([
    this.productToBeDeleted$,
    this.melaketProductToBeDeleted$,
  ]).pipe(map((values) => values.some((value) => !!value)));
  //likut-scan
  totalScanQuantityForCurrentItem$ = combineLatest([
    this.isEditQuantityPopupShown$,
    this._likutScan.likutBarcodeScans$,
    merge(this.currentlyEdittedLikutTask$, this.currentlyEdittedLikutMekabelTask$),
  ]).pipe(
    filter(([shown]) => shown),
    map(([_, scans, currentTask]) => {
      if (!this.isProductWithLikut(currentTask) && !this.isProductWithLikutMekabel(currentTask)) {
        return null;
      }
      const totalScans = scans.filter(
        (scan) =>
          scan.rowId === String(currentTask.likut.TeudaLineNum) &&
          scan.teudanum === currentTask.likut.TeudaNum
      );
      if (!totalScans) {
        return null;
      }
      return totalScans.reduce((p, c) => p + c.qty, 0);
    })
  );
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
        let totalQuantity = product.likut.LikutQty || 0;
        let totalPackQuantity = product.likut.LikutPackQty || 0;
        const scans = totalScansDict[this._likutScan.getTaskIdentifierForScan(product.likut)];
        if (scans?.length) {
          for (const scan of scans) {
            totalQuantity += scan.qty || 0;
            totalPackQuantity += scan.packQty || 0;
          }
        }

        let quantitiesMatchOrExceed = false;
        if (product.likut.TeudaPackQuantity > 0) {
          quantitiesMatchOrExceed = totalPackQuantity >= product.likut.TeudaPackQuantity;
        } else if (product.likut.TeudaQuantity > 0) {
          quantitiesMatchOrExceed = totalQuantity >= product.likut.TeudaQuantity;
        }

        return {
          ...product,
          quantitiesMatchOrExceed,
        };
      });
    }),
    map((products) => {
      if (this._likut.sortByMatchedQuantities && this._likut.isMelaketAgent) {
        return [...products].sort((a, b) => {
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

  trackByLikutLine(index: number, item: LikutProductDisplayNewRoute): string {
    if (!item?.likut) return String(index);
    return `${item.likut.ProductId || ''}_${item.likut.TeudaNum || ''}_${
      item.likut.TeudaLineNum || ''
    }_${index}`;
  }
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
  hideCheckboxAndPencil = this._likut.hideCheckboxAndPencil;
  hideCheckbox = this._likut.hideCheckbox;
  readonly hidePriceAndDiscountForMekabel = this._likut.hidePriceAndDiscountForMekabel;
  readonly disablePopupInputsAndButtons = this._likut.disablePopupInputsAndButtons;

  readonly isMelaket = this._likut.isMelaketAgent;
  private readonly shouldIgnoreScanListeningWhilePopupOpen =
    this._likutScan.parameters.shouldIgnoreScanListeningWhilePopupOpen;

  // StoreService Locals
  readonly CustImageDomain: string = this._ss.CustomerInformation?.CustImageDomain;
  LikutType: string = this._ss.CustomerInformation?.LikutType;
  readonly LStatuses = LStatusesDict;

  @ViewChild(CdkVirtualScrollViewport)
  readonly virtualScroll: CdkVirtualScrollViewport;
  @ViewChild('collected') readonly collectedInput: ElementRef<HTMLInputElement>;
  @ViewChild('collectedPacks')
  readonly collectedPacksInput: ElementRef<HTMLInputElement>;
  @ViewChild('price') readonly priceInput: ElementRef<HTMLInputElement>;
  @ViewChild('discount') readonly discountInput: ElementRef<HTMLInputElement>;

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

  readonly totalShownAndHandled$ = combineLatest([
    combineLatest([this.totalShown$, this.totalHandledDisplay$]),
    this.totalPacks$,
  ]).pipe(map(([[shown, handled], packs]) => ({ shown, handled, packs })));

  totalQ;
  async ngOnInit() {
    this.setAction();
    let products: any = localStorage.getItem('AllProducts') || '';
    products = JSON.parse(decompress(products)) as Product2[] | '';

    if (!products || !this.Admin) {
      try {
        if (!this.isTruckDistribution) {
          throw '';
        }

        products = await this._idb.getAllProductsDB();

        if (!products?.length) {
          throw '';
        }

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
    this._truckLoading.refreshAllAdminTypes();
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

    if (this.isLikut) {
      const mode: Parameters<typeof this.populateCheckboxState>[0] = this.isLikutMekabel
        ? 'likutMekabel'
        : 'likutNewRoutes';
      this.populateCheckboxState(mode);

      this.handleFetchSavedScans();
      this.handleFetchOfficialScans();
    }

    this.populateValidQuantitiesState();

    this.handleSettingUpClientNameAndOtherText();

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

    if (this.isTruckDistribution) {
      const task = this._truckDistribution.truckDistributionOpened.task;
      const allOpenedTasks = Object.values(task.teudot);

      const comments = allOpenedTasks.filter((task) => task.Comment).map((task) => task.Comment);

      if (comments.length) {
        this._alert.customAlertConfirmWithoutCancel(comments);
      }
    }

    console.log(products);

    this.handleUsingRefresh();

    this.setupFormInteractivity();

    merge(this.productDisplay$, this.likutProductDisplayNewRoutes$, this.likutMekabelDisplay$)
      .pipe(
        map((value) => value.length),
        takeUntil(this.destroy$)
      )
      .subscribe((val) => this.totalShown$.next(val));

    this.totalShown$.next(
      this.productDisplay$.value.length ||
        this.likutProductDisplayNewRoutes$.value.length ||
        this.likutMekabelDisplay$.value.length
    );

    // TODO see if needs adjusted. maybe can add more than 1 product per task
    if (this.canAddNewItemsAsMelaket) {
      this.productsAlreadyAddedSet = new Set(
        this._likut.likutOpenedNewRoutesState.sub.map((sub) => sub.ProductId)
      );
    }

    this.handleLikutScannerFunctionality();

    this.totalShownAndHandled$
      .pipe(
        map(
          (val) =>
            val.packs &&
            val.packs.ordered > 0 &&
            val.packs.ordered === val.packs.handled &&
            !this._ss.CustomerInformation.Likut_DisableFinishPopup
        ),
        distinctUntilChanged(),
        filter(Boolean),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.isCompletionPopupShown$.next(true);
        this._audio.playAudio('scan-not-found');
      });

    this.handleAction();
    console.log(this.isTruckDistribution);
  }

  handleAction() {
    this.setAction();

    console.log(this.action);

    switch (this.action) {
      case LIKUT_ACTIONS.StartChecking:
        this.hideCheckboxAndPencil = false;
        this.hideCheckbox = false;
        break;

      default:
        break;
    }
  }

  private setAction() {
    const rawAction = this.route.snapshot.queryParamMap.get(ACTION);

    if (rawAction && LIKUT_ACTIONS_SET.has(rawAction)) {
      this.action = rawAction as LIKUT_ACTIONS;
    }
  }
  handleFetchSavedScans() {
    if (this.isLikutMekabel) return;

    const task = this._likut.likutOpenedNewRoutesState.task;
    Object.values(task.teudot).forEach((teuda) => {
      this._likutSave.fetchSavedScans(teuda.TeudaNum);
    });
  }

  handleFetchOfficialScans() {
    if (this.action !== LIKUT_ACTIONS.StartChecking) return;
    const teudaNums = new Set<string>();
    if (this.isLikutMekabel) {
      if (this._likut.likutMekabelOpenedState?.main?.rows) {
        this._likut.likutMekabelOpenedState.main.rows.forEach((row) => {
          if (row.TeudaNum) teudaNums.add(row.TeudaNum);
        });
      }
    } else {
      if (this._likut.likutOpenedNewRoutesState?.task?.teudot) {
        Object.values(this._likut.likutOpenedNewRoutesState.task.teudot).forEach((teuda) => {
          if (teuda.TeudaNum) teudaNums.add(teuda.TeudaNum);
        });
      }
    }

    teudaNums.forEach((teudaNum) => {
      this.likutTaskService
        .fetchScans(`'${teudaNum}'`)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            const scansList: any[] = Array.isArray(res) ? res : res?.data || res?.recordset || [];
            if (scansList.length <= 0) return;

            if (this._likut.likutOpenedNewRoutesState?.sub) {
              this._likut.likutOpenedNewRoutesState.sub.forEach((subProduct) => {
                const hasScansForLine = scansList.some(
                  (scan) =>
                    String(scan.RowId) === String(subProduct.TeudaLineNum) &&
                    scan.DocId === subProduct.TeudaNum
                );
                if (hasScansForLine) {
                  subProduct.LikutQty = 0;
                  subProduct.LikutPackQty = 0;
                }
              });
            }

            const currentProducts = this.likutProductDisplayNewRoutes$.value;
            const updatedProducts = currentProducts.map((prod) => {
              const hasScansForLine = scansList.some(
                (scan) =>
                  String(scan.RowId) === String(prod.likut.TeudaLineNum) &&
                  scan.DocId === prod.likut.TeudaNum
              );
              if (hasScansForLine) {
                return {
                  ...prod,
                  likut: {
                    ...prod.likut,
                    LikutQty: 0,
                    LikutPackQty: 0,
                  },
                };
              }
              return prod;
            });
            this.likutProductDisplayNewRoutes$.next(updatedProducts);

            // Map of list to aggregate the scans by RowId
            const scansByRow = new Map<string, any[]>();
            scansList.forEach((scan) => {
              const rowId = String(scan.RowId);
              if (!scansByRow.has(rowId)) {
                scansByRow.set(rowId, []);
              }
              scansByRow.get(rowId).push(scan);
            });

            // Convert and push into the scan service
            const processedScans: LikutBarcodeScanItem[] = [];
            scansByRow.forEach((scans, rowId) => {
              scans.forEach((scan) => {
                processedScans.push(this.likutTaskService.mapToScanItem(scan));
              });
            });

            const currentScans = this._likutScan.likutBarcodeScans$.value;
            const filteredNewScans = processedScans.filter(
              (newScan) =>
                !currentScans.some(
                  (curr) =>
                    curr.productId === newScan.productId &&
                    curr.scanNum === newScan.scanNum &&
                    curr.teudanum === newScan.teudanum &&
                    curr.rowId === newScan.rowId
                )
            );
            if (filteredNewScans.length > 0) {
              this._likutScan.likutBarcodeScans$.next([...currentScans, ...filteredNewScans]);
            }
          },
          error: (err) => {
            console.error('Failed to fetch scans for teudaNum:', teudaNum, err);
          },
        });
    });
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
  }

  handleCompletionPopupClose(isCompleted: boolean) {
    this.isCompletionPopupShown$.next(false);
    if (isCompleted) {
      this.moveToFinishTask();
    }
  }

  async handleScaleClick(line: any) {
    if (this._likut.canSeeWUSB) {
      const connected = await this.ensureUsbScaleConnected();
      if (connected) {
        this.addWeightScan(line, this._scaleService.weight$.value);
      }
      return;
    }

    this._scaleService.getWeight().subscribe({
      next: (res: { weight: number }) => {
        this.addWeightScan(line, res.weight);
      },
      error: () => {
        this._alert.customAlertConfirmWithoutCancel(
          'לא התקבלה שקילה עקב תקלת תקשורת למכונת השקילה'
        );
        this._audio.playAudio('scan-not-found');
      },
    });
  }

  private async ensureUsbScaleConnected(): Promise<boolean> {
    if (this._scaleService.isConnected$.value) {
      return true;
    }
    const confirmed = await this._alert.customConfirmAlert(
      'המשקל אינו מחובר. האם ברצונך לחבר אותו כעת?'
    );
    if (!confirmed) {
      return false;
    }
    try {
      await this._scaleService.connectWebUsb();
      this._bottomPopup.show('משקל חובר בהצלחה', { options: { duration: 2000 } });
      return true;
    } catch (err: any) {
      this._audio.playAudio('scan-not-found');
      this._alert.customAlertConfirmWithoutCancel('שגיאה בחיבור למשקל: ' + (err?.message || err));
      return false;
    }
  }

  private addWeightScan(line: any, weight: number) {
    try {
      this._likutScan.addCustomBarcodeScan({
        task: line.likut,
        quantity: weight,
        source: scanHistoryOriginSource.popupScreen_Manual,
        barcode: '',
      });
      this._bottomPopup.show('השקילה נקלטה בהצלחה', { options: { duration: 2000 } });
      this._audio.playAudio('scan-found');
    } catch (e: any) {
      this._audio.playAudio('scan-not-found');
      this._alert.customAlertConfirmWithoutCancel(e?.message || 'לא התקבלה שקילה עקב תקלה פנימית');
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
  }

  handleSettingUpClientNameAndOtherText() {
    switch (location.pathname.split('/')[1] as SubAppModes) {
      case 'likut':
        if (this.isLikutMekabel) {
          this.clientName = this._likut.likutMekabelOpenedState.main.clientName;
          if (this.isLikutMekabelReturnTeudaType) {
            this.teudaName = this._text.store.teudaNameMekabelReturn;
          }
          break;
        }
        this.clientName = this._likut.likutOpenedNewRoutesState.task.clientName;
        break;
      case 'truck-loading':
        this.clientName = this._truckLoading.truckLoadOpened.task.clientName;
        if (this._truckLoading.truckLoadOpened.task.groupB) {
          this.teudaName = this._text.store.teudaNameGroupB;
        }
        break;
      case 'truck-distribution':
        this.clientName = this._truckDistribution.truckDistributionOpened.task.clientName;
        if (this._truckDistribution.truckDistributionOpened.task.groupB) {
          this.teudaName = this._text.store.teudaNameGroupB;
        }
        break;

      default:
        break;
    }
  }

  resolveQuantityTypesParametersFromCustomerInformation() {
    if (this.isLikut) {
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
    if (this.isTruckDistribution || this.isTruckLoading) {
      this.worksInBothSinglesAndPackQuantity =
        this._ss.CustomerInformation?.LoadingAndDistribution_Quantities === '0';
      this.worksInSinglesQuantity =
        this._ss.CustomerInformation?.LoadingAndDistribution_Quantities === '1';
      this.worksInPackQuantity =
        this._ss.CustomerInformation?.LoadingAndDistribution_Quantities === '2';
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
    if (this.isLikut) {
      if (this._likut.isMekabel) {
        this.refreshLikutMekabelSubjects('allProductsDisplay');
        return;
      }
      this.refreshLikutNewRouteSubjects('allProductsDisplay');

      return;
    }

    if (this.isTruckLoading) {
      this.refreshSubjects('allProductsDisplay', 'truck-loading');

      return;
    }
    this.refreshSubjects('allProductsDisplay', 'truck-distribution');
  }

  refreshLikutMekabelSubjects(type: 'allProductsDisplay') {
    const productSearchValue: string = this.productSearch.value.toLowerCase();
    const len = productSearchValue.length;

    let allProducts: LikutMekabelDisplay[] = this._likut.likutMekabelOpenedState.main.rows.map(
      (likut) => ({
        likut,
        taskIdentifier: this._likut.getLineIdentifier(likut),
      })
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

    let allProducts: LikutProductDisplayNewRoute[] = this._likut.likutOpenedNewRoutesState.sub
      .filter((likut) => likut.LStatus !== LStatusesDict.invisible)
      .map((likut) => {
        const prod =
          this.allProducts[likut.ProductId] ||
          this.allProducts[String(+likut.ProductId)] ||
          this.allProducts[String(likut.ProductId || '').trim()];
        return {
          product: prod,
          likut,
        };
      });

    if (this.showEitur === null) {
      this.showEitur = allProducts.some((product) => product.likut.Eitur);
    }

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

  refreshSubjects(type: 'allProductsDisplay', mode: SubAppModes) {
    const productSearchValue: string = this.productSearch.value.toLowerCase();
    const len = productSearchValue.length;

    let allProducts: ProductDisplay[] = this.productDisplay$.value;

    if (!allProducts.length) {
      if (mode === 'truck-loading') {
        //@ts-ignore
        allProducts = this._truckLoading.truckLoadOpened.sub.map((task) => {
          task.collected = false;
          return { product: this.allProducts[task.ProductID], truckTask: task };
        });
      }
      if (mode === 'truck-distribution') {
        // allProducts = this._truckDistribution.truckDistributionOpened.sub.map(task => ({ product: this.allProducts[task.ProductID], truckTask: { ...task, collected: false } }));

        //@ts-ignore
        allProducts = this._truckDistribution.truckDistributionOpened.sub.map((task) => {
          task.collected = false;
          return {
            product: this.allProducts[task.ProductID],
            truckTask: task,
          };
        });
      }
    }

    if (len) {
      const splitValue = productSearchValue.split(' ');

      allProducts = allProducts.map((display) => {
        // if (!display.product) return display;

        let counter = 0;

        const { Barcode } = display.truckTask || {};

        const barcodeWithoutSpaces = (Barcode || '').replace(/\s/g, '').toLowerCase(),
          allStrings = typeof barcodeWithoutSpaces === 'string';

        // V8 optimizes this if statement, maybe
        if (allStrings) {
          for (let j = 0; j < splitValue.length; j++) {
            if (barcodeWithoutSpaces && barcodeWithoutSpaces.indexOf(splitValue[j]) > -1) {
              counter++;
            }
          }

          if (counter >= splitValue.length) {
            console.log(display);
            display.matchesSearch = true;
            return display;
          }
        }
        display.matchesSearch = false;
        return display;
      });
    } else {
      for (const product of allProducts) {
        product.matchesSearch = false;
      }
    }

    if (type === 'allProductsDisplay') {
      if (this.isTruckLoading || this.isTruckDistribution) {
        const notOpened = allProducts.filter((prod) => !prod.truckTask.opened);
        const opened = allProducts.filter((prod) => prod.truckTask.opened);
        this.productDisplay$.next([...notOpened, ...opened]);

        const isAnyMatch = allProducts.filter((task) => task.matchesSearch);
        if (isAnyMatch.length) {
          this.virtualScroll.scrollToIndex(
            allProducts.findIndex(
              (display) =>
                this.isProductWithTruckLoading(isAnyMatch[0]) &&
                display.truckTask.Barcode === isAnyMatch[0].truckTask.Barcode
            )
          );
        }

        return;
      }
    }
  }

  handlePopupOpen(
    task: ProductDisplayLikutOrTruck | LikutMekabelDisplay,
    target: 'pencil' | 'image'
  ) {
    // console.log(task);
    console.log('pencil');

    if (this.isProductWithLikutMekabel(task)) {
      this.handleLikutMekabelPopupOpen(task);
      return;
    }
    if (
      (!this._likut.isMelaketAgent &&
        !this._likut.isCheckerAgentAndCanEdit &&
        !this.isTruckDistribution) ||
      !task.product ||
      this._truckLoading.isNahagAndCantChangeQuantities
    ) {
      return;
    }

    this.currentlyEdittedTask = task;
    console.log(1);

    if (this.isProductWithLikut(task)) {
      console.log(2);

      task.opened = true;
      this.currentlyEdittedLikutTask$.next(task);
      this._likutScan.refreshFilter(task.likut);
      this.currentlyEdittedTaskPreviousCollectedValue = +task.likut.LikutQty;
      this.currentlyEdittedTaskPreviousCollectedPacksValue = +task.likut.LikutPackQty;

      if (target === 'pencil') {
        this.openDialog(task.likut, false);
      }
    }
    if (this.isProductWithTruckLoading(task) && this.isTruckLoading) {
      console.log(3);

      task.truckTask.opened = true;
    }
    console.log(4);

    this.form.controls.collected.reset();
    this.form.controls.collectedPacks.reset();
    this.form.controls.price.reset();
    console.log(5);

    this.showHideProductDetailPopup(true);
  }

  handleLikutMekabelPopupOpen(task: LikutMekabelDisplay) {
    task.opened = true;
    this.currentlyEdittedTaskLikutMekabel = task;
    this.currentlyEdittedLikutMekabelTask$.next(task);

    this._likutScan.refreshFilter(task.likut);

    this.form.controls.collected.reset();
    this.form.controls.collectedPacks.reset();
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
    // if (!('likut' in this.currentlyEdittedTask)) return;
    if (!this.worksInBothSinglesAndPackQuantity && !this.isNewTask) {
      quantity = this.worksInSinglesQuantity ? 'single' : 'pack';
    }
    this.handleQuantityIncrementOrDecrement(action, quantity);

    this.getOrSetDisplayTask('set', this.productDisplay$.value);

    const { collected, collectedPacks, docID, itemID, packs, singles } =
      this.getCollectedInCurrentlyEdittedProduct();

    const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

    const mode: Parameters<typeof getLineIdentifier>[0]['mode'] = this.pageMode$.value;

    let identifier = '';
    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      identifier = getLineIdentifier({
        mode: mode as 'likut',
        task: this.currentlyEdittedTask.likut,
      });
      this.likutProductDisplayNewRoutes$.next(this.likutProductDisplayNewRoutes$.value);
    }
    if (this.isProductWithTruckLoading(this.currentlyEdittedTask)) {
      identifier = getLineIdentifier({
        mode: mode as 'truck-loading',
        task: this.currentlyEdittedTask.truckTask,
      });
    }

    if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
      identifier = getLineIdentifier({
        mode: mode as 'truck-distribution',
        task: this.currentlyEdittedTask.truckTask,
      });
    }

    if (this.isLikutMekabel) {
      identifier = getLineIdentifier({
        mode: mode as 'likut-mekabel',
        task: this.currentlyEdittedTaskLikutMekabel.likut,
      });
      this.likutMekabelDisplay$.next(this.likutMekabelDisplay$.value);
    }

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
    const { collected: collectedValue, collectedPacks: collectedPacksValue } = this.form.value;
  }

  getTotalQuantityOfCurrentlyEdittedTask(): number {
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
    const { taskObject, taskCollectedProperty, totalQuantityCollected, totalQuantityOrdered } =
      this.resolveTaskQuantityParameters({ quantity });

    const canIncrement =
      totalQuantityCollected < totalQuantityOrdered || this.canGoAboveOriginalQuantity;

    const controlName = quantity === 'single' ? 'collected' : 'collectedPacks';

    if (action === 'increment') {
      if (canIncrement) {
        if (quantity === 'single') {
          this.currentlyEdittedTaskPreviousCollectedValue = taskObject[taskCollectedProperty];
        }
        if (quantity === 'pack') {
          this.currentlyEdittedTaskPreviousCollectedPacksValue = taskObject[taskCollectedProperty];
        }
        taskObject[taskCollectedProperty]++;
      }
      this.form.controls[controlName].setValue(taskObject[taskCollectedProperty]);
    }

    if (action === 'decrement') {
      taskObject[taskCollectedProperty] = Math.max(totalQuantityCollected - 1, 0);
      this.form.controls[controlName].setValue(taskObject[taskCollectedProperty]);
    }

    if (!this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
      return;
    }

    const { ProductID, DocNum } = this.currentlyEdittedTask.truckTask;
    const sub = this._truckDistribution.truckDistributionOpened.sub.find(
      (sub) => sub.ProductID === ProductID && sub.DocNum === DocNum
    );

    sub[taskCollectedProperty] = taskObject[taskCollectedProperty];
  }

  resolveTaskQuantityParameters(options: { quantity: 'single' | 'pack' }) {
    let totalQuantityOrdered = 0,
      totalQuantityCollected = 0,
      taskObject = {},
      taskQuantityProperty = '',
      taskCollectedProperty = '';

    const { quantity } = options;

    if (this.isProductWithLikut(this.currentlyEdittedTask)) {
      taskObject = this.currentlyEdittedTask.likut;

      taskQuantityProperty = quantity === 'single' ? 'TeudaQuantity' : 'TeudaPackQuantity';
      taskCollectedProperty = quantity === 'single' ? 'LikutQty' : 'LikutPackQty';
    }
    if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
      taskObject = this.currentlyEdittedTask.truckTask;
      taskQuantityProperty = quantity === 'single' ? 'Quantity' : 'PackQTY';
      taskCollectedProperty = quantity === 'single' ? 'PODQuantity' : 'PODPackQTY';
    }

    if (this.isLikutMekabel) {
      taskObject = this.currentlyEdittedTaskLikutMekabel.likut;
      taskQuantityProperty = quantity === 'single' ? 'TeudaQty' : 'TeudaPackQty';
      taskCollectedProperty = quantity === 'single' ? 'TeudaQtyKabala' : 'TeudaPackQtyKabala';
    }

    totalQuantityOrdered = taskObject[taskQuantityProperty];
    totalQuantityCollected = taskObject[taskCollectedProperty];

    return {
      totalQuantityOrdered,
      totalQuantityCollected,
      taskObject,
      taskQuantityProperty,
      taskCollectedProperty,
    };
  }

  handleIfBackspaceOnEmptyInput(e: Event) {
    if (!(e instanceof KeyboardEvent) || ['.', 'Backspace'].includes(e.key)) return;

    const inputs = [
      { input: this.collectedInput, control: 'collected' },
      { input: this.collectedPacksInput, control: 'collectedPacks' },
      { input: this.priceInput, control: 'price' },
      { input: this.discountInput, control: 'discount' },
    ];

    inputs.forEach(({ input, control }) => {
      if (!input?.nativeElement) return;
      if (e.target === input.nativeElement && this.form.controls[control].value === null) {
        this.form.controls[control].setValue(0);
      }
    });
  }

  async handleCheckboxPress(line: ProductDisplay | LikutProductDisplayNewRoute) {
    if (this.isProductWithTruckLoading(line) && 'truckTask' in line) {
      if (this._truckLoading.cantCheckLoadingTask) return;
      // line.truckTask.opened = true;
      const identifier = getLineIdentifier({
        mode: 'truck-loading',
        task: line.truckTask,
      });
      this.checkboxState[identifier] = !this.checkboxState[identifier];
      const notOpened = this.productDisplay$.value.filter((prod) => !prod.truckTask.opened);
      const opened = this.productDisplay$.value.filter((prod) => prod.truckTask.opened);
      this.productDisplay$.next([...notOpened, ...opened]);
      setTimeout(() => {
        this.virtualScroll.scrollToIndex(0, 'smooth');
        window.scrollTo({ top: 0 });
      }, 0);
      return;
    }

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
          // Error sound
          this._audio.playAudio('scan-not-found');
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

    const lineIdentifier = getLineIdentifier({
      mode: 'likut-mekabel',
      task: line.likut,
    });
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
        // Error sound
        this._audio.playAudio('scan-not-found');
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

    const queryParams: Params = {};
    if (this.isNewTask) {
      queryParams['new'] = true;
    }
    if (this.action && this.action !== LIKUT_ACTIONS.None) {
      queryParams['action'] = this.action;
    }

    if (!this._likut.isCheckerAgent && !this.isTruckLoading) {
      // check at least 1 quantity
      let totalQuantities = 0;

      if (this.isLikut) {
        totalQuantities = this._likutScan.getTotalCollectedQuantityForRows(
          this.likutProductDisplayNewRoutes$.value.map((row) => row.likut)
        );
      }

      if (this.mustHaveTokefInAllScans) {
        const allScans = this._likutScan.likutBarcodeScans$.value;
        const scanThatLacksTokefValue = allScans.find((s) => !s.tokef);
        if (scanThatLacksTokefValue) {
          this._audio.playAudio('scan-not-found');
          alert('לא ניתן להתקדם בלי להוסיף תוקף לכל הסריקות');
          return;
        }
      }

      if (this.isLikutMekabel) {
        totalQuantities = this._likutScan.getTotalCollectedQuantityForRows(
          this.likutMekabelDisplay$.value.map((row) => row.likut)
        );

        if (!this.likutMekabelDisplay$.value.length) {
          this._audio.playAudio('scan-not-found');
          alert('לא ניתן לסיים משימה ללא מוצרים');
          return;
        }

        if (
          !this.validateMekabelItemsQuantity() ||
          !validateMekableEitur({
            conditionStr: this._ss.CustomerInformation.LikutScanner_MustFillEitur,
            isLikutMekabel: this.isLikutMekabel,
            likutMekabelDisplayValue: this.likutMekabelDisplay$.value,
            likutScanService: this._likutScan,
            onMissingEitur: (productNames) => {
              this._audio.playAudio('scan-not-found');
              this._alert.customAlert(`שים לב, חסר איתור לפריטים הבאים: ${productNames}`);
            },
          })
        )
          return;

        // if product has quantities, it must have a warehouse selected, otherwise it must not have a warehouse selected
        const rowsWithWarehouseSelected = new Set(this._likut.getRowsWithWarehouseSelected());

        this.likutMekabelDisplayWithScans$
          .pipe(
            map((rows) =>
              rows.find((row) => {
                const hasWarehouse = rowsWithWarehouseSelected.has(row.taskIdentifier);
                return row.anyQuantities ? !hasWarehouse : hasWarehouse;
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
              this._router.navigate(['likut', 'finish', 'mekabel'], {
                queryParams,
              });
            },
            error: () => {
              this._audio.playAudio('scan-not-found');
              alert('יש לבחור מחסן לכל המוצרים עם כמויות');
            },
          });
        return;
      }

      if (!totalQuantities && !this.isTruckDistribution) {
        this._audio.playAudio('scan-not-found');
        this._alert.customAlert('לא ניתן לסיים משימה ללא כמויות');
        return;
      }

      this._router.navigate([subPath, 'finish'], { queryParams });
      return;
    }

    let uncheckedItem = Object.entries(this.checkboxState).find(([_, state]) => !state);

    let array: (LikutSubSQL | TruckLoadingSubSQL)[];

    if (this.isLikut) {
      array = this._likut.likutOpenedNewRoutesState.sub.filter(
        (sub) => this.allProducts[sub.ProductId]
      );
      uncheckedItem = Object.entries(this.checkboxState).find(
        ([productid, state]) => !state && this.allProducts[productid.split(' - ')[0]]
      );
    }

    if (this.isTruckLoading) {
      array = this._truckLoading.truckLoadOpened.sub;
    }

    if (
      uncheckedItem ||
      !Object.entries(this.checkboxState).length ||
      Object.entries(this.checkboxState).length !== array.length
    ) {
      if (this.isLikut && !this.isLocal) {
        this._audio.playAudio('scan-not-found');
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

      if (this.isTruckLoading) {
        const passwordInput = prompt(this._text.store.passwordPrompt);
        let neededPassword = '';

        try {
          const { Address, City, ClientID } = Object.values(
            this._truckLoading.truckLoadOpened.task.teudot
          )[0];

          neededPassword = await this._util.getPasswordPIN({
            AgentID: Address + City,
            CompanyNumber: ClientID,
          });
        } catch (error) {
          neededPassword = '';
        }

        if (passwordInput !== neededPassword) {
          alert(this._text.store.wrongPassword);
          return;
        }
      }
    }

    this._router.navigate([subPath, 'finish'], { queryParams });
  }

  private validateMekabelItemsQuantity(): boolean {
    if (!this.isNewTask) return true;

    const rowsWithoutQty = this.likutMekabelDisplay$.value.filter((row) => {
      const totalCollectedSingles =
        this._likut.getTotalQuantityForTaskLine_Collected_BothModes(row.likut, 'quantity') +
        this._likutScan.getTotalQuantityScannedForLine(row.likut, 'quantity');

      return totalCollectedSingles <= 0;
    });

    if (rowsWithoutQty.length) {
      const productNames = rowsWithoutQty
        .map((row) => row.likut.ProductName || row.likut.ProductId)
        .join(', ');
      this._audio.playAudio('scan-not-found');
      this._alert.customAlert(`שים לב, חסרה כמות לפריטים הבאים: ${productNames}`);
      return false;
    }

    return true;
  }

  SearchClear() {
    this.productSearch.reset();
  }

  handleBarcodePopupOpen() {
    this.isBarcodePopupOpen$.next(true);

    setTimeout(() => {
      try {
        if (this.videoElement && this.videoElement.nativeElement) {
          this.video = this.videoElement.nativeElement;
        } else {
          alert('no video element');
          throw new Error();
        }
        if (!window.BarcodeDetector) {
          this._audio.playAudio('scan-not-found');
          alert(this._text.store.barcodeError.unsupported);
          throw new Error();
        }

        if (!navigator.mediaDevices || !('getUserMedia' in navigator.mediaDevices)) {
          alert('אין גישה למצלמה');
          throw new Error();
        }
      } catch (error) {
        this.handleBarcodePopupClose();
        return;
      }

      const constraints: MediaStreamConstraints = {
        video: { facingMode: { exact: 'environment' } },
        audio: false,
      };

      navigator.mediaDevices
        .getUserMedia(constraints)
        .then(async (stream) => {
          this.video.srcObject = stream;
          this.video.play();

          this.mediaStream = stream;

          const formats: SupportedFormats[] = ['code_39', 'codabar', 'ean_13', 'code_128'];

          const barcodeFormatsDetect = new window.BarcodeDetector({ formats });

          if (!barcodeFormatsDetect) {
            alert(this._text.store.barcodeError.unsupported);
            return;
          }

          const barcodeDetector = new window.BarcodeDetector({ formats });

          const detectCode = async () => {
            if (!('detect' in barcodeDetector) || !this.video || this.video.paused) {
              return;
            }

            if (this.detectedCode?.length) {
              return;
            }

            try {
              const codes = await barcodeDetector.detect(this.video);
              if (!codes?.length) return;

              for (const barcode of codes) {
                this.productSearch.reset();
                this.addProductFormControl.reset();
                if (this.isAddNewProductForMekabelPopupOpen$.value && !this.detectedCode?.length) {
                  const prod = this.allProductsForAddNewProductPopup.find(
                    (prod) => prod.ItemBarcode === barcode.rawValue
                  );
                  if (prod) {
                    this.addProductFormControl.reset();
                    this.detectedCode = barcode.rawValue;

                    if (this.isNewTask) {
                      const display = this.handleAddNewProductToTaskForMekabel(prod);
                      this.handleAddSelectedProductForMekabel(display);
                    } else {
                      const display = this.handleAddNewProductToTaskForMelaket(prod);
                      this.handleAddSelectedProductForMelaket(display);
                    }

                    this.refreshBarcodeDefinitions();
                    this.handleBarcodePopupClose();

                    return;
                  }
                  this.openSnackbarForNoBarcode(barcode.rawValue);
                  return;
                }
                if (!this.detectedCode?.length) {
                  this.handleScrollToProductIfExist(barcode.rawValue);
                }
                this.detectedCode = barcode.rawValue;
              }
            } catch (error) {
              console.error(error);
            }

            this.handleBarcodePopupClose();
          };

          this.intervalID = setInterval(detectCode, 200);
        })
        .catch(() => {
          this.supportsVideo = false;
          this._audio.playAudio('scan-not-found');
          alert(this._text.store.barcodeError.needsCameraAccess);
          this.handleBarcodePopupClose();
        });
    }, 0);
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
      this._audio.playAudio('scan-not-found');
      alert(this._text.store.couldntPatch);
    }
  }

  async handleMelaketGoBack(destination: 'back' | 'home' = 'back') {
    try {
      try {
        await this.handleChangeOpenedBy();
      } catch (error) {
        if (!this.isTruckDistribution) throw error;
      }
      if (this.isTruckLoading) {
        this._truckLoading.resetTruckLoadingState();
      }

      if (this.isTruckDistribution) {
        this._truckDistribution.resetTruckDistributionState();
      }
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

  handleDeveloperCheckAll() {
    if (this._likut.isCheckerAgent) {
      this.checkboxState = this._likut.likutOpenedNewRoutesState.sub.reduce((p, c) => {
        const identifier = getLineIdentifier({ mode: 'likut', task: c });
        p[identifier] = true;

        return p;
      }, {});
      return;
    }
    for (const product in this.checkboxState) {
      this.checkboxState[product] = true;
    }
  }

  async handleChangeOpenedBy(): Promise<void> {
    if (this.isLikutMekabel) return;
    if (this.isLikut) {
      return await new Promise((resolve, reject) => {
        let teudaNums: string[] = [];
        if (this._ss.CustomerInformation.LikutGroupOnlyByID === '2') {
          teudaNums = [
            ...new Set(
              Object.values(this._likut.likutOpenedNewRoutesState.task.teudot).map((t: any) => t.ID)
            ),
          ];
        } else {
          teudaNums = [
            ...new Set(this._likut.likutOpenedNewRoutesState.sub.map((likut) => likut.TeudaNum)),
          ];
        }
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
    if (this.isTruckDistribution) {
      return await new Promise((resolve, reject) => {
        const DocNum = [
          ...new Set(this._truckDistribution.truckDistributionOpened.sub.map((sub) => sub.DocNum)),
        ];
        this._truckDistribution
          .markTaskAsOpenedByAgent({ DocNum, OpenedBy: null })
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
    return await new Promise((resolve, reject) => {
      const DocNum = [...new Set(this._truckLoading.truckLoadOpened.sub.map((sub) => sub.DocNum))];
      this._truckLoading
        .markTaskAsOpenedByAgent({ DocNum, OpenedBy: null })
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

  setupFormInteractivity() {
    this.form.controls.collected.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (value) => {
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
              this._audio.playAudio('scan-not-found');
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this.form.controls.collected.reset(previousValue, {
                  emitEvent: false,
                });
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

        if (this.isProductWithTruckLoading(this.currentlyEdittedTask)) {
          const modeTyped = 'truck-loading';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.truckTask,
          });
        }

        if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
          const modeTyped = 'truck-distribution';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.truckTask,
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

        if (this.isTruckDistribution) {
          this.getOrSetDisplayTask('set', this.productDisplay$.value);
        }
      },
    });
    this.form.controls.collectedPacks.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: async (value) => {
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
              this._audio.playAudio('scan-not-found');
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this.form.controls.collectedPacks.reset(previousValue, {
                  emitEvent: false,
                });
              }
            }
          }
        }

        this.syncTaskQuantityWithForm({ quantity: 'pack' });

        const { itemID, collected, collectedPacks, docID } =
          this.getCollectedInCurrentlyEdittedProduct();
        const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

        let lineIdentifier = '';

        if (this.isProductWithLikut(this.currentlyEdittedTask)) {
          const modeTyped = 'likut';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.likut,
          });
        }

        if (this.isProductWithTruckLoading(this.currentlyEdittedTask)) {
          const modeTyped = 'truck-loading';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.truckTask,
          });
        }

        if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
          const modeTyped = 'truck-distribution';
          lineIdentifier = getLineIdentifier({
            mode: modeTyped,
            task: this.currentlyEdittedTask.truckTask,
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

        if (this.isTruckDistribution) {
          this.getOrSetDisplayTask('set', this.productDisplay$.value);
        }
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

    this.form.controls.eitur.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
      next: (value) => {
        if (value === null) return;

        if (value.includes('*')) {
          this.form.controls.eitur.reset(value.replace('*', ''));
          return;
        }

        if (value.length > 100) {
          this.form.controls.eitur.reset(value.slice(0, 100));
        }

        if (this.isProductWithLikutMekabel(this.currentlyEdittedTaskLikutMekabel)) {
          this.currentlyEdittedTaskLikutMekabel.likut.Eitur = this.form.controls.eitur.value || '';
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

    this.productSearch.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.handleUsingRefresh();
    });

    if (this.isTruckDistribution) {
      this.productDisplay$.pipe(takeUntil(this.destroy$)).subscribe((val) => {
        this.getOrSetDisplayTask('set', val);
      });
    }

    if (this.isNewTask || this.canAddNewItemsAsMelaket) {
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
  }

  async syncTaskQuantityWithForm(options: { quantity: 'single' | 'pack' }) {
    if (options.quantity === 'single') {
      if (this.isProductWithLikut(this.currentlyEdittedTask)) {
        this.currentlyEdittedTask.likut.LikutQty = this.currentlyEdittedTaskPreviousCollectedValue =
          +this.form.controls.collected.value;
        this._change.detectChanges();
        return;
      }
      if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
        this.currentlyEdittedTask.truckTask.PODQuantity = +this.form.controls.collected.value;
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
      if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
        this.currentlyEdittedTask.truckTask.PODPackQTY = +this.form.controls.collectedPacks.value;
      }

      if (this.isLikutMekabel) {
        this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQtyKabala =
          +this.form.controls.collectedPacks.value;
      }
    }
  }

  handleScrollToProductIfExist(productBarcode: string) {
    let productIndex = this.productDisplay$.value.findIndex(
      (task) => task.truckTask.Barcode === productBarcode
    );

    if (this.isLikut) {
      productIndex = this.likutProductDisplayNewRoutes$.value.findIndex(
        (product) => product.product?.ItemBarcode === productBarcode
      );
    }

    if (this.isLikutMekabel) {
      productIndex = this.likutMekabelDisplay$.value.findIndex(
        (product) => product.likut.Barcode === productBarcode
      );
    }

    if (productIndex > -1) {
      this.virtualScroll.scrollToIndex(productIndex, 'smooth');

      if (
        (this.isTruckLoading || this.isTruckDistribution) &&
        this._truckLoading.checkAfterScanner
      ) {
        const line = this.productDisplay$.value[productIndex];
        if (this.isProductWithTruckLoading(line)) {
          const identifier = getLineIdentifier({
            mode: 'truck-loading',
            task: line.truckTask,
          });
          this.checkboxState[identifier] = true;
        }
        return;
      }

      if (this.isLikut && this._ss.CustomerInformation.LikutSearch === '1') {
        if (this.isLikutMekabel) {
          const prod = this.likutMekabelDisplay$.value[productIndex];
          if (!prod) return;
          const likut = this._likut.likutMekabelOpenedState.main.rows.find(
            (line) => line.ProductId === prod.likut.ProductId
          );
          if (likut) {
            likut.TeudaQtyKabala = likut.TeudaQty;
            likut.TeudaPackQtyKabala = likut.TeudaPackQty;
            const identifier = getLineIdentifier({
              mode: 'likut-mekabel',
              task: likut,
            });
            this.checkboxState[identifier] = true;
          }
          return;
        }
        const prod = this.likutProductDisplayNewRoutes$.value[productIndex];

        if (!prod) return;

        const likut = this._likut.likutOpenedNewRoutesState.sub.find(
          (line) => line.ProductId === prod.product.ProductId
        );

        if (likut) {
          likut.LikutQty = likut.TeudaQuantity;
          likut.LikutPackQty = likut.TeudaPackQuantity;
          const identifier = getLineIdentifier({ mode: 'likut', task: likut });
          this.checkboxState[identifier] = true;
        }
      }
      return;
    }

    this.openSnackbarForNoBarcode(productBarcode);
  }

  openSnackbarForNoBarcode(barcode: string) {
    this._audio.playAudio('scan-not-found');
    this._bottomPopup.show(
      `${this._text.store.barcodeNotFound[0]} ${barcode} ${this._text.store.barcodeNotFound[1]}`,
      { action: '' }
    );
  }

  openSnackbarForDuplicatePackageID() {
    this._audio.playAudio('scan-not-found');
    this._bottomPopup.show(`לא ניתן להוסיף אריזה זאת שוב`);
  }

  openSnackbarForAlreadyCheckedAndCannotBeScanned() {
    this._audio.playAudio('scan-not-found');
    this._bottomPopup.show(`לא ניתן לסרוק פריט זה כעת`);
  }

  populateCheckboxState(mode: 'truckLoading' | 'likutNewRoutes' | 'likutMekabel') {
    if (this._likut.isCheckerAgent) return;
  }

  populateValidQuantitiesState() {
    if (this.isTruckLoading) return;

    if (this.isTruckDistribution) {
      this.validQuantitiesState = this._truckDistribution.truckDistributionOpened.sub.reduce(
        (p, c) => {
          let isQuantityCollected = false;
          if (this.worksInBothSinglesAndPackQuantity) {
            isQuantityCollected = c.Quantity === c.PODQuantity && c.PackQTY === c.PODPackQTY;
          }
          if (this.worksInPackQuantity) {
            isQuantityCollected = c.PackQTY === c.PODPackQTY;
          }
          if (this.worksInSinglesQuantity) {
            isQuantityCollected = c.Quantity === c.PODQuantity;
          }

          const identifier = getLineIdentifier({
            mode: 'truck-distribution',
            task: c,
          });

          p[identifier] = isQuantityCollected;

          return p;
        },
        {}
      );

      return;
    }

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
      this.productDisplay$.value.filter((f) => f.matchesSearch);

    if (this.isLikut && !relevantProducts.length) {
      relevantProducts = this.likutProductDisplayNewRoutes$.value.filter((f) => f.matchesSearch);
      // handle likutmekabel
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
      if (this.isProductWithTruckDistribution(prod)) {
        const truck = this._truckDistribution.truckDistributionOpened.sub.find(
          (opened) => opened.Barcode === prod.truckTask.Barcode
        );
        if (truck && this._truckLoading.checkAfterScanner) {
          const identifier = getLineIdentifier({
            mode: 'truck-distribution',
            task: truck,
          });
          this.checkboxState[identifier] = true;
          prod.truckTask.opened = true;
        }
        return;
      }
      if (this.isProductWithTruckLoading(prod)) {
        const truck = this._truckLoading.truckLoadOpened.sub.find(
          (opened) => opened.Barcode === prod.truckTask.Barcode
        );
        if (truck && this._truckLoading.checkAfterScanner) {
          const identifier = getLineIdentifier({
            mode: 'truck-loading',
            task: truck,
          });
          this.checkboxState[identifier] = true;
          prod.truckTask.opened = true;
          this.productSearch.reset();
        }
      }
    }
  }

  getSinglesAndPacksInCurrentlyEdittedProduct(): {
    singles: number;
    packs: number;
  } {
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

    if (
      this.isProductWithTruckDistribution(this.currentlyEdittedTask) ||
      this.isProductWithTruckLoading(this.currentlyEdittedTask)
    ) {
      return {
        singles: this.currentlyEdittedTask.truckTask.Quantity,
        packs: this.currentlyEdittedTask.truckTask.PackQTY,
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

    if (this.isProductWithTruckDistribution(this.currentlyEdittedTask)) {
      itemID = this.currentlyEdittedTask.truckTask.ProductID;
      collected = this.currentlyEdittedTask.truckTask.PODQuantity;
      collectedPacks = this.currentlyEdittedTask.truckTask.PODPackQTY;
      docID = this.currentlyEdittedTask.truckTask.DocNum;
    }

    if (this.isProductWithTruckLoading(this.currentlyEdittedTask)) {
      itemID = this.currentlyEdittedTask.truckTask.ProductID;
      collected = this.currentlyEdittedTask.truckTask.Quantity;
      collectedPacks = this.currentlyEdittedTask.truckTask.PackQTY;
      docID = this.currentlyEdittedTask.truckTask.DocNum;
    }

    if (this.isLikutMekabel) {
      itemID = this.currentlyEdittedTaskLikutMekabel.likut.ProductId;
      collected = this.currentlyEdittedTaskLikutMekabel.likut.TeudaQtyKabala;
      collectedPacks = this.currentlyEdittedTaskLikutMekabel.likut.TeudaPackQtyKabala;
      docID = this.currentlyEdittedTaskLikutMekabel.likut.TeudaNum;
    }

    return { singles, packs, itemID, collected, collectedPacks, docID };
  }

  enforceMaxTextLength(e: Event, mode: 'eitur' | 'remark') {
    if (e instanceof KeyboardEvent && e.target instanceof HTMLTextAreaElement) {
      this.form.controls[mode].reset(e.target.value.slice(0, 100));
    }
  }

  getOrSetDisplayTask(mode: 'get'): void;
  getOrSetDisplayTask(mode: 'set', newValue: ProductDisplay[]): void;
  getOrSetDisplayTask(mode: 'get' | 'set', newValue = this.productDisplay$.value): void {
    if (!this.isTruckDistribution) return;
    let key = '',
      clientid = '',
      address = '',
      status = '';
    if (this._truckDistribution.truckDistributionOpened.task) {
      ({ clientid, address, status } = this._truckDistribution.truckDistributionOpened.task);
      key = `Task-${clientid},${status},${address}`;
    }

    if (mode === 'set') {
      this._truckDistribution.truckDistributionOpened.sub = newValue.map(
        (task) => task.truckTask as TruckDistributionSubOpened
      );
    }
  }

  openAddNewProductForMekabelPopup() {
    this.isAddNewProductForMekabelPopupOpen$.next(true);
  }

  handleRouteSelectNewProductForMekabelOrMelaket(e: MatAutocompleteSelectedEvent) {
    if (this.isNewTask) {
      this.handleSelectNewProductForMekabel(e);
      return;
    }

    this.handleSelectNewProductForMelaket(e);
  }

  handleSelectNewProductForMelaket(e: MatAutocompleteSelectedEvent) {
    const addedItem = this.handleAddNewProductToTaskForMelaket(e.option.value);
    this.handleAddSelectedProductForMelaket(addedItem);
    this.refreshBarcodeDefinitions();
  }

  handleSelectNewProductForMekabel(e: MatAutocompleteSelectedEvent) {
    const addedItem = this.handleAddNewProductToTaskForMekabel(e.option.value);
    this.handleAddSelectedProductForMekabel(addedItem);
    this.refreshBarcodeDefinitions();
  }

  handleAddSelectedProductForMekabel(
    product: LikutMekabelDisplay,
    options: { skipPopup: boolean } = { skipPopup: false }
  ) {
    this.productsAlreadyAddedSet.add(product.likut.ProductId);
    this._likut.addMekabelWarehouseControl(product.likut);
    this.isAddNewProductForMekabelPopupOpen$.next(false);
    this.addProductFormControl.reset();
    if (options.skipPopup) return;
    this.handleLikutMekabelPopupOpen(product);
  }
  handleAddSelectedProductForMelaket(
    product: LikutProductDisplayNewRoute,
    options: { skipPopup: boolean } = { skipPopup: false }
  ) {
    this.productsAlreadyAddedSet.add(product.likut.ProductId);
    this.isAddNewProductForMekabelPopupOpen$.next(false);
    this.addProductFormControl.reset();
    if (options.skipPopup) return;
    this.handlePopupOpen(product, 'pencil');
  }

  handleAddNewProductToTaskForMekabel(product: AllProducts) {
    const likutDisplay = this.handleGenerateLikutMekabelDisplayFromAllProducts(product);
    const { likut } = likutDisplay;

    this._likut.likutMekabelOpenedState.main.rows.push(likut);

    this.likutMekabelDisplay$.next([
      ...this.likutMekabelDisplay$.value,
      { likut, taskIdentifier: this._likut.getLineIdentifier(likut) },
    ]);
    return likutDisplay;
  }

  handleAddNewProductToTaskForMelaket(product: AllProducts) {
    const productDisplay = this._likut.handleGenerateProductDisplayFromAllProducts({
      product,
      manuallyAdded: true,
    });

    this._likut.likutOpenedNewRoutesState.sub.push(productDisplay.likut);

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

  handleGenerateLikutMekabelDisplayFromAllProducts(product: AllProducts): LikutMekabelDisplay {
    const likut = {
      Barcode: product.ItemBarcode,
      DiscountOut: 0,
      Eitur: '',
      ItemRemark: '',
      PriceOut: 0,
      ProductId: product.ProductId,
      TeudaNum: this._likut.likutMekabelOpenedState.main.refrenceNumber,
      TeudaPackQtyKabala: 0,
      TeudaQtyKabala: 0,
      Currency: '',
      Discount: 0,
      Extra1: '',
      Extra2: '',
      Extra3: '',
      Extra4: '',
      Extra5: '',
      ItemPack: product.ItemPack,
      ItemPicName: product.ItemPicName,
      ItemStatus: '0',
      Price: product.Price,
      ProductName: product.Product_Name,
      Rate: 0,
      Stock: product.Stock,
      TeudaLineNum: this._likut.likutMekabelOpenedState.main.rows.length + 1,
      TeudaPackQty: 0,
      TeudaQty: 0,
      TeudaType: this._likut.likutMekabelOpenedState.main.doctype.num,
      Warehouse: this._likut.likutMekabelOpenedState.main.warehouse.id,
    } as LikutKabalaSubSQL;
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
        .map((prod, i) => ({
          ...prod,
          likut: { ...prod.likut, TeudaLineNum: +i + 1 },
        }))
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
        .map((prod, i) => ({
          ...prod,
          likut: { ...prod.likut, TeudaLineNum: +i + 1 },
        }))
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
    if (!this.isLikutScannerActive) return;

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
                  this._audio.playAudio('scan-found');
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
                      this._audio.playAudio('scan-not-found');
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

          const scanItem = this._likutScan.handleScanBarcodeCheckAndAddToHistory({
            barcode: barcodeScan,
            productWithBarcodeDefinitions: definitionsToCheck,
            source: scanHistoryOriginSource.mainScreen_BarcodeStream,
            checkboxStateDictionary: this.checkboxState,
          });
          if (scanItem) {
            this._audio.playAudio('scan-found');
          }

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
              this._audio.playAudio('scan-not-found');
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `נסרקו יותר פריטים מאשר הוזמנו, האם להוסיף פריט זה?`
              );
              if (!confirmation) {
                this._likutScan.handleRemoveFromScanHistory(scanItem.uuid);
                return;
              }
              if (scanItem.qty < this.LIKUT_MIN_WEIGHT || scanItem.qty > this.LIKUT_MAX_WEIGHT) {
                this._audio.playAudio('scan-not-found');
                const response = await this._alert.customConfirmAlertWithoutBackdropClose(
                  `משקל חורג מהתווך האם ברצונך להמשיך?`
                );
                if (!response) {
                  this._likutScan.handleRemoveFromScanHistory(scanItem.uuid);
                }
              }
              this._audio.playAudio('scan-found');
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
        if (this.canAddNewItemsAsMelaket || this.isLikutMekabel) {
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
            this._audio.playAudio('scan-not-found');
            const response = await this._alert.customConfirmAlertWithoutBackdropClose(
              `האם להוסיף פריט ${relevantBarcodeDefinition.productWithBarcode.ProductId} - ${prod.Product_Name} למשימה?`
            );
            console.log(barcodeScan);
            if (!response) {
              return;
            }

            const qty = this._likutScan.barcodeToQuantity({
              barcode: barcodeScan,
              location: relevantBarcodeDefinition.definition.QtyLoc,
              length: relevantBarcodeDefinition.definition.QtyLen,
              dot: relevantBarcodeDefinition.definition.QtyDot,
            });

            if (qty < this.LIKUT_MIN_WEIGHT || qty > this.LIKUT_MAX_WEIGHT) {
              this._audio.playAudio('scan-not-found');
              const confirmation = await this._alert.customConfirmAlertWithoutBackdropClose(
                `משקל חורג מהתווך האם ברצונך להמשיך?`
              );
              if (!confirmation) {
                return;
              }
            }
            this._audio.playAudio('scan-found');

            if (prod) {
              if (this.isLikutMekabel) {
                const display = this.handleAddNewProductToTaskForMekabel(prod);
                this.handleAddSelectedProductForMekabel(display);
              } else {
                const display = this.handleAddNewProductToTaskForMelaket(prod);
                this.handleAddSelectedProductForMelaket(display, {
                  skipPopup: true,
                });
              }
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
    product: ProductDisplay | LikutProductDisplayNewRoute | LikutMekabelDisplay
  ): product is LikutProductDisplayNewRoute {
    if (!product) return false;
    return 'likut' in product && 'TeudaQuantity' in product.likut;
  }
  isProductWithLikutMekabel(
    product: ProductDisplay | LikutProductDisplayNewRoute | LikutMekabelDisplay
  ): product is LikutMekabelDisplay {
    if (!product) return false;
    return 'likut' in product && 'TeudaQtyKabala' in product.likut;
  }
  isProductWithTruckLoading(
    product: ProductDisplay | LikutProductDisplayNewRoute | LikutMekabelDisplay
  ): product is ProductDisplayBase & {
    truckTask: TruckLoadingSubOpened & Opened;
  } {
    if (!product) return false;
    return 'truckTask' in product;
  }
  isProductWithTruckDistribution(
    product: ProductDisplay | LikutProductDisplayNewRoute | LikutMekabelDisplay
  ): product is ProductDisplayBase & {
    truckTask: TruckDistributionSubOpened & Opened;
  } {
    if (!product) return false;
    return 'truckTask' in product && 'PODQuantity' in product.truckTask;
  }

  closeDeleteProductPopup() {
    this.productToBeDeleted$.next(null);
    this.melaketProductToBeDeleted$.next(null);
  }
}
