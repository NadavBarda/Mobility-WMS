import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { NgUpdateService } from 'src/app/services/ng-update.service';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { BaseComponent } from '../base-component/base.component';
import { environment } from 'src/environments/environment';
import { LikutService, LIKUT_ADMIN_TYPES } from 'src/app/services/likut.service';
import { AdminTypes } from 'src/app/Interfaces/users';
import {
  TruckLoadingService,
  TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES,
} from 'src/app/services/truck-loading.service';
import { TextService } from 'src/app/services/text.service';
import { CookieService } from 'ngx-cookie';
import { BehaviorSubject, finalize, Subject, timeout, Observable } from 'rxjs';
import { UtilService } from 'src/app/services/util.service';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { B2bService } from 'src/app/services/b2b.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { LikutNavigation } from 'src/app/Interfaces/likut';
import { TruckDistributionNavigation } from 'src/app/Interfaces/truck-distribution';
import { KNOWN_ADMIN_TYPES, UserService } from 'src/app/services/user.service';
import { IndexedDBService } from 'src/app/services/indexed-db.service';
import { StorageService } from 'src/app/services/storage.service';
import { AppStyleService } from 'src/app/services/app-style.service';
import { AlertService } from 'src/app/services/alert.service';
import { MatDialog } from '@angular/material/dialog';
import { RallyanceReclamationNavigation } from 'src/app/Interfaces/reclamations';
import { RALLYANCE_RECLAMATION_APP_PATH } from 'src/app/services/reclamation.service';
import { CreditCardService } from 'src/app/services/credit-card.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { DohotService } from 'src/app/services/dohot.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { LOGO_TO_DISPLAY } from 'src/startup';
import {
  LikutWarehouseService,
  LIKUT_WAREHOUSE_ADMIN_TYPES,
} from 'src/app/services/likut-warehouse.service';
import { DohotBizoimSalesService } from 'src/app/services/dohot-bizoim-sales.service';
import { LoadingService } from 'src/app/services/loading.service';
import { icons } from 'src/app/Utility/assets';
import { LocaleService } from 'src/app/services/locale.service';
import { ProductsService } from '@services/products.service';
import { LikutScanService } from '@services/likut-scan.service';
import { FormattedLog } from '@utils/FormattedConsole';
import { ClientService } from '@services/client.service';
import { TruckLoadingNavigation } from 'src/app/Interfaces/truck-loading';
import { CommonModule } from '@angular/common';

type SubAppNavigation =
  | LikutNavigation
  | TruckLoadingNavigation
  | TruckDistributionNavigation
  | RallyanceReclamationNavigation;

@Component({
  selector: 'app-new-home',
  templateUrl: './new-home.component.html',
  styleUrls: ['./new-home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewHomeComponent extends BaseComponent implements OnInit, OnDestroy {
  _update = inject(NgUpdateService);
  router = inject(Router);
  _online = inject(OnlineStatusService);
  _likut = inject(LikutService);
  _likutScan = inject(LikutScanService);
  _truckLoading = inject(TruckLoadingService);
  _truckDistribution = inject(TruckDistributionService);
  _text = inject(TextService);
  _cookies = inject(CookieService);
  _util = inject(UtilService);
  _receipts = inject(ReceiptsService);
  _b2b = inject(B2bService);
  _user = inject(UserService);
  _alert = inject(AlertService);
  _device = inject(DeviceInfoService);
  _likutWarehouse = inject(LikutWarehouseService);
  _locale = inject(LocaleService);
  _dialog = inject(MatDialog);

  private _loading = inject(LoadingService);
  private fb = inject(FormBuilder);
  private _storage = inject(StorageService);
  private _IDB = inject(IndexedDBService);
  private _style = inject(AppStyleService);
  private dialog = inject(MatDialog);
  private _cc = inject(CreditCardService);
  private _dohot = inject(DohotService);
  private bottomSheet = inject(MatBottomSheet);
  private _dohotBizoimSales = inject(DohotBizoimSalesService);
  private _products = inject(ProductsService);
  private _clients = inject(ClientService);

  constructor() {
    super();
  }

  protected form = this.fb.nonNullable.group({
    disconnectInput: ['', Validators.required],
  });

  logo = LOGO_TO_DISPLAY;

  online = navigator.onLine;
  DocsType;
  GroupName;
  AllClients = null;
  AllClientsMatch;
  AllClientsSerach;
  ShowOptions = false;

  Date;
  DateUpdate = new Date();

  adminTypes = [
    ...TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES,
    ...LIKUT_ADMIN_TYPES,
    ...LIKUT_WAREHOUSE_ADMIN_TYPES,
    ...KNOWN_ADMIN_TYPES,
  ];

  UpdateSystem = false;

  datedate = '';
  datetime = 'לא מעודכן';

  Loading = false;

  DisconnectPop = false;

  Status = '...שולח תעודות';
  StatusTwo = null;
  HasMultipleCompanys;
  Spec;

  LoggoutPop = false;
  Admin: AdminTypes | null = this._storage.getAndParseFromStorage('Admin', {
    parseJSON: false,
    decompressLZ: false,
  }) as null | AdminTypes;
  isBIUser = false;

  isCatalogUser = false;

  Doh = false;

  ChangeCustNum = false;

  loggedCustomerNumber = this._ss.CustomerInformation?.CustNum;

  resa;
  erra;

  CustomerInformation;

  Privacy = false;

  shouldShowMessagesInsteadOfButtons = true;

  document = document;

  battery: any = 0;

  Updating = false;

  isProduction = environment.production;
  isDevelopment = environment.development;

  isNewTruckDistributionTaskPopupOpen$ = new BehaviorSubject(false);

  private destroy$ = new Subject<void>();

  showSuppliersButton = false;
  showClientsButton = true;

  willNeedToUpdate = false;

  noNewVersion$ = this._update.noNewVersion$;
  isLikutAppActive = false;
  isLikutWarehouseActive = false;
  isTruckModeActive = false;
  isB2BAgent = false;
  isB2BAgentNoPricesAndNoParameters = false;
  isB2BAndCanSeeClientDocuments = false;
  hasRallyanceReclamation = this._user.isRallyanceReclamator$.value;
  rallyanceReclamationPath = RALLYANCE_RECLAMATION_APP_PATH;
  isManagementUser$ = this._user.isManagementUser$.asObservable();
  managementReportsUserCanSee$ = this._user.reportsDictionaryDisplay$;

  iconDictionary = icons;

  shouldShowWartimeLogo = this._ss.CustomerInformation?.HideWartimeLogo !== '1';

  canSeeB2BReports = false;

  async ngOnInit() {
    this.initiateSubscribers();
    // this.setupClickTracker();
    this._b2b.refreshAdmin();
    this._dohot.resetAll();
    this._dohotBizoimSales.cleanup();
    this._products.cleanup();

    // clean b2bsfira
    localStorage.removeItem('StockTakeNextOrder');

    //clean mfa
    this._ss.mfaInfo = {
      agent: '',
      customerNumber: '',
      mobilityPassword: '',
    };

    if (this.Admin && this.Admin.toLowerCase().includes('bi')) {
      this.isBIUser = true;
    }

    if (this._ss.CustomerInformation === null) {
      const ls = this._storage.getAndParseFromStorage('CustomerInformation', {
        onlyCheckIfExist: true,
      });
      if (!ls) {
        this.router.navigate(['login']);
        return;
      }

      this.CustomerInformation = this._ss.CustomerInformation =
        this._storage.getAndParseFromStorage('CustomerInformation');
    }

    this._ss.CompanyName = null;
    this._ss.CompanyNum = null;

    this.refreshAllParameters();

    this._ss.cleanupReports();
    if (!this._user.isLoggedIn()) {
      this._storage.clearAllSavedData();
      this.router.navigate(['login']);
      return;
    }

    this._ss.UserNameConnected = this._storage.getAndParseFromStorage('UserName', {
      parseJSON: false,
      decompressLZ: false,
    }) as string;
    this._ss.AgentIdConnected = this._storage.getAndParseFromStorage('AgentId', {
      parseJSON: false,
      decompressLZ: false,
    }) as string;

    if (this._ss.CustomerInformation?.HasForceDisconnect === '1' && this._ss.AgentIdConnected) {
      this._user.initiateUserLoggedStatusCheck();
    }
    // Battery check skipped for brevity in this port, can be added if needed

    if (this._likut.isCheckerAgent) {
      this._text.store.homeScreenAction = 'התחל בדיקה';
    }

    this._style.handleInit();

    if (this._storage.getAndParseFromStorage('res', { onlyCheckIfExist: true })) {
      this.resa = this._storage.getAndParseFromStorage('res', { decompressLZ: false });
    }

    if (this._storage.getAndParseFromStorage('err', { onlyCheckIfExist: true })) {
      this.erra = this._storage.getAndParseFromStorage('err', { decompressLZ: false });
    }

    if (!this.online) {
      await new Promise<void>((resolve) => {
        this._ss
          .checkConnection()
          .pipe(
            timeout(8000),
            finalize(() => resolve())
          )
          .subscribe({
            next: (res) => {
              resolve();
            },
            error: (err) => {
              console.log({ err: err.error });
              const errReason = err.error || err;
              const isExpress404ErrorButHasConnection =
                typeof errReason === 'string' && errReason.includes('Cannot GET');
              if (isExpress404ErrorButHasConnection) {
                console.log('online');
                this.online = true;
              }
              resolve();
            },
          });
      });
    }

    if (this._storage.getAndParseFromStorage('AllClients', { onlyCheckIfExist: true })) {
      this.AllClients = this._storage.getAndParseFromStorage('AllClients');
      this.determineWhetherShouldShowSuppliersButton();
    }

    this.HasMultipleCompanys = this._storage.getAndParseFromStorage('HasMultipleCompanys', {
      parseJSON: false,
      decompressLZ: false,
    }) as string;

    if (this.HasMultipleCompanys === '2') {
      this._ss.AllClientsHold = null;
    }

    if (!this._ss.CustomerInformation.CustNum) {
      this.router.navigate(['login']);
    }

    if (!this._ss.isLocalhost) {
      this._update.checkNewVersion();
      await this._update.isNewUpdateActivated();
    }

    this.willNeedToUpdate = this.resolveWhetherWillNeedToUpdate();

    if (this._likutWarehouse.isLikutWarehouseAppActive$.value) {
      this._likutWarehouse.updateButtons();
    }

    if (this._storage.getAndParseFromStorage('lastupdate', { onlyCheckIfExist: true })) {
      // Simplified update logic for now, assuming data is relatively fresh or handles connection errors
      this.Date = this._storage.getAndParseFromStorage('lastupdate', { decompressLZ: false });
      this.datedate = this.Date.toString().slice(0, 10);
      this.datetime = this.Date.toString().slice(11, 20);
      this.ShowOptions = true;
    } else {
      // Fetch logic
      this.ShowOptions = true;
    }
    this.determineWhetherShouldShowSuppliersButton();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refreshAllParameters() {
    this.refreshCustomerParameters();
    this.refreshServicesParameters();
    this._user.refreshUserParams();
    this._alert.refreshAlertsParams();
    this._cc.refreshParameters();
    this._likutWarehouse.updateParameters();
  }

  refreshCustomerParameters() {
    // this.populateHideReportBlockedPaths(); // TODO: Implement if needed
    this.determineWhetherShouldShowSuppliersButton();
    this._text.refreshCustomerParameters();
  }

  refreshServicesParameters() {
    this._truckDistribution.init();
    this._likut.handleLikutInit();
    this._likutScan.init();

    this._truckLoading.resetTruckLoadingState();
    this._truckLoading.handleTruckLoadingInit();

    this._receipts.refreshReceiptsParameters();
  }

  determineWhetherShouldShowSuppliersButton() {
    if (!this.AllClients?.length || !this._ss.CustomerInformation?.Suppliers) return;

    const { Suppliers } = this._ss.CustomerInformation;

    if (Suppliers === '1' || Suppliers === '2') {
      this.showSuppliersButton = !!this.AllClients.filter(
        (ac) => ac.CE4 && ac.CE4.toLowerCase().includes('supplier')
      ).length;

      this.showClientsButton =
        Suppliers !== '2' ||
        !!this.AllClients.filter((ac) => !ac.CE4 || !ac.CE4.toLowerCase().includes('supplier'))
          .length;
    }
  }

  // Stub functions for navigation
  handleSubAppNavigation(options: SubAppNavigation) {
    const { mode, route } = options;
    if (route.includes('/')) {
      this.router.navigate([mode, ...route.split('/')]);
      return;
    }
    this.router.navigate([mode, route]);
  }

  MoveToDohot(type?: string) {
    this.router.navigate(['dohot']);
  }

  MoveToClients(type?: string) {
    this.router.navigate(['clients']);
  }

  navigateToUserReport(path: string) {
    this.router.navigate([path]);
  }

  navigateToVanSalePrints() {
    this.router.navigate(['van-sale-prints']);
  }

  moveToTeuda() {
    this.router.navigate(['teuda']);
  }

  markNextOrderAsStockTakeAndMoveToClients() {
    localStorage.setItem('StockTakeNextOrder', 'true');
    this.router.navigate(['clients']);
  }

  openWarehouseTransferPopup() {
    // Logic for popup
  }

  handleSfiraNavigation(route: string) {
    this.router.navigate(['likut', route, 'sfira']);
  }

  openScanPopup() {
    // Logic for popup
  }

  handleNavigateToAdminDashboard() {
    this.router.navigate(['mobilitydashbord']);
  }

  DisconnectAndMoveToLogin() {
    this._storage.clearAllSavedData();
    this.router.navigate(['login']);
  }

  resolveWhetherWillNeedToUpdate() {
    return false; // Simplified
  }

  initiateSubscribers() {
    this.pipeADestroyer(this._likut.isLikutAppActive$).subscribe((value) => {
      this.isLikutAppActive = value as boolean;
    });
    this.pipeADestroyer(this._likutWarehouse.isLikutWarehouseAppActive$).subscribe((value) => {
      this.isLikutWarehouseActive = value as boolean;
    });

    this.pipeADestroyer(this._truckLoading.isTruckLoadingOrTruckDistributionAppsActive$).subscribe(
      (value) => {
        this.isTruckModeActive = value as boolean;
      }
    );
    this.pipeADestroyer(this._b2b.isB2BAgent$).subscribe((value) => {
      this.isB2BAgent = value as boolean;
      const B2BOptions = this._ss.CustomerInformation?.B2BOptions;
      const B2BCanSeeMismachim = this._ss.CustomerInformation?.B2BCanSeeMismachim;
      if (B2BOptions) {
        this.canSeeB2BReports = B2BOptions.includes('2');
      }
      this.canSeeB2BReports ||= B2BCanSeeMismachim === '1';
    });
    this.pipeADestroyer(this._b2b.isB2BAgentNoPricesAndNoParameters$).subscribe((value) => {
      this.isB2BAgentNoPricesAndNoParameters = value as boolean;
    });
    this.pipeADestroyer(this._user.isRallyanceReclamator$).subscribe((value) => {
      this.hasRallyanceReclamation = value as boolean;
    });
  }

  pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
    return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
  }
}
