import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LikutService } from 'src/app/services/likut.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { TextService } from 'src/app/services/text.service';
import { UserService } from 'src/app/services/user.service';
import { StorageService } from 'src/app/services/storage.service';
import { AppStyleService } from 'src/app/services/app-style.service';
import { CreditCardService } from 'src/app/services/credit-card.service';
import { LikutWarehouseService } from 'src/app/services/likut-warehouse.service';
import { DohotService } from 'src/app/services/dohot.service';
import { B2bService } from 'src/app/services/b2b.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { SideBarItem } from 'src/app/Interfaces/side-bar';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { AlertService } from 'src/app/services/alert.service';
import { DohotBizoimSalesService } from 'src/app/services/dohot-bizoim-sales.service';
import { ProductsService } from '@services/products.service';
import { LikutScanService } from '@services/likut-scan.service';
import {
  BehaviorSubject,
  combineLatest,
  map,
  Observable,
  distinctUntilChanged,
  shareReplay,
} from 'rxjs';
import { StoreService } from '@services/store.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';

@Injectable({
  providedIn: 'root',
})
export class HomeFacadeService {
  // Services
  private router = inject(Router);
  public textService = inject(TextService);
  private userService = inject(UserService);
  private storageService = inject(StorageService);
  private appStyleService = inject(AppStyleService);
  private likutService = inject(LikutService);
  private likutWarehouseService = inject(LikutWarehouseService);
  private truckLoadingService = inject(TruckLoadingService);
  private truckDistributionService = inject(TruckDistributionService);
  private b2bService = inject(B2bService);
  private alertService = inject(AlertService);
  private creditCardService = inject(CreditCardService);
  private receiptsService = inject(ReceiptsService);
  private likutScanService = inject(LikutScanService);
  private dohotService = inject(DohotService);
  private dohotBizoimSalesService = inject(DohotBizoimSalesService);
  private productsService = inject(ProductsService);
  private storeService = inject(StoreService);
  public dbService = inject(NgxIndexedDBService);

  private _canSeeB2BReports$ = new BehaviorSubject<boolean>(false);

  public userInfo$ = this.userService.userInfo$;

  public sideBarItems$: Observable<SideBarItem[]> = combineLatest([
    this._canSeeB2BReports$.pipe(distinctUntilChanged()),
    this.likutService.isLikutAppActive$.pipe(distinctUntilChanged()),
    this.likutWarehouseService.isLikutWarehouseAppActive$.pipe(distinctUntilChanged()),
    this.truckLoadingService.isTruckLoadingOrTruckDistributionAppsActive$.pipe(
      distinctUntilChanged()
    ),
    this.b2bService.isB2BAgent$.pipe(distinctUntilChanged()),
  ]).pipe(
    map(([canSeeB2B, isLikut, isWarehouse, isTruck, isB2B]) => {
      return this.generateSideBarItems(canSeeB2B, isLikut, isWarehouse, isTruck, isB2B);
    }),
    shareReplay(1)
  );

  get userName() {
    return this.storeService.UserNameConnected;
  }

  get agentNumber() {
    return this.storeService.AgentIdConnected;
  }

  constructor() {}

  public init() {
    this.checkLogin();
    this.loadUserInfo();
    this.appStyleService.handleInit();
    this.refreshParameters();
  }

  private checkLogin() {
    if (!this.userService.isLoggedIn()) {
      this.storageService.clearAllSavedData();
      this.router.navigate(['login']);
    }
  }

  private loadUserInfo() {
    const customerInfo = this.storageService.getAndParseFromStorage('CustomerInformation');
    if (customerInfo) {
      this.updateB2BPermissions(customerInfo);
    }
  }

  private updateB2BPermissions(customerInfo: any) {
    const B2BOptions = customerInfo?.B2BOptions;
    const B2BCanSeeMismachim = customerInfo?.B2BCanSeeMismachim;
    let canSee = false;
    if ((B2BOptions && B2BOptions.includes('2')) || B2BCanSeeMismachim === '1') {
      canSee = true;
    }
    this._canSeeB2BReports$.next(canSee);
  }

  public refreshParameters() {
    this.textService.refreshCustomerParameters();
    this.userService.refreshUserParams();
    this.alertService.refreshAlertsParams();
    this.creditCardService.refreshParameters();
    this.likutWarehouseService.updateParameters();

    this.truckDistributionService.init();
    this.likutService.handleLikutInit();
    this.likutScanService.init();
    this.truckLoadingService.resetTruckLoadingState();
    this.truckLoadingService.handleTruckLoadingInit();
    this.receiptsService.refreshReceiptsParameters();
    this.dohotService.resetAll();

    // Prevent side effects if these services are already "clean" or if we want to avoid redundant calls
    if (this.dohotBizoimSalesService.cleanup) this.dohotBizoimSalesService.cleanup();
    if (this.productsService.cleanup) this.productsService.cleanup();
  }

  private generateSideBarItems(
    canSeeB2B: boolean,
    isLikut: boolean,
    isWarehouse: boolean,
    isTruck: boolean,
    isB2B: boolean
  ): SideBarItem[] {
    const items: SideBarItem[] = [
      {
        name: 'לקוחות',
        icon: 'people',
        action: () => this.router.navigate(['clients']),
      },
    ];

    if (!isB2B) {
      items.push({
        name: 'דוחות',
        icon: 'assignment',
        action: () => this.router.navigate(['dohot']),
      });
    }

    if (isLikut) {
      this.addLikutItems(items);
    }

    if (isTruck) {
      this.addTruckItems(items);
    }

    return items;
  }

  private addLikutItems(items: SideBarItem[]) {
    items.push({
      name: this.textService.store.mainTasks,
      icon: 'list_alt',
      action: () => this.router.navigate(['likut', 'tasks']),
    });

    if (this.likutService.canSeeManageNotFulfilled) {
      items.push({
        name: this.textService.store.manageNotFulfilled,
        icon: 'error_outline',
        action: () => this.router.navigate(['likut', 'manage-not-fulfilled']),
      });
    }
  }

  private addTruckItems(items: SideBarItem[]) {
    if (this.truckLoadingService.canStartLoading) {
      items.push({
        name: 'העמסה',
        icon: 'local_shipping',
        action: () => this.router.navigate(['truck-loading', 'tasks']),
      });
    }

    if (this.truckLoadingService.canStartDistribution) {
      items.push({
        name: 'הפצה',
        icon: 'local_shipping',
        action: () => this.router.navigate(['truck-distribution', 'tasks']),
      });
    }
  }

  get companyLogoUrl(): string {
    return `${this.storeService.CustomerInformation?.CustImageDomain}/companylogo.jpg`;
  }
}
