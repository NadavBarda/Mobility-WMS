import { Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { NgUpdateService } from 'src/app/services/ng-update.service';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { BaseComponent } from '../base-component/base.component';
import { environment } from 'src/environments/environment';
import { LikutService, LIKUT_ADMIN_TYPES } from 'src/app/services/likut.service';
import { ScaleService } from 'src/app/services/scale.service';

import { MatSelectChange } from '@angular/material/select';
import { AdminTypes } from 'src/app/Interfaces/users';
import {
  TruckLoadingService,
  TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES,
} from 'src/app/services/truck-loading.service';
import { TextService } from 'src/app/services/text.service';
import { CookieService } from 'ngx-cookie';
import {
  BehaviorSubject,
  catchError,
  firstValueFrom,
  EMPTY,
  finalize,
  fromEvent,
  interval,
  mergeMap,
  Observable,
  Subject,
  takeUntil,
  throwError,
  timeout,
  lastValueFrom,
} from 'rxjs';
import { UtilService } from 'src/app/services/util.service';
import { TruckLoadingNavigation } from 'src/app/Interfaces/truck-loading';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { B2bService } from 'src/app/services/b2b.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { LikutNavigation } from 'src/app/Interfaces/likut';
import { TruckDistributionNavigation } from 'src/app/Interfaces/truck-distribution';
import { KNOWN_ADMIN_TYPES, UserService } from 'src/app/services/user.service';
import { IndexedDBService } from 'src/app/services/indexed-db.service';
import { StorageService } from 'src/app/services/storage.service';
import { SubAppModes } from '../likut-clients/likut-clients.component';
import { AppStyleService } from 'src/app/services/app-style.service';
import { AlertService } from 'src/app/services/alert.service';
import { CustomerInformationOverrideModalComponent } from './customerInformationPopup/customerInformationPopup.component';
import { MatDialog } from '@angular/material/dialog';
import { RallyanceReclamationNavigation } from 'src/app/Interfaces/reclamations';
import { RALLYANCE_RECLAMATION_APP_PATH } from 'src/app/services/reclamation.service';
import { CreditCardService } from 'src/app/services/credit-card.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { DohotService } from 'src/app/services/dohot.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { HomeDeveloperButtonsComponent } from './homeDeveloperButtons.component';
import { LOGO_TO_DISPLAY } from 'src/startup';
import {
  LikutWarehouseService,
  LIKUT_WAREHOUSE_ADMIN_TYPES,
} from 'src/app/services/likut-warehouse.service';
import { DohotBizoimSalesService } from 'src/app/services/dohot-bizoim-sales.service';
import { LoadingService } from 'src/app/services/loading.service';
import { icons } from 'src/app/Utility/assets';
import { LocaleService } from 'src/app/services/locale.service';
import { LanguageChangeComponent } from './language-change.component';
import { ProductsService } from '@services/products.service';
import { LikutScanService } from '@services/likut-scan.service';
import { FormattedLog } from '@utils/FormattedConsole';
import { ClientService } from '@services/client.service';
import { ScanDialogComponent } from '@components/scan-dialog/scan-dialog.component';
import { Time } from 'src/app/Utility/constants';
import { WarehouseDialogComponent } from '@components/warehouse-dialog/warehouse-dialog.component';

type SubAppNavigation = (
  | LikutNavigation
  | TruckLoadingNavigation
  | TruckDistributionNavigation
  | RallyanceReclamationNavigation
) & { action?: string };
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent extends BaseComponent implements OnInit, OnDestroy {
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
  _scale = inject(ScaleService);

  private _loading = inject(LoadingService);
  private fb = inject(FormBuilder);
  private _storage = inject(StorageService);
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

  reportsEndpointsArray = new Array(11)
    .fill(`${this._ss.CustomerInformation?.CustServer}/mobil/reports/dynamic-reports/report`)
    .map((endpoint, i) => endpoint + i + '?checkIfExistsInIndex=true');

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

    this.setupClickTracker();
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
      await this._storage.clearAllSavedData();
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
    try {
      // samsung browser doesn't support getBattery, even if it is present in navigator. no error, just early return of ngOnInit
      if (!this._device.isSamsungBrowser$.value || !('getBattery' in window.navigator)) {
        throw new Error();
      }
      const navigatoryOverrideForBattery: any = window.navigator;
      const batteryLevel = await navigatoryOverrideForBattery.getBattery();

      if (batteryLevel) {
        this.battery = batteryLevel.level * 100;
      }
    } catch (error) {
      this.battery = 'לא ניתן לקבל נתונים';
    }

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
                this.online = true;
              }
              resolve();
            },
          });
      });
    }

    this._clients.getAllClientsFromDB().subscribe((res) => {
      if (res && res.length > 0) {
        this.AllClients = res;
        this.determineWhetherShouldShowSuppliersButton();
      }
    });

    this.HasMultipleCompanys = this._storage.getAndParseFromStorage('HasMultipleCompanys', {
      parseJSON: false,
      decompressLZ: false,
    }) as string;

    if (this.HasMultipleCompanys === '2') {
      this._ss.AllClientsHold = null;
    }

    window.scrollTo(0, 0);

    if (!this._ss.CustomerInformation.CustNum) {
      this.router.navigate(['login']);
    }

    if (!this._ss.isLocalhost) {
      this._update.checkNewVersion();
      await this._update.isNewUpdateActivated();
    }

    this.willNeedToUpdate = this.resolveWhetherWillNeedToUpdate();

    if (this.isBIUser && !this._ss.biUserAvailableReports.length) {
      for (const response of await Promise.allSettled(
        this.reportsEndpointsArray.map((endpoint) => fetch(endpoint))
      )) {
        if (response.status === 'fulfilled' && response.value.ok) {
          const reportName =
            response.value.url.split('/')[response.value.url.split('/').length - 1];
          this._ss.biUserAvailableReports.push(reportName.split('?')[0]);
        }
      }

      const names = await fetch(
        `${this._ss.CustomerInformation?.CustServer}/mobil/reports/dynamic-reports/report-names`
      );

      if (names.ok) {
        const body = await names.json();
        this._ss.biUserAvailableReports = (this._ss.biUserAvailableReports as string[]).map(
          (report) =>
            body.recordset.find(
              (b) => b.ID === report.split('report')[report.split('report').length - 1]
            )
        );
      }
    }

    if (this._likutWarehouse.isLikutWarehouseAppActive$.value) {
      this._likutWarehouse.updateButtons();
    }

    if (this._storage.getAndParseFromStorage('lastupdate', { onlyCheckIfExist: true })) {
      this.Date = this._storage.getAndParseFromStorage('lastupdate', { decompressLZ: false });
      this.datedate = this.Date.toString().slice(0, 10);
      this.datetime = this.Date.toString().slice(11, 20);

      if (this._ss.CustomerInformation.CheckPassword === '1') {
        await this.getUserInfo();
      }

      const isNewDay =
        this.Date.toString().slice(0, 10) !== this.DateUpdate.toISOString().toString().slice(0, 10);
      const isMultiCompany = this.HasMultipleCompanys === '2';
      const hasExistingClients = this.AllClients && this.AllClients.length > 0;

      if (isNewDay && !(isMultiCompany && hasExistingClients)) {
        // this.ShowOptions = false;
        console.log('Daily sync triggered in OnInit');
        this._ss.GetGroups().subscribe(
          (res) => {
            this.GroupName = res;
            this.GroupName = this.GroupName.recordset;

            if (!this.GroupName || res === 'RequestError' || res === 'ConnectionError') {
              this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
              return;
            }

            this._storage.storeLocalDBUpdate('GroupName', this.GroupName, { compressLZ: false });

            this._clients.getAllClientMethod().subscribe(
              async (res: any) => {
                if (res === 'RequestError' || res === 'ConnectionError' || !res) {
                  this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
                  return;
                }

                const refreshedClients = res.recordset || res;
                console.log(
                  'HomeComponent: Received clients from server sync. Length:',
                  refreshedClients?.length
                );

                // Final safety check: Don't overwrite if the new list is much smaller than the old one
                // in a multi-company setup, as it might be a partial fetch.
                if (
                  isMultiCompany &&
                  hasExistingClients &&
                  refreshedClients.length < this.AllClients.length / 2
                ) {
                  console.warn(
                    'Sync avoided: Server returned significantly fewer clients than current list. Possibly a partial fetch.'
                  );
                  this.ShowOptions = true;
                  return;
                }

                this.AllClients = refreshedClients;
                this.determineWhetherShouldShowSuppliersButton();

                if (this._ss.CustomerInformation.CustomVAT) {
                  FormattedLog.log({
                    area: 'home',
                    message:
                      'CustomerInformation.CustomVAT detected - manually changing VAT for all clients',
                  });
                  for (const client of this.AllClients) {
                    if (client.CustVat) client.CustVat = this._ss.CustomerInformation.CustomVAT;
                  }
                }

                this._storage.storeLocalDBUpdate('Updating', true, { compressLZ: false });
                this.Updating = true;
                this.willNeedToUpdate = true;

                this.deleteLocalstorageAfterFetchingAllClients();
                // Delete existing clients from IndexDB and add new ones
                await this._clients.setClientsInDB(this.AllClients);
                this.refreshLastUpdate();
                setTimeout(() => {
                  this.ShowOptions = true;
                }, 1000);
              },
              (err) => {
                this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
              }
            );
          },
          (err) => {
            this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
          }
        );
      } else {
        this._clients.getAllClientsFromDB().subscribe((res) => {
          this.AllClients = res;
          this.determineWhetherShouldShowSuppliersButton();
        });
        this.ShowOptions = true;
        this.willNeedToUpdate = false;
      }
    } else {
      this._ss.GetGroups().subscribe(
        (res) => {
          this.GroupName = res;
          this.GroupName = this.GroupName.recordset;

          if (!this.GroupName || res === 'RequestError' || res === 'ConnectionError') {
            this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
            return;
          }

          this._storage.storeLocalDBUpdate('GroupName', this.GroupName, { compressLZ: false });

          this._clients.getAllClientMethod().subscribe({
            next: async (res: any) => {
              this.AllClients = res.recordset;

              this.determineWhetherShouldShowSuppliersButton();

              if (!this.AllClients || res === 'RequestError' || res === 'ConnectionError') {
                this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
                return;
              }

              if (this._ss.CustomerInformation.CustomVAT) {
                FormattedLog.log({
                  area: 'home',
                  message:
                    'CustomerInformation.CustomVAT detected - manually changing VAT for all clients',
                });
                for (const client of this.AllClients) {
                  if (client.CustVat) client.CustVat = this._ss.CustomerInformation.CustomVAT;
                }
              }

              this._storage.storeLocalDBUpdate('Updating', true, { compressLZ: false });
              this.willNeedToUpdate = true;
              this.deleteLocalstorageAfterFetchingAllClients();

              // Delete existing clients from IndexDB and add new ones
              await this._clients.setClientsInDB(this.AllClients);
              this.refreshLastUpdate();

              setTimeout(() => {
                this.ShowOptions = true;
              }, 1000);
            },
            error: (err) => {
              this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
            },
          });
        },
        (err) => {
          this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
        }
      );
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  changeAdminStatus(string: AdminTypes) {
    this._storage.storeLocalDBUpdate('Admin', string, { compressLZ: false, stringify: false });
    this.Admin = string;
    this._user.isAdmin$.next(string && string.toLowerCase().includes('true'));
    this._truckDistribution.updateAdminStatus(string);
  }

  async deleteAndReload() {
    await this._storage.clearAllSavedData();
    location.reload();
  }

  changeAdminAndReload(event: MatSelectChange) {
    const { value } = event;

    this.changeAdminStatus(value);
    location.reload();
  }

  handleSubAppNavigation(options: SubAppNavigation) {
    const { mode, route, action } = options;
    if (route.includes('/')) {
      this.router.navigate([mode, ...route.split('/')], { queryParams: action ? { action } : {} });
      return;
    }
    this.router.navigate([mode, route], { queryParams: action ? { action } : {} });
  }

  openWarehouseTransferPopup() {
    import('../warehouse-transfer-popup/warehouse-transfer-popup.component').then(
      ({ WarehouseTransferPopupComponent }) => {
        const dialogRef = this.dialog.open(WarehouseTransferPopupComponent);
        dialogRef.afterClosed().subscribe((result) => {
          if (result) {
            const { originWarehouse, destWarehouse } = result;
            this.router.navigate(['likut', 'change-warehouse-order'], {
              queryParams: {
                originId: originWarehouse.WarehouseId,
                destId: destWarehouse.WarehouseId,
              },
            });
          }
        });
      }
    );
  }

  openSearchByProductPopup() {
    import('../search-by-product-dialog/search-by-product-dialog.component').then(
      ({ SearchByProductDialogComponent }) => {
        const dialogRef = this.dialog.open(SearchByProductDialogComponent, {
          width: '500px',
          direction: 'rtl',
        });
        dialogRef.afterClosed().subscribe((result) => {
          if (result) {
            this.router.navigate(['likut', 'search-by-product-results'], {
              queryParams: result,
            });
          }
        });
      }
    );
  }

  handleSfiraNavigation(route: string) {
    this.router.navigate(['likut', route, 'sfira']);
  }

  handleNavigateToAdminDashboard() {
    this.router.navigate(['mobilitydashbord']);
  }
  handleNavigateToDasboardTwo() {
    this.router.navigate(['mobilitydashbord2']);
  }

  deleteLocalstorageAfterFetchingAllClients() {
    localStorage.removeItem('refresh');
    localStorage.removeItem('SaveMainGroups');
    localStorage.removeItem('AllSavedMahlakot');
  }

  refreshLastUpdateLocalstorageAndAlertUserAfterFail(mode: 'clients' | 'departments') {
    this.refreshLastUpdate();
    if (mode === 'clients') {
      alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');
      setTimeout(() => {
        this.ShowOptions = true;
      }, 1000);
      return;
    }
    alert('לא התקבלו מחלקות חדשות, ישנה תקלה בשרת');
    this.ShowOptions = true;
  }

  refreshLastUpdate() {
    this._storage.storeLocalDBUpdate('lastupdate', this.DateUpdate.toISOString(), {
      compressLZ: false,
    });
  }

  async updateCustomerInformation() {
    try {
      const res: any = await lastValueFrom(
        this._ss.GetCustInfo({
          CustomerNumber: this._ss.CustomerInformation.CustNum,
          bypassMFA: true,
        })
      );

      const customer = res?.recordset?.[0];

      if (!customer) {
        alert('לא נמצאו פרטי לקוח, אנא התחבר מחדש');
        return this.deleteAndReload();
      }

      this._ss.CustomerInformation = customer;
      this._storage.storeLocalDBUpdate('CustomerInformation', customer);
    } catch (err) {}
  }

  async getUserInfo() {
    return await new Promise<void>((resolve) => {
      //TODO adjust for storage service
      const username = localStorage.getItem('AgentId');
      const password = localStorage.getItem('Password');

      if (!username || !password) {
        return resolve();
      }

      this._ss.loginService(username, password).subscribe({
        next: (res: any) => {
          if (res.recordset && !res.recordset.length) {
            this.deleteAndReload();
            return;
          }

          resolve();
        },
        error: () => {
          resolve();
        },
      });
    });
  }

  async handleGetAllClients() {
    return new Promise<void>((resolve) => {
      this._clients.getAllClientMethod().subscribe({
        next: async (res) => {
          if (res && res !== 'RequestError' && res !== 'ConnectionError') {
            if (!res.recordset?.length) {
              alert('לא התקבלו לקוחות');
              this.ShowOptions = true;

              return resolve();
            }

            if (this._ss.CustomerInformation.CustomVAT) {
              FormattedLog.log({
                area: 'home',
                message:
                  'CustomerInformation.CustomVAT detected - manually changing VAT for all clients',
              });
              for (const client of res.recordset) {
                if (client.CustVat) client.CustVat = this._ss.CustomerInformation.CustomVAT;
              }
            }

            this.AllClients = res.recordset;
            this.determineWhetherShouldShowSuppliersButton();
            // Delete existing clients from IndexDB and add new ones
            await this._clients.setClientsInDB(this.AllClients);

            setTimeout(() => {
              this.ShowOptions = true;

              resolve();
            }, 500);
          } else {
            alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');
            setTimeout(() => {
              this.ShowOptions = true;

              resolve();
            }, 500);
          }
        },
        error: (err) => {
          alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');

          setTimeout(() => {
            this.ShowOptions = true;

            resolve();
          }, 500);
        },
      });
    });
  }

  DisconnectAndMoveToLogin() {
    this.DisconnectPop = true;
  }

  HelpDisconnect;

  NoDisconnect() {
    this.DisconnectPop = false;
  }

  MoveAdmin() {
    this.router.navigate(['admin']);
  }

  isDisconnectionInputPopupOpen = false;

  handleDisconnectionPopup(action: 'open' | 'close') {
    if (!environment.production && action === 'open') {
      this.handleDisconnection();
      return;
    }

    this.isDisconnectionInputPopupOpen = action === 'open';
  }

  handleDisconnection() {
    const disconectInputValue = this.form.controls.disconnectInput.value;
    const customCode = this._ss.CustomerInformation.CustomLogoutCode;
    const shouldCheckAndCompareDisconnectionCode = environment.production;

    if (shouldCheckAndCompareDisconnectionCode) {
      if (!disconectInputValue || disconectInputValue === '0') return;

      if (customCode !== '0' && disconectInputValue === '8491' && customCode !== '8491') return;

      if (
        disconectInputValue.toLowerCase() !== customCode &&
        disconectInputValue.toLowerCase() !== '8491'
      ) {
        return;
      }
    }

    this.Loading = true;
    this.isDisconnectionInputPopupOpen = false;

    if (this.online === true) {
      this.LoggoutPop = true;

      this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
        next: (res) => {
          this._ss
            .loginServiceDisconnected(this._ss.AgentIdConnected)
            .subscribe(async (res: any) => {
              this.HelpDisconnect = res.recordset;

              if (
                this.HelpDisconnect.length === 0 ||
                this.HelpDisconnect === null ||
                this.HelpDisconnect === undefined ||
                this.HelpDisconnect[0].Logged === '1' ||
                res === 'RequestError' ||
                res === 'ConnectionError'
              ) {
                alert('אין אפשרות להתנתק, ישנה תקלה בשרת');
                this.Loading = false;
                this.LoggoutPop = false;
                this.DisconnectPop = false;
              } else {
                await this._storage.clearAllSavedData();
                setTimeout(() => {
                  window.location.reload();
                }, 1000);
              }
            });
        },
        error: (err) => {
          alert('אין אפשרות להתנתק, ישנה תקלה בשרת');
          this.Loading = false;
          this.LoggoutPop = false;
          this.DisconnectPop = false;
        },
      });
    } else {
      this.Loading = false;
      this.LoggoutPop = false;
      alert('אין חיבור לרשת בכדי להתנתק');
      this.DisconnectPop = false;
    }
  }

  refreshCustomerInformation() {
    this._ss.closeMenu();
    this.Loading = true;

    this._ss
      .GetCustInfo({ CustomerNumber: this._ss.CustomerInformation.CustNum, bypassMFA: true })
      .subscribe({
        next: (res) => {
          this.Loading = false;
          this._ss.CustomerInformation = res;
          this._ss.CustomerInformation = this._ss.CustomerInformation.recordset;

          if (this._ss.CustomerInformation.length) {
            this._ss.CustomerInformation = this._ss.CustomerInformation[0];
            this._storage.storeLocalDBUpdate('CustomerInformation', this._ss.CustomerInformation);

            this.refreshAllParameters();
          }
        },
        error: (err) => {
          this.Loading = false;
          alert('ישנה תקלה בשרת');
        },
      });
  }

  HasMultiplleCompanysPop = false;
  ShowCompanys;
  isMovingToSuppliers = false;

  async MoveToClients(moveTo: 'clients' | 'suppliers' = 'clients') {
    // is null || 'true'
    const updating =
      this._storage.getAndParseFromStorage('Updating', {
        parseJSON: false,
        decompressLZ: false,
      }) !== 'false';

    if (this.battery && this.battery < 16 && updating) {
      const userChoice = confirm('הסוללה נמוכה, האם ברצונך להמשיך עם העדכון?');
      if (!userChoice) return;
    }

    this.ShowOptions = false;

    setTimeout(async () => {
      if (!this.online) {
        this.online = window.navigator.onLine;
      }

      this.HasMultipleCompanys = this._storage.getAndParseFromStorage('HasMultipleCompanys', {
        parseJSON: false,
        decompressLZ: false,
      }) as string;

      this.isMovingToSuppliers = moveTo === 'suppliers';

      if (this.HasMultipleCompanys === '2' && this.online === true) {
        this.HasMultiplleCompanysPop = true;

        if (this._storage.getAndParseFromStorage('ShowCompanys', { onlyCheckIfExist: true })) {
          this.ShowCompanys = this._storage.getAndParseFromStorage('ShowCompanys', {
            decompressLZ: false,
          });
        } else {
          this._ss.GetComppanys().subscribe((res) => {
            if (res === 'RequestError' || res === 'ConnectionError') {
              this.ShowCompanys = undefined;
              return;
            }
            this.ShowCompanys = res.recordset;
            this._storage.storeLocalDBUpdate('ShowCompanys', this.ShowCompanys, {
              compressLZ: false,
            });
          });
        }
      } else {
        if (this.HasMultipleCompanys === '2') {
          if (this._storage.getAndParseFromStorage('ShowCompanys', { onlyCheckIfExist: true })) {
            this.ShowCompanys = this._storage.getAndParseFromStorage('ShowCompanys', {
              decompressLZ: false,
            });

            this.HasMultiplleCompanysPop = true;
          }
        } else {
          this.Loading = true;
          if (this._ss.CustomerInformation.RefreshClients === '1') {
            await this.handleGetAllClients();
          }
          this.handleNavigateToClientsPage(moveTo);
        }
      }
    }, 50);
  }

  prod = [
    {
      Stock: '0.000',
      ProductId: 'genbdk',
      Product_Name: ' טלי בדיקה כללית',
      Price: 0,
      ItemPack: 0,
      ItemBarcode: 'GENBDKH',
      ItemPicName: 'GENBDK',
      BD: 1,
      BP: 1,
      BM: 3,
      MinPrice: null,
      qt: 3,
      BS: 0,
      PKD: 0,
      CPP: 0,
      ChangePrice: '0.000',
      ChangeDiscount: '0',
      YehidotPrice: 0,
      ArizotPrice: 0,
      TeudaQuantity: 1,
      TeudaPackQuantity: 0,
      TeudaBonusQuantity: 0,
      IfChangePriceOrDisc: 0,
      TeudaBonusPackQuantity: 0,
      TeudaRemark: '',
      TeudaItemRemark: '',
      TeudaRemark4: '',
      Duplicate: 'false',
      DuplicateOrder: 'false',
      PermPrice: 0,
      PriceInInput: 0,
      Ptve: 'V671.3',
      StatusInsertItem: 'ONLINE',
      dontTouchPriceOrDiscount: true,
      TeudaNum: `${new Date().getTime().toString()}000${this._ss.AgentIdConnected}`,
      TeudaCreateDate: new Date(
        new Date().getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds
      ),
      TeudaTotalRow: 0,
      CPPTotalRow: 0,
      CPPTotalRowWithBonus: 0,
      RowProfitWithBonus: 1000,
    },
  ];

  async moveToTeuda() {
    // const client = JSON.parse(decompress(localStorage.getItem('AllClients')))[0];
    const client = (await firstValueFrom(this._clients.getAllClientsFromDB()))[0];
    const ClientId = client.ClientId;
    const TeudaNum = client.DocType;
    const company = client.company;
    localStorage.setItem('AllOrder' + ClientId + TeudaNum + company, JSON.stringify(this.prod));
    this.router.navigate(['teuda']);
  }

  markNextOrderAsStockTakeAndMoveToClients() {
    localStorage.setItem('StockTakeNextOrder', '1');
    this.MoveToClients();
  }

  handleNavigateToClientsPage(path: 'clients' | 'suppliers' = 'clients') {
    const route = ['clients'];
    if (path === 'suppliers' || this.isMovingToSuppliers) {
      route.push('suppliers');
    }
    this.router.navigate(route);
  }

  NoChoose() {
    this.HasMultiplleCompanysPop = false;

    this.isMovingToSuppliers = false;

    this.ShowOptions = true;
  }

  async CompanyChoosen(Company, Name) {
    this._ss.CompanyName = Name;

    this._ss.CompanyNum = Company;

    this.ShowOptions = true;

    this._ss.AllClientsTwoCompanys = [];

    this.Loading = true;
    console.log(this._ss.CustomerInformation.RefreshClients);

    if (!this.AllClients || this.AllClients.length === 0) {
      if (this._ss.CustomerInformation.RefreshClients === '1') {
        console.log('Fetching all clients due to RefreshClients=1');
        await this.handleGetAllClients();
      } else {
        console.log('Loading clients from IndexedDB');
        const dbClients = await firstValueFrom(this._clients.getAllClientsFromDB());
        if (dbClients && dbClients.length > 0) {
          this.AllClients = dbClients;
        } else {
          console.log('Fallback to fetching all clients');
          await this.handleGetAllClients();
        }
      }
    } else {
      console.log('Skipping client reload, AllClients already has data:', this.AllClients.length);
    }

    if (this.AllClients && this.AllClients.length > 0) {
      for (let x = 0; x < this.AllClients.length; x++) {
        if (this.AllClients[x].company === Company) {
          this._ss.AllClientsTwoCompanys.push(this.AllClients[x]);
        }
      }
    }

    setTimeout(() => {
      this.handleNavigateToClientsPage();
    }, 100);
  }

  MoveToDohot(str = '') {
    if (!this._storage.getAndParseFromStorage('Updating', { onlyCheckIfExist: true })) {
      this.Loading = true;
      if (str) {
        this.router.navigate(['dohot-b2b']);
        return;
      }
      this.router.navigate(['dohot']);
    } else {
      this._ss.isMovingToDohot = true;
      this.MoveToClients();
    }
  }

  MoveToDailyReport() {
    if (!this._storage.getAndParseFromStorage('Updating', { onlyCheckIfExist: true })) {
      this.Loading = true;
      this.router.navigate(['daily-report']);
    } else {
      this.MoveToClients();
    }
  }

  MoveToDailyReportReceipts() {
    if (!this._storage.getAndParseFromStorage('Updating', { onlyCheckIfExist: true })) {
      this.Loading = true;
      this.router.navigate(['dashboard-receipts-agent'], { queryParams: { date: 'today' } });
    } else {
      this.MoveToClients();
    }
  }

  async UpdateDb() {
    if (this._ss.burgerMenu) this.showHideMenu();
    if (this._likutWarehouse.isLikutWarehouseAppActive$.value) {
      this._loading.changeLoadingStatuses({ isLoading: true });
      try {
        await this.updateCustomerInformation();
        await this._likutWarehouse.forceUpdateRemoteDB();
        await new Promise<void>((resolve) => {
          const agentId = localStorage.getItem('AgentId');
          const password = localStorage.getItem('Password');

          if (!agentId || !password) return resolve();

          this._ss
            .loginService(agentId, password)
            .pipe(catchError(() => throwError(() => resolve())))
            .subscribe(async (res) => {
              if (res === 'ConnectionError' || res === 'RequestError' || !res.recordset.length) {
                return resolve();
              }

              const verifiedUser = res.recordset[0];

              this._ss.UserNameConnected = verifiedUser.UserName;
              this._ss.AgentIdConnected = verifiedUser.AgentID;

              localStorage.setItem('HasMultipleCompanys', verifiedUser.AgentExtra2);
              localStorage.setItem('UserName', verifiedUser.UserName);
              localStorage.setItem('SeeTotalPrice', verifiedUser.AgentExtra1);
              localStorage.setItem('OrderStatus', verifiedUser.AgentPhoneMobile);
              localStorage.setItem('Admin', verifiedUser.Admin);
              localStorage.setItem('HasMainGroup', String(verifiedUser.HasMainGroup));
              localStorage.setItem('IsHistFirst', String(verifiedUser.IsHistFirst));
              localStorage.setItem('hazaon', String(verifiedUser.hazaon));
              localStorage.setItem('ordon', String(verifiedUser.ordon));
              localStorage.setItem('reton', String(verifiedUser.reton));
              localStorage.setItem('ShowProfit', String(verifiedUser.ShowProfit));
              localStorage.setItem('AddProduct', String(verifiedUser.AddProduct));
              localStorage.setItem('CustNum', String(verifiedUser.CustNum));
              localStorage.setItem('IgnorMinPrice', String(verifiedUser.IgnorMinPrice));

              if (verifiedUser.Email) {
                localStorage.setItem('AgentEmail', verifiedUser.Email);
                this._user.updateEmail(verifiedUser.Email);
              }

              resolve();
            });
        });
      } catch (error) {}
      this._loading.changeLoadingStatuses({ isLoading: false });
      return;
    }

    // await this.handleGetAllClients();
    localStorage.removeItem('lastupdate');
    this._storage.storeLocalDBUpdate('Updating', true, { compressLZ: false });
    const likut = this._likut.isLikutAppActiveWithAlternateRoutes$.value;
    const trucks = this._truckLoading.isTruckLoadingOrTruckDistributionAppsActive$.value;
    if (likut || trucks) {
      let path: SubAppModes;
      if (likut) path = 'likut';
      if (this._truckLoading.canStartDistribution) path = 'truck-distribution';
      if (this._truckLoading.canStartLoading) path = 'truck-loading';
      this.router.navigate([path, 'clients']);
      return;
    }
    this.handleNavigateToClientsPage();
  }

  setCookies() {
    const domain = environment.production ? 'mobilityltd' : 'localhost';
    this._cookies.put('skipPassword', 'true', { domain });
    this.logCookies();
  }

  logCookies() {
    console.log(this.getCookie());
  }

  getCookie(key?: string) {
    if (!key) return this._cookies.getAll();
    return this._cookies.get(key);
  }

  handleNewRouteLikutNavigation(mode: 'not-fulfilled') {
    if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
      this.router.navigate(['likut', 'manage-not-fulfilled']);
      return;
    }
  }

  navigateToVanSalePrints() {
    this.router.navigate(['van-sale-prints']);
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
    this.populateHideReportBlockedPaths();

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
    if (!this.AllClients?.length || !this._ss.CustomerInformation.Suppliers) return;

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

  openLanguageSelectionPopup() {
    this.dialog.open(LanguageChangeComponent);
  }

  @ViewChild('clickToLogoutElement', { static: true }) clickToLogoutElement: ElementRef;

  private async setupClickTracker() {
    let clickCount = 0;
    const CLICK_THRESHOLD = 14;
    const TIME_INTERVAL = 1600;

    const click$ = fromEvent(this.clickToLogoutElement.nativeElement, 'click');

    click$
      .pipe(
        mergeMap(async (e: MouseEvent) => {
          clickCount++;
          if (clickCount >= CLICK_THRESHOLD) {
            this.LoggoutPop = true;

            await this._storage.clearAllSavedData();
            setTimeout(() => {
              window.location.reload();
            }, 500);
            return EMPTY;
          }
          return interval(TIME_INTERVAL).pipe(takeUntil(click$));
        })
      )
      .subscribe((_) => {
        clickCount = 0;
      });
  }

  async replaceSavedCustomerInformation() {
    try {
      const res = await fetch(
        `${this._ss.CustomerInformation.CustServer}/api/customer-information`
      );
      const data = await res.json();

      if (res.ok && data) {
        this._ss.CustomerInformation = data;
        this._storage.storeLocalDBUpdate('CustomerInformation', this._ss.CustomerInformation);
      }
    } catch (err) {
      console.log(err);
    }
  }

  resolveWhetherWillNeedToUpdate(): boolean {
    const lastUpdate = this._storage.getAndParseFromStorage('lastupdate', {
      onlyCheckIfExist: true,
    });

    if (!lastUpdate) return true;

    const updatingExists = this._storage.getAndParseFromStorage('Updating', {
      onlyCheckIfExist: true,
    });

    return (
      updatingExists &&
      this._storage.getAndParseFromStorage('Updating', {
        parseJSON: false,
        decompressLZ: false,
      }) !== 'false'
    );
  }

  showHideMenu(): void {
    this._ss.openMenuAndAnimateButton();
  }

  showLogoutPopup = false;

  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }

  initiateSubscribers() {
    this.pipeADestroyer(this._likut.isLikutAppActive$).subscribe((value) => {
      this.isLikutAppActive = value;
    });
    this.pipeADestroyer(this._likutWarehouse.isLikutWarehouseAppActive$).subscribe((value) => {
      this.isLikutWarehouseActive = value;
    });

    this.pipeADestroyer(this._truckLoading.isTruckLoadingOrTruckDistributionAppsActive$).subscribe(
      (value) => {
        this.isTruckModeActive = value;
      }
    );
    this.pipeADestroyer(this._b2b.isB2BAgent$).subscribe((value) => {
      this.isB2BAgent = value;
      const B2BOptions = this._ss.CustomerInformation?.B2BOptions;
      const B2BCanSeeMismachim = this._ss.CustomerInformation?.B2BCanSeeMismachim;
      if (B2BOptions) {
        this.canSeeB2BReports = B2BOptions.includes('2');
      }
      this.canSeeB2BReports ||= B2BCanSeeMismachim === '1';
    });
    this.pipeADestroyer(this._b2b.isB2BAgentNoPricesAndNoParameters$).subscribe((value) => {
      this.isB2BAgentNoPricesAndNoParameters = value;
    });
    this.pipeADestroyer(this._user.isRallyanceReclamator$).subscribe((value) => {
      this.hasRallyanceReclamation = value;
    });
  }

  pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
    return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
  }

  openCustomerInformationOverrideModal() {
    const customerInformation = JSON.parse(decompress(localStorage.getItem('CustomerInformation')));

    this.dialog.open(CustomerInformationOverrideModalComponent, {
      // width: '250px',
      data: customerInformation,
    });
  }

  openBottomSheet() {
    this.bottomSheet.open(HomeDeveloperButtonsComponent);
  }

  navigateToUserReport(path: string) {
    this.router.navigate([path]);
  }

  openScanPopup() {
    this._dialog.open(ScanDialogComponent, {
      width: '400px',
    });
  }

  openWarehousePopup() {
    const dialogRef = this.dialog.open(WarehouseDialogComponent);
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        if (!result) return;
        void this._likut.routeToChangWarehouse(result);
      });
  }

  async initScale() {
    try {
      await this._scale.connectWebUsb();
      alert('משקל חובר בהצלחה');
    } catch (err: any) {
      console.error('Error connecting to WebUSB scale:', err);
      alert('שגיאה בחיבור למשקל: ' + (err?.message || err));
    }
  }
}
