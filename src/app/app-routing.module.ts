import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminComponent } from './components/admin/admin.component';
import { AdminactivComponent } from './components/adminactiv/adminactiv.component';
import { AdminbizoaazmanotComponent } from './components/admin-bizoa-azmanot/admin-bizoa-azmanot.component';
import { AdminBizoaHevraComponent } from './components/admin-bizoa-hevra/admin-bizoa-hevra.component';
import { AdminbizoateudotComponent } from './components/adminbizoateudot/adminbizoateudot.component';
import { AdmincakeComponent } from './components/admincake/admincake.component';
import { AdmindohotproductsComponent } from './components/admindohotproducts/admindohotproducts.component';
import { BizoimlekohotyearComponent } from './components/bizoimlekohotyear/bizoimlekohotyear.component';
import { ClientactivComponent } from './components/clientactiv/clientactiv.component';
import { Clientactiv2Component } from './components/clientactiv2/clientactiv2.component';
import { Clientactiv3Component } from './components/clientactiv3/clientactiv3.component';
import { ClientcardComponent } from './components/clientcard/clientcard.component';
import { ClienthovotComponent } from './components/clienthovot/clienthovot.component';
import { ClienthovoteachComponent } from './components/clienthovoteach/clienthovoteach.component';
import { ClientsComponent } from './components/clients/clients.component';
import { ClientteudotComponent } from './components/clientteudot/clientteudot.component';
import { ClientteudoteachComponent } from './components/clientteudoteach/clientteudoteach.component';
import { DailyreportComponent } from './components/dailyreport/dailyreport.component';
import { DailyReportEachComponent } from './components/daily-report-each/daily-report-each.component';
import { DohbakaraComponent } from './components/dohbakara/dohbakara.component';
import { DohmechiraComponent } from './components/dohmechira/dohmechira.component';
import { DohotComponent } from './components/dohot/dohot.component';
import { DohotBizoimComponent } from './components/dohot-bizoim/dohot-bizoim.component';
import { DohotBizoimAgentComponent } from './components/dohot-bizoim-agent/dohot-bizoim-agent.component';
import { DohotBizoimAzmanotComponent } from './components/dohot-bizoim-azmanot/dohot-bizoim-azmanot.component';
import { DohotBizoimGviaComponent } from './components/dohot-bizoim-gvia/dohot-bizoim-gvia.component';
import { DohotbizoimlekohotComponent } from './components/dohotbizoimlekohot/dohotbizoimlekohot.component';
import { DohotdinamicagentComponent } from './components/dohotdinamicagent/dohotdinamicagent.component';
import { DohotlekohotComponent } from './components/dohotlekohot/dohotlekohot.component';
import { DohotlekohotbydateComponent } from './components/dohotlekohotbydate/dohotlekohotbydate.component';
import { DohotlekohothovotComponent } from './components/dohot-lekohot-hovot/dohot-lekohot-hovot.component';
import { DohotmotzarimComponent } from './components/dohotmotzarim/dohotmotzarim.component';
import { DohotmotzarimmlayComponent } from './components/dohotmotzarimmlay/dohotmotzarimmlay.component';
import { DohotmotzarimreverseComponent } from './components/dohotmotzarimreverse/dohotmotzarimreverse.component';
import { DohotteudotComponent } from './components/dohotteudot/dohotteudot.component';
import { DohotteudoteachComponent } from './components/dohotteudoteach/dohotteudoteach.component';
import { HomeComponent } from './components/home/home.component';
import { NewHomeComponent } from './components/new-home/new-home.component';
import { LoginComponent } from './components/login/login.component';
import { MismachimComponent } from './components/mismachim/mismachim.component';
import { MismachimeachComponent } from './components/mismachimeach/mismachimeach.component';
import { MobilitydashbordComponent } from './components/mobilitydashbord/mobilitydashbord.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { ProductsComponent } from './components/products/products.component';
import { TeudaComponent } from './components/teuda/teuda.component';
import { AdminGoalsComponent } from './components/admin-goals/admin-goals.component';
import { BarcodeReaderComponent } from './components/barcode-reader/barcode-reader.component';
import { DohotbizoimyaadimComponent } from './components/dohotbizoimyaadim/dohotbizoimyaadim.component';
import { AdminUsersComponent } from './components/admin-users/admin-users.component';
import { DohotAgentCategoriesPerformanceComponent } from './components/dohot-agent-categories-performance/dohot-agent-categories-performance.component';
import { NewReceiptComponent } from './components/new-receipt/new-receipt.component';
import { HelpFormComponent } from './components/help-form/help-form.component';
import { SpecialsComponent } from './components/specials/specials.component';
import { DashboardReceiptsComponent } from './components/dashboard-receipts/dashboard-receipts.component';
import { DohotBizoimAgentDivisionComponent } from './components/dohot-bizoim-agent-division/dohot-bizoim-agent-division.component';
import { AgentSalesProductsQuantitiesDatesComponent } from './components/agent-sales-products-quantities-dates/agent-sales-products-quantities-dates.component';
import { BrandsTableComponent } from './components/brands-table/brands-table.component';
import { GroupSalesAllComponent } from './components/group-sales-all/group-sales-all.component';
import { DailyInvoicesComponent } from './components/daily-invoices/daily-invoices.component';
import { SalesVsReturnsComponent } from './components/sales-vs-returns/sales-vs-returns.component';
import { BranchesLookupComponent } from './components/branches-lookup/branches-lookup.component';
import { PasswordForBypassComponent } from './components/password-for-bypass/password-for-bypass.component';
import { AdminManageCompanyComponent } from './components/admin-manage-company/admin-manage-company.component';
import { AdminReportsCompanyComponent } from './components/admin-reports-company/admin-reports-company.component';
import { ReportTableComponent } from './components/report-table/report-table.component';
import { CanEnterPageGuard } from './Guards/can-enter-page.guard';
import { environment } from 'src/environments/environment';
import { AlertManagerComponent } from './components/alert-manager/alert-manager.component';
import { AgentGviaComponent } from './components/agent-gvia/agent-gvia.component';
import { DohotLekohotHovotByDateComponent } from './components/dohot-lekohot-hovot-by-date/dohot-lekohot-hovot-by-date.component';
import { LikutClientsComponent } from './components/likut-clients/likut-clients.component';
import { LikutTaskComponent } from './components/likut-task/likut-task.component';
import { EmptyOpenLikutGuard } from './Guards/empty-open-likut.guard';
import { LikutFinishComponent } from './components/likut-finish/likut-finish.component';
import { LikutReportsComponent } from './components/likut-reports/likut-reports.component';
import { CantExitTruckOrLikutGuard } from './Guards/cant-exit-truck-or-likut.guard';
import { DynamicReportComponent } from './components/dynamic-report/dynamic-report.component';
import { PlannedVsUnplannedComponent } from './components/planned-vs-unplanned/planned-vs-unplanned.component';
import { KanbanAssignmentComponent } from './components/kanban-assignment/kanban-assignment.component';
import { MapDistributionComponent } from './components/map-distribution/map-distribution.component';
import { CanLeavePageCustomGuard } from './Guards/can-leave-page-custom.guard';
import { DataExistsGuard } from './Guards/data-exists.guard';
import { DbStores } from './DB/db-stores.enum';
import { ReclamationTasksComponent } from './components/reclamation-tasks/reclamation-tasks.component';
import { ReclamationFinishComponent } from './components/reclamation-finish/reclamation-finish.component';
import { RALLYANCE_RECLAMATION_APP_PATH } from './services/reclamation.service';
import { YaadGviaReportComponent } from './components/yaad-gvia-report/yaad-gvia-report.component';
import { CanLeaveTeudaPageGuard } from './Guards/can-leave-teuda-page.guard';
import { LikutWarehouseReportsComponent } from './components/likut-warehouse-reports/likut-warehouse-reports.component';
import { ClientWalkOrderComponent } from './components/client-walk-order/client-walk-order.component';
import {
  TruckDistributionNavigation,
  TRUCK_DISTRIBUTION_COMPONENTS,
  TRUCK_DISTRIBUTION_ROUTES,
} from './Interfaces/truck-distribution';
import { MfaComponent } from './components/mfa/mfa.component';
import { OpenOrdersReportComponent } from './components/open-orders-report/open-orders-report.component';
import { AdminGoalsReportComponent } from './components/admin-goals-report/admin-goals-report.component';
import { TruckDistributionDriversComponent } from './components/truck-distribution-drivers/truck-distribution-drivers.component';
import { VanSalePrintsComponent } from './components/van-sale-prints/van-sale-prints.component';
import { LikutWarehouseReportsWithDatepickerComponent } from './components/likut-warehouse-reports-with-datepicker/likut-warehouse-reports-with-datepicker.component';
import { ClientGroupSalesReportComponent } from './components/client-group-sales-report/client-group-sales-report.component';
import { DohotBizoimSalesComponent } from './components/dohot-bizoim-sales/dohot-bizoim-sales.component';
import { TeudotPaginatedWithPopupComponent } from './components/teudot-paginated-with-popup/teudot-paginated-with-popup.component';
import { LikutBarcodeProductsManagementComponent } from '@components/likut-barcode-products-management/likut-barcode-products-management.component';
import { LikutBarcodeDefinitionsManagementComponent } from '@components/likut-barcode-definitions-management/likut-barcode-definitions-management.component';
import { MobilitydashbordTwoComponent } from '@components/mobilitydashbord/mobilitydashbord2.component';
import { LikutTaskSfiraComponent } from '@components/likut-task-sfira/likut-task-sfira.component';
import { LikutManageVeterinaryReportComponent } from '@components/likut-manage-veterinary-report/likut-manage-veterinary-report.component';
import { ProdForClientComponent } from '@components/prod-for-client/prod-for-client.component';
import { ProdPerOneClientComponent } from '@components/prod-for-client/prod-per-one-client/prod-per-one-client.component';
import { WarehouseComponent } from './pages/warehouse/warehouse.component';
import { ChangeWarehouseComponent } from '@components/change-warehouse/change-warehouse.component';
import { InventoryDashboardComponent } from './features/likut/components/inventory-dashboard/inventory-dashboard.component';
import { MapComponent } from './shared/components/map/map.component';
import { AssignDriverComponent } from './features/distribution/components/assign-driver/assign-driver.component';
import { ProductsPrioritizerComponent } from './features/products/components/products-prioritizer/products-prioritizer.component';

const HOST = environment.production ? 'Mobility' : 'Localhost';

const truckDistributionRoutes: Array<TruckDistributionRoutes> = [
  { path: 'clients', component: LikutClientsComponent },
  { path: 'password', component: LikutClientsComponent },
  { path: 'manage-assignment', component: LikutReportsComponent },
  { path: 'manage-not-fulfilled', component: LikutReportsComponent },
  { path: 'manage-not-fulfilled-only-agent', component: LikutReportsComponent },
  { path: 'manage-supplied', component: LikutReportsComponent },
  { path: 'manage-returns', component: LikutReportsComponent },
  { path: 'assign-users-tasks', component: KanbanAssignmentComponent },
  { path: 'distribution-map', component: MapDistributionComponent },
  { path: 'manage-drivers', component: TruckDistributionDriversComponent },
];
type TruckDistributionRoutes = {
  path: typeof TRUCK_DISTRIBUTION_ROUTES[number];
  component: typeof TRUCK_DISTRIBUTION_COMPONENTS[number];
};

const routes: Routes = [
  { path: '', component: LoginComponent },
  // a
  {
    path: 'admin',
    children: [
      { path: '', component: AdminComponent },
      { path: 'allocation-per-agent', component: ReportTableComponent },
      { path: 'manage-alerts', component: AlertManagerComponent },
      { path: 'manage-must-include-products', component: SpecialsComponent },
      { path: 'client-walk-order', component: ClientWalkOrderComponent },
      { path: 'products-prioritizer', component: ProductsPrioritizerComponent },
      { path: 'all-products-prioritizer', component: ProductsPrioritizerComponent },
    ],
    title: `${HOST} - Admin Reports`,
  },
  { path: 'admin-goals', component: AdminGoalsComponent },
  { path: 'admin-goals-report', component: AdminGoalsReportComponent },
  { path: 'admin-users', component: AdminUsersComponent },
  { path: 'admin-activ', component: AdminactivComponent },
  { path: 'activ', component: AdminactivComponent },
  {
    path: 'admin-bizoa-azmanot',
    children: [
      { path: '', component: AdminbizoaazmanotComponent },
      // { path: ':day', component: AdminbizoaazmanotComponent },
      {
        path: 'planned-vs-unplanned',
        children: [{ path: '', component: AdminbizoaazmanotComponent }],
      },
    ],
  },
  {
    path: 'admin-bizoa-sales',
    children: [
      {
        path: '',
        component: DohotBizoimSalesComponent,
        // children: [
        // ],
      },
      {
        path: ':identifier',
        component: TeudotPaginatedWithPopupComponent,
      },
    ],
  },
  {
    path: 'planned-vs-unplanned-admin',
    children: [
      { path: '', component: PlannedVsUnplannedComponent },

      // TODO is this in use?
      { path: ':day', component: PlannedVsUnplannedComponent },
    ],
  },
  { path: 'admin-bizoa-hevra', component: AdminBizoaHevraComponent },
  { path: 'admin-bizoa-teudot', component: AdminbizoateudotComponent },
  { path: 'admin-bizoa-teudot-undelivered', component: AdminbizoateudotComponent },
  { path: 'admin-cake', component: AdmincakeComponent },
  { path: 'admin-dohot-products', component: AdmindohotproductsComponent },
  { path: 'admin-manage-company', component: AdminManageCompanyComponent },
  { path: 'admin-reports-company', component: AdminReportsCompanyComponent },
  {
    path: 'agent-bizoa-sales',
    children: [
      {
        path: '',
        component: DohotBizoimSalesComponent,
        // children: [
        // ],
      },
      {
        path: ':identifier',
        component: TeudotPaginatedWithPopupComponent,
      },
    ],
  },
  { path: 'agent-gvia', component: AgentGviaComponent },

  //b
  { path: 'barcode-reader', component: BarcodeReaderComponent },
  { path: 'bizoim-lekohot-year', component: BizoimlekohotyearComponent },
  { path: 'bizoim-lekohot-year-admin', component: BizoimlekohotyearComponent },
  { path: 'branches-lookup', component: BranchesLookupComponent },

  //c
  { path: 'client-activ', component: ClientactivComponent },
  { path: 'client-activ2', component: Clientactiv2Component },
  { path: 'client-activ3', component: Clientactiv3Component },
  { path: 'client-card', component: ClientcardComponent },
  { path: 'client-hovot', component: ClienthovotComponent },
  { path: 'client-hovot-each', component: ClienthovoteachComponent },
  {
    path: 'clients',
    title: `${HOST} - Clients`,
    canActivate: [DataExistsGuard],
    data: { expectedStores: [DbStores.Clients] },
    children: [
      { path: '', component: ClientsComponent },
      { path: 'suppliers', title: `${HOST} - Supplier Clients`, component: ClientsComponent },
    ],
  },
  { path: 'client-teudot', component: ClientteudotComponent },
  { path: 'client-teudot-each', component: ClientteudoteachComponent },

  //d
  { path: 'daily-invoices', component: DailyInvoicesComponent },
  { path: 'daily-invoices-admin', component: DailyInvoicesComponent },
  { path: 'daily-report', component: DailyreportComponent },
  { path: 'daily-report-each', component: DailyReportEachComponent },
  { path: 'dashboard-receipts', component: DashboardReceiptsComponent },
  { path: 'dashboard-receipts-agent', component: DashboardReceiptsComponent },
  {
    path: 'developer-info',
    loadChildren: () =>
      import('./modules/developer/developer.module').then((m) => m.DeveloperInfoModule),
  },
  {
    path: 'dohot-agent-categories-performance',
    component: DohotAgentCategoriesPerformanceComponent,
  },
  { path: 'doh-bakara', component: DohbakaraComponent },
  { path: 'doh-mechira', component: DohmechiraComponent },
  //dohot
  { path: 'dohot', component: DohotComponent, title: `${HOST} - Reports` },
  { path: 'dohot-b2b', component: DohotComponent },
  { path: 'dohot-bizoim', component: DohotBizoimComponent },
  { path: 'dohot-bizoim-agent', component: DohotBizoimAgentComponent },
  { path: 'dohot-bizoim-agent-division', component: DohotBizoimAgentDivisionComponent },
  { path: 'dohot-bizoim-azmanot', component: DohotBizoimAzmanotComponent },
  { path: 'dohot-bizoim-azmanot-b2b-only', component: DohotBizoimAzmanotComponent },
  { path: 'dohot-bizoim-azmanot-b2b-to-agent', component: DohotBizoimAzmanotComponent },
  { path: 'dohot-bizoim-azmanot-brands', component: DohotBizoimAzmanotComponent },
  { path: 'dohot-bizoim-azmanot-reclamations', component: DohotBizoimAzmanotComponent },
  { path: 'dohot-bizoim-gvia-admin', component: DohotBizoimGviaComponent },
  { path: 'dohot-bizoim-gvia', component: DohotBizoimGviaComponent },
  { path: 'dohot-bizoim-lekohot', component: DohotbizoimlekohotComponent },
  { path: 'dohot-bizoim-yaadim', component: DohotbizoimyaadimComponent },
  { path: 'dohot-dinamic-agent', component: DohotdinamicagentComponent },
  { path: 'dohot-lekohot', component: DohotlekohotComponent },
  { path: 'dohot-lekohot-by-date', component: DohotlekohotbydateComponent },
  { path: 'dohot-lekohot-hovot', component: DohotlekohothovotComponent },
  { path: 'dohot-lekohot-hovot-admin', component: DohotlekohothovotComponent },
  { path: 'dohot-lekohot-hovot-by-date', component: DohotLekohotHovotByDateComponent },
  { path: 'dohot-lekohot-hovot-by-date-admin', component: DohotLekohotHovotByDateComponent },
  { path: 'dohot-motzarim', component: DohotmotzarimComponent },
  { path: 'dohot-motzarim-mlay', component: DohotmotzarimmlayComponent },
  { path: 'dohot-motzarim-reverse', component: DohotmotzarimreverseComponent },
  { path: 'dohot-teudot', component: DohotteudotComponent },
  { path: 'dohot-teudot-each', component: DohotteudoteachComponent },
  { path: 'dohot-teudot-undelivered', component: DohotteudotComponent },
  { path: 'dynamic-report/:report', component: DynamicReportComponent },

  //g
  {
    path: 'graph',
    loadChildren: () => import('./modules/graph/graph.module').then((m) => m.GraphModule),
  },
  { path: 'group-goals', component: AdminGoalsComponent },

  //h
  { path: 'help', component: HelpFormComponent, title: `${HOST} - Help` },
  { path: 'home', component: HomeComponent, title: `${HOST} - Home` },

  //l
  { path: 'login', component: LoginComponent },
  {
    path: 'likut',
    title: `${HOST} - Likut`,
    children: [
      {
        path: 'inventory-dashboard',
        loadComponent: () =>
          import(
            './features/likut/components/inventory-dashboard/inventory-dashboard.component'
          ).then((m) => m.InventoryDashboardComponent),
      },
      {
        path: 'search-by-product-results',
        loadComponent: () =>
          import(
            './features/likut/components/search-by-product-results/search-by-product-results.component'
          ).then((m) => m.SearchByProductResultsComponent),
      },
      {
        path: 'change-warehouse-order',
        loadComponent: () =>
          import(
            './features/likut/components/change-warehouse-order/change-warehouse-order.component'
          ).then((m) => m.ChangeWarehouseOrderComponent),
      },
      {
        path: 'change-warehouse-client',
        loadComponent: () =>
          import(
            './features/likut/components/change-warehouse-client/change-warehouse-client.component'
          ).then((m) => m.ChangeWarehouseClientComponent),
      },
      {
        path: 'warehouse',
        children: [
          {
            path: 'actions',
            loadComponent: () =>
              import('./components/likut-warehouse/likut-warehouse.component').then(
                (m) => m.LikutWarehouseComponent
              ),
          },
          { path: 'inventory-scan', component: LikutWarehouseReportsComponent },
          {
            path: 'reports',
            children: [
              { path: 'inventory', component: LikutWarehouseReportsComponent },
              {
                path: 'all-inventory',
                children: [
                  { path: '', component: LikutWarehouseReportsComponent },
                  { path: ':moveID', component: LikutWarehouseReportsComponent },
                ],
              },
              { path: 'pallet-movements', component: LikutWarehouseReportsComponent },
              {
                path: 'date-range-pallet-movement',
                component: LikutWarehouseReportsWithDatepickerComponent,
              },

              {
                path: 'manage-warehouse',
                loadComponent: () =>
                  import(
                    './components/likut-warehouse-manage-warehouses/likut-warehouse-manage-warehouses.component'
                  ).then((m) => m.LikutWarehouseManageWarehousesComponent),
              },
            ],
          },
        ],
      },
      {
        path: 'clients',
        children: [
          { path: '', component: LikutClientsComponent },
          { path: 'mekabel', component: LikutClientsComponent },
          { path: 'mekabel-returns', component: LikutClientsComponent },
          { path: 'sfira', component: LikutClientsComponent },
        ],
      },
      {
        path: 'tasks',
        children: [
          { path: '', component: LikutTaskComponent },
          { path: 'mekabel', component: LikutTaskComponent },
          { path: 'mekabel-returns', component: LikutTaskComponent },
          {
            path: 'warehouse',
            children: [
              { path: '', component: ChangeWarehouseComponent, pathMatch: 'full' },
              {
                path: 'finish',
                loadComponent: () =>
                  import(
                    './features/change-warehouse/components/warehouse-finish/warehouse-finish.component'
                  ).then((m) => m.WarehouseFinishComponent),
              },
              { path: ':moveNum', component: ChangeWarehouseComponent },
            ],
          },
        ],
        canDeactivate: [CantExitTruckOrLikutGuard],
        canActivate: [EmptyOpenLikutGuard],
      },
      {
        path: 'tasks-sfira',
        component: LikutTaskSfiraComponent,
      },
      {
        path: 'finish',
        canActivate: [EmptyOpenLikutGuard],
        children: [
          { path: '', component: LikutFinishComponent },
          { path: 'mekabel', component: LikutFinishComponent },
          { path: 'mekabel-returns', component: LikutFinishComponent },
          { path: 'sfira', component: LikutFinishComponent },
        ],
      },
      {
        path: 'manage',
        component: LikutReportsComponent,
      },
      {
        path: 'manage-part',
        component: LikutReportsComponent,
      },
      {
        path: 'assign-users-tasks',
        component: KanbanAssignmentComponent,
      },
      {
        path: 'manage-assignment',
        component: LikutReportsComponent,
      },
      {
        path: 'manage-not-fulfilled',
        component: LikutReportsComponent,
      },
      {
        path: 'manage-no-status',
        component: LikutReportsComponent,
      },
      {
        path: 'manage-veterinary',
        component: LikutManageVeterinaryReportComponent,
      },
      {
        path: 'concentrated-quantities',
        component: LikutReportsComponent,
      },
      {
        path: 'barcodes',
        children: [
          {
            path: 'manage',
            children: [
              { path: 'products', component: LikutBarcodeProductsManagementComponent },
              { path: 'definitions', component: LikutBarcodeDefinitionsManagementComponent },
            ],
          },
        ],
      },
    ],
  },

  //m
  { path: 'manage-alerts', component: AlertManagerComponent, title: `${HOST} - Alerts` },
  { path: 'mfa', component: MfaComponent, title: `${HOST} - Authenticate` },
  { path: 'mobilitydashbord', component: MobilitydashbordComponent, title: `${HOST} - Dashboard` },
  {
    path: 'mobilitydashbord2',
    component: MobilitydashbordTwoComponent,
    title: `${HOST} - Dashboard`,
  },
  { path: 'mobilitydashbord-B2B', component: MobilitydashbordComponent },
  { path: 'mobilitydashbord-B2B-autolux', component: MobilitydashbordComponent },
  {
    path: 'mobilitydashbord-likut',
    component: MobilitydashbordComponent,
    title: `${HOST} - Dashboard`,
  },
  {
    path: 'mobilitydashbord-truck-distribution-or-loading',
    component: MobilitydashbordComponent,
    title: `${HOST} - Dashboard`,
  },
  { path: 'mismachim', component: MismachimComponent },
  { path: 'mismachim-each', component: MismachimeachComponent },
  { path: 'mismachim-receipts', component: MismachimComponent },

  //n
  { path: 'new-receipt', component: NewReceiptComponent },

  //p
  { path: 'privacy', component: PrivacyComponent },
  {
    path: 'products',
    component: ProductsComponent,
    canActivate: [CanEnterPageGuard, DataExistsGuard],
    data: { expectedStores: [DbStores.Products] },
    title: `${HOST} - Products`,
  },
  {
    path: 'catalog',
    loadComponent: () =>
      import('./features/catalog/product-grid/product-grid.component').then(
        (m) => m.ProductGridComponent
      ),
    title: `${HOST} - Items Catalog`,
  },

  //r
  {
    path: RALLYANCE_RECLAMATION_APP_PATH,
    title: `${HOST} - Rallyance-Reclamation`,
    children: [
      { path: 'tasks', component: ReclamationTasksComponent },
      {
        path: 'finish',
        component: ReclamationFinishComponent,
      },
    ],
  },
  {
    path: 'reports',
    children: [
      {
        path: 'agent-sales-products-quantities',
        component: AgentSalesProductsQuantitiesDatesComponent,
      },
      {
        path: 'agent-sales-products-quantities-admin',
        component: AgentSalesProductsQuantitiesDatesComponent,
      },
      {
        path: 'agent-sales-orders-quantities',
        component: AgentSalesProductsQuantitiesDatesComponent,
      },
      {
        path: 'agent-sales-orders-quantities-admin',
        component: AgentSalesProductsQuantitiesDatesComponent,
      },
      {
        path: 'concentrated-agent-sales-products-quantities-admin',
        component: AgentSalesProductsQuantitiesDatesComponent,
      },
      { path: 'brands', component: BrandsTableComponent },
      { path: 'brands-admin', component: BrandsTableComponent },
      { path: 'group-sales', component: GroupSalesAllComponent },
      { path: 'group-sales-admin', component: GroupSalesAllComponent },
      { path: 'open-orders', component: OpenOrdersReportComponent },
      { path: 'open-orders-admin', component: OpenOrdersReportComponent },
      { path: 'sales-vs-returns', component: SalesVsReturnsComponent },
      { path: 'yaad-gvia-agent', component: YaadGviaReportComponent },
      { path: 'yaad-gvia-admin', component: YaadGviaReportComponent },
      {
        path: 'client-groups-sales',
        component: ClientGroupSalesReportComponent,
      },
    ],
  },

  //s
  { path: 'specials', component: SpecialsComponent },

  //t
  { path: 'temporary-password', component: PasswordForBypassComponent },
  { path: 'tests', component: BarcodeReaderComponent },
  {
    path: 'teuda',
    component: TeudaComponent,
    canActivate: [CanEnterPageGuard],
    canDeactivate: [CanLeaveTeudaPageGuard],
    title: `${HOST} - Teuda`,
  },
  {
    path: 'teudot-for-confirm',
    children: [
      { path: '', component: DohotBizoimAzmanotComponent },
      { path: 'admin', component: MobilitydashbordComponent },
    ],
  },
  {
    path: 'truck-distribution',
    title: `${HOST} - Truck Distribution`,
    children: [
      {
        path: 'tasks',
        component: LikutTaskComponent,
        canDeactivate: [CantExitTruckOrLikutGuard],
        canActivate: [EmptyOpenLikutGuard],
      },
      {
        path: 'finish',
        component: LikutFinishComponent,
        canActivate: [EmptyOpenLikutGuard],
        canDeactivate: [CanLeavePageCustomGuard],
      },
      {
        path: 'assign-drivers',
        loadComponent: () =>
          import('./features/distribution/components/assign-driver/assign-driver.component').then(
            (m) => m.AssignDriverComponent
          ),
      },
      ...truckDistributionRoutes,
    ],
  },
  {
    path: 'truck-loading',
    title: `${HOST} - Truck Loading`,
    children: [
      { path: 'clients', component: LikutClientsComponent },
      { path: 'password', component: LikutClientsComponent },
      {
        path: 'tasks',
        component: LikutTaskComponent,
        canDeactivate: [CantExitTruckOrLikutGuard],
        canActivate: [EmptyOpenLikutGuard],
      },
      {
        path: 'finish',
        component: LikutFinishComponent,
        canActivate: [EmptyOpenLikutGuard],
      },
      {
        path: 'manage-assignment',
        component: LikutReportsComponent,
      },
      {
        path: 'assign-users-tasks',
        component: KanbanAssignmentComponent,
      },
    ],
  },

  //v
  {
    path: 'van-sale-prints',
    component: VanSalePrintsComponent,
  },

  {
    path: 'prod-for-client',
    component: ProdForClientComponent,
  },

  {
    path: 'prod-per-one-client/:clientId',
    component: ProdPerOneClientComponent,
  },

  {
    path: 'nadav',
    component: NewHomeComponent,
  },

  //*
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
