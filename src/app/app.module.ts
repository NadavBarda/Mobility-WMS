import { BrowserModule, HammerModule } from '@angular/platform-browser';
import { LOCALE_ID, NgModule } from '@angular/core';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { ClientcardComponent } from './components/clientcard/clientcard.component';
import { ClientsComponent } from './components/clients/clients.component';
import { ClienthovotComponent } from './components/clienthovot/clienthovot.component';
import { ClientteudotComponent } from './components/clientteudot/clientteudot.component';
import { ProductsComponent } from './components/products/products.component';
import { ProductInfoDialogComponent } from './components/products/product-info-dialog.component';
import { TeudaComponent } from './components/teuda/teuda.component';
import { ClientteudoteachComponent } from './components/clientteudoteach/clientteudoteach.component';
import { ClienthovoteachComponent } from './components/clienthovoteach/clienthovoteach.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DohotComponent } from './components/dohot/dohot.component';
import { MobilitydashbordComponent } from './components/mobilitydashbord/mobilitydashbord.component';
import { MobilitydashbordTwoComponent } from './components/mobilitydashbord/mobilitydashbord2.component';
import { DailyreportComponent } from './components/dailyreport/dailyreport.component';
import { DailyReportEachComponent } from './components/daily-report-each/daily-report-each.component';
import { DohotteudotComponent } from './components/dohotteudot/dohotteudot.component';
import { DohotteudoteachComponent } from './components/dohotteudoteach/dohotteudoteach.component';
import { DohotmotzarimComponent } from './components/dohotmotzarim/dohotmotzarim.component';
import { DohotmotzarimmlayComponent } from './components/dohotmotzarimmlay/dohotmotzarimmlay.component';
import { DohotlekohotComponent } from './components/dohotlekohot/dohotlekohot.component';
import { DohotlekohothovotComponent } from './components/dohot-lekohot-hovot/dohot-lekohot-hovot.component';
import { GraphComponent } from './components/graph/graph.component';
import { DohotBizoimComponent } from './components/dohot-bizoim/dohot-bizoim.component';
import { DohotBizoimAgentComponent } from './components/dohot-bizoim-agent/dohot-bizoim-agent.component';
import { DohotbizoimlekohotComponent } from './components/dohotbizoimlekohot/dohotbizoimlekohot.component';
import { AdminComponent } from './components/admin/admin.component';
import { AdminbizoateudotComponent } from './components/adminbizoateudot/adminbizoateudot.component';
import { AdminBizoaHevraComponent } from './components/admin-bizoa-hevra/admin-bizoa-hevra.component';
import { DohbakaraComponent } from './components/dohbakara/dohbakara.component';
import { DohmechiraComponent } from './components/dohmechira/dohmechira.component';
import { DohotBizoimGviaComponent } from './components/dohot-bizoim-gvia/dohot-bizoim-gvia.component';
import { DohotBizoimAzmanotComponent } from './components/dohot-bizoim-azmanot/dohot-bizoim-azmanot.component';
import { AdminbizoaazmanotComponent } from './components/admin-bizoa-azmanot/admin-bizoa-azmanot.component';
import { AdmindohotproductsComponent } from './components/admindohotproducts/admindohotproducts.component';
// import { AdmincakeComponent } from './components/admincake/admincake.component';
import { ClientactivComponent } from './components/clientactiv/clientactiv.component';
import { AdminactivComponent } from './components/adminactiv/adminactiv.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DohotlekohotbydateComponent } from './components/dohotlekohotbydate/dohotlekohotbydate.component';
import { BizoimlekohotyearComponent } from './components/bizoimlekohotyear/bizoimlekohotyear.component';
import { MismachimComponent } from './components/mismachim/mismachim.component';
import { MismachimeachComponent } from './components/mismachimeach/mismachimeach.component';
import { DohotdinamicagentComponent } from './components/dohotdinamicagent/dohotdinamicagent.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { Clientactiv2Component } from './components/clientactiv2/clientactiv2.component';
import { DohotmotzarimreverseComponent } from './components/dohotmotzarimreverse/dohotmotzarimreverse.component';
import { Clientactiv3Component } from './components/clientactiv3/clientactiv3.component';
import { UnformatPhoneNumberPipe } from './Pipes/unformat-phone-number.pipe';
import { FallbacksrcDirective } from './Directives/img-fallback.directive';
import { AdminGoalsComponent } from './components/admin-goals/admin-goals.component';
import { ServiceWorkerModule } from '@angular/service-worker';
import { environment } from '../environments/environment';
// import {MatCheckboxModule} from '@angular/material/checkbox';
import { BarcodeReaderComponent } from './components/barcode-reader/barcode-reader.component';
// import PdfJsViewerModule from 'ng2-pdfjs-viewer';

import { DohotbizoimyaadimComponent } from './components/dohotbizoimyaadim/dohotbizoimyaadim.component';
import { AdminUsersComponent } from './components/admin-users/admin-users.component';
import { GetBorderColorDirective } from './Directives/get-border-color.directive';
import { GetRemarkHeaderPipe } from './Pipes/get-remark-header.pipe';
import { DohotAgentCategoriesPerformanceComponent } from './components/dohot-agent-categories-performance/dohot-agent-categories-performance.component';
import { SetCardStyleDirective } from './Directives/set-card-style.directive';
import { ToMatrixPipe } from './Pipes/to-matrix.pipe';
import { DetermineInputTypePipe } from './Pipes/determine-input-type.pipe';
import { ReturnTimeFormattedPipe } from './Pipes/return-time-formatted.pipe';
import { GetBackgroundDirective } from './Directives/get-background.directive';
import { MenuButtonComponent } from './components/menu-button/menu-button.component';
import { NewReceiptComponent } from './components/new-receipt/new-receipt.component';
import { ShouldStockShowPipe } from './Pipes/should-stock-show.pipe';
import { SetViewPipe } from './Pipes/set-view.pipe';
import { ShekelsPipe } from './Pipes/shekels.pipe';

import { ToNormalNumberPipe } from './Pipes/to-normal-number.pipe';
import { HelpFormComponent } from './components/help-form/help-form.component';
import { GetNewReceiptScreenTitlePipe } from './Pipes/get-new-receipt-screen-title.pipe';
import { DisplayAmountLeftToPayPipe } from './Pipes/display-amount-left-to-pay.pipe';
import { StockFlagComponent } from './components/stock-flag/stock-flag.component';
import { SpecialsComponent } from './components/specials/specials.component';
import { GetBonusNumberPipe } from './Pipes/get-bonus-number.pipe';
import { EncodeURIPipe } from './Pipes/encode-uri.pipe';
import { ShouldCheckboxBeMarkedPipe } from './Pipes/should-checkbox-be-marked.pipe';
import { DashboardReceiptsComponent } from './components/dashboard-receipts/dashboard-receipts.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { GetTeudaStatusPipe } from './Pipes/get-teuda-status.pipe';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ReceiptTypePipe } from './Pipes/receipt-type.pipe';
import { DohotBizoimAgentDivisionComponent } from './components/dohot-bizoim-agent-division/dohot-bizoim-agent-division.component';
import { AgentSalesProductsQuantitiesDatesComponent } from './components/agent-sales-products-quantities-dates/agent-sales-products-quantities-dates.component';
import { DateAdapter, MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { BrandsTableComponent } from './components/brands-table/brands-table.component';
import { GroupSalesAllComponent } from './components/group-sales-all/group-sales-all.component';
import { LoadingInterceptor } from './Interceptors/http-interceptor.interceptor';
import { ShowProductPipe } from './Pipes/show-product.pipe';
import { DailyInvoicesComponent } from './components/daily-invoices/daily-invoices.component';
import { SalesVsReturnsComponent } from './components/sales-vs-returns/sales-vs-returns.component';
import { BranchesLookupComponent } from './components/branches-lookup/branches-lookup.component';
import { OrderWithoutSpecialPipe } from './Pipes/order-without-special.pipe';
import { PasswordForBypassComponent } from './components/password-for-bypass/password-for-bypass.component';
import { SpecialInfoDialogComponent } from './components/specials/special-dialog.component';
import { AdminManageCompanyComponent } from './components/admin-manage-company/admin-manage-company.component';
import { AdminReportsCompanyComponent } from './components/admin-reports-company/admin-reports-company.component';
import { FilterArrayPipe } from './Pipes/filter-array.pipe';
import { BaseComponent } from './components/base-component/base.component';
import { ReportTableComponent } from './components/report-table/report-table.component';
import { AlertManagerComponent } from './components/alert-manager/alert-manager.component';
import { AgentGviaComponent } from './components/agent-gvia/agent-gvia.component';
import { DebtParameterPipe } from './Pipes/debt-parameter.pipe';
import { SharedModule } from './modules/shared/shared.module';
import { DohotLekohotHovotByDateComponent } from './components/dohot-lekohot-hovot-by-date/dohot-lekohot-hovot-by-date.component';
import { LoadingComponent } from './components/loading/loading.component';
import { IsAlertActivePipe } from './Pipes/is-alert-active.pipe';
import { AlertDialogComponent } from './components/alert-dialog/alert-dialog.component';
import { LikutClientsComponent } from './components/likut-clients/likut-clients.component';
import { TaskTextPipe } from './Pipes/task-text.pipe';
import { LikutTaskComponent } from './components/likut-task/likut-task.component';
import { LikutFinishComponent } from './components/likut-finish/likut-finish.component';
import { LikutReportsComponent } from './components/likut-reports/likut-reports.component';
import { GetImageNameFromPipe } from './Pipes/get-image-name-from.pipe';
import { DynamicReportComponent } from './components/dynamic-report/dynamic-report.component';
import { CookieModule } from 'ngx-cookie';
import { ExcelButtonComponent } from './components/excel-button/excel-button.component';
import { PlannedVsUnplannedComponent } from './components/planned-vs-unplanned/planned-vs-unplanned.component';
import { VisitStatusTextPipe } from './Pipes/visit-status-text.pipe';
import { AreQuantitiesDifferentPipe } from './Pipes/are-quantities-different.pipe';
import { GetTextColorDirective } from './Directives/get-text-color.directive';
import { DatePipe } from './Pipes/date.pipe';
import { TapDirective } from './Directives/tap.directive';
import { SearchPreferenceComponent } from './components/search-preference/search-preference.component';
import { KanbanAssignmentComponent } from './components/kanban-assignment/kanban-assignment.component';
import { KanbanAssignmentPopupComponent } from './components/kanban-assignment/kanban-assignment-popup/kanban-assignment-popup.component';
import { TaskAssignmentExtraDisplayPipe } from './Pipes/task-assignment-extra-display.pipe';
import { MobilitydashbordFilterBoxComponent } from './components/mobilitydashbord/mobilitydashbord-filter-box/mobilitydashbord-filter-box.component';
import { MobilitydashbordTableHeaderComponent } from './components/mobilitydashbord/mobilitydashbord-table-header/mobilitydashbord-table-header.component';
import { MapDistributionComponent } from './components/map-distribution/map-distribution.component';
import { MapDistributionPopupComponent } from './components/map-distribution/map-distribution-popup/map-distribution-popup.component';
import { CanvasPopupComponent } from './components/canvas-popup/canvas-popup.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { TaskSendingStatusPipe } from './Pipes/task-sending-status.pipe';
import { AddItemExtraToNamePipe } from './Pipes/add-item-extra-to-name.pipe';
import { WeightTypeTextPipe } from './Pipes/weight-type-text.pipe';
import { WeightTypeDisplayPipe } from './Pipes/weight-type-display.pipe';
import { TaskTextVisibilityPipe } from './Pipes/task-text-visibility.pipe';
import { FitHeightToContentDirective } from './Directives/fit-height-to-content.directive';
import { LikutClientsWarehouseDialogComponent } from './components/likut-clients/likut-clients-warehouse-dialog.component';
import { CreditCardPaymentComponent } from './components/credit-card-payment/credit-card-payment.component';
import { MaskedInputComponent } from './components/masked-input/masked-input.component';
import { DecideBarcodePipe } from './Pipes/decide-barcode.pipe';
import { ErrorMessageWithTruckGifComponent } from './components/error-message-with-truck-gif/error-message-with-truck-gif.component';
import { ReclamationPopupContentComponent } from './components/reclamation-popup-content/reclamation-popup-content.component';
import { PodProductStatusPipe } from './Pipes/pod-product-status.pipe';
import { ReclamationTasksComponent } from './components/reclamation-tasks/reclamation-tasks.component';
import { ReclamationFinishComponent } from './components/reclamation-finish/reclamation-finish.component';
import { YaadGviaReportComponent } from './components/yaad-gvia-report/yaad-gvia-report.component';
import { IsB2BSpecialProductPipe } from './Pipes/is-hatam.pipe';
import { CustomSvgComponent } from './components/svg/custom-svg.component';
import { ReportDashboardItemComponent } from './components/report-dashboard-item/report-dashboard-item.component';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { SetTextColorToFitBackgroundContrastDirective } from './Directives/set-text-color-to-fit-background-contrast.directive';
import { SliderToggleComponent } from './components/slider-toggle/slider-toggle.component';
import { SearchInputComponent } from './components/search-input/search-input.component';
import { DohotBizoimAzmanotTableDataComponent } from './components/dohot-bizoim-azmanot/dohot-bizoim-azmanot-table-data.component';
import { AreNumbersDifferentPipe } from './Pipes/are-numbers-different.pipe';
import { LikutTaskScanHistoryComponent } from './components/likut-task/likut-task-scan-history/likut-task-scan-history.component';
import { PrintButtonComponent } from './components/print-button/print-button.component';
import { MivzaPopupComponent } from './components/products/mivza-popup/mivza-popup.component';
import { LikutWarehouseComponent } from './components/likut-warehouse/likut-warehouse.component';
import { LikutWarehouseDialogComponent } from './components/likut-warehouse/likut-warehouse-dialog.component';
import { LikutWarehouseReportsComponent } from './components/likut-warehouse-reports/likut-warehouse-reports.component';
import { ButtonTextPipe } from './Pipes/button-text.pipe';
import { ClientWalkOrderComponent } from './components/client-walk-order/client-walk-order.component';
import { ClientWalkDialogComponent } from './components/client-walk-order/dialog/dialog.component';
import { CustImagePipe } from './Pipes/cust-image.pipe';
import { CountToTextPipe } from './Pipes/count-to-text.pipe';
import { KanbanAssignmentNewTaskPopupComponent } from './components/kanban-assignment/kanban-assignment-new-task-popup/kanban-assignment-new-task-popup.component';
import { ButtonComponent } from './components/button/button.component';
import { MfaComponent } from './components/mfa/mfa.component';
import { ClientExtraDataComponent } from './components/clientcard/client-extra-data/client-extra-data.component';
import { OpenOrdersReportComponent } from './components/open-orders-report/open-orders-report.component';
import { ProfitToColorPipe } from './Pipes/profit-to-color.pipe';
import { MobilityCustomSelectComponent } from './components/mobility-custom-select/mobility-custom-select.component';
import { AdminGoalsReportComponent } from './components/admin-goals-report/admin-goals-report.component';
import { TruckDistributionDriversComponent } from './components/truck-distribution-drivers/truck-distribution-drivers.component';
import { AdminToHebrewNamePipe } from './Pipes/admin-to-hebrew-name.pipe';
import { TruckDistributionDriversPopupComponent } from './components/truck-distribution-drivers/truck-distribution-drivers-popup/truck-distribution-drivers-popup.component';
import { SignatureComponent } from './components/teuda/signature/signature.component';
import { OpenObligoPipe } from './Pipes/open-obligo.pipe';
import { VanSalePrintsComponent } from './components/van-sale-prints/van-sale-prints.component';
import { ReclamationFinishImageContainerComponent } from './components/reclamation-finish/reclamation-finish-image-container/reclamation-finish-image-container.component';
import { ReclamationFinishImageUploadComponent } from './components/reclamation-finish/reclamation-finish-image-container/reclamation-finish-image-upload/reclamation-finish-image-upload.component';
import { LocaleService } from './services/locale.service';
import { LikutWarehouseReportsWithDatepickerComponent } from './components/likut-warehouse-reports-with-datepicker/likut-warehouse-reports-with-datepicker.component';
import { TrendArrowComponent } from './components/trend-arrow/trend-arrow.component';
import { ClientGroupSalesReportComponent } from './components/client-group-sales-report/client-group-sales-report.component';
import { TabulatorTableComponent } from './components/tabulator-table/tabulator-table.component';
import { DohotBizoimSalesComponent } from './components/dohot-bizoim-sales/dohot-bizoim-sales.component';
import { TeudotPaginatedWithPopupComponent } from './components/teudot-paginated-with-popup/teudot-paginated-with-popup.component';
import { LikutScanPipe } from './Pipes/likut-scan.pipe';
import { IsMismachimDocTypePipe } from './Pipes/is-mismachim-doc-type.pipe';
import { TeudaServiceCallComponent } from './components/teuda-service-call/teuda-service-call.component';
import { MobilityImageContainerComponent } from './components/mobility-image-container/mobility-image-container.component';
import { MobilityImageUploadComponent } from './components/mobility-image-container/mobility-image-upload/mobility-image-upload.component';
import { LikutBarcodeProductsManagementComponent } from './components/likut-barcode-products-management/likut-barcode-products-management.component';
import { LikutBarcodeDefinitionsManagementComponent } from './components/likut-barcode-definitions-management/likut-barcode-definitions-management.component';
import { LikutTaskManuallyAddScanComponent } from './components/likut-task/likut-task-manually-add-scan/likut-task-manually-add-scan.component';
import { MobilityCalculatorComponent } from './components/mobility-calculator/mobility-calculator.component';
import { NewReceiptImageComponent } from './components/new-receipt/new-receipt-image/new-receipt-image.component';
import { MobilitydashbordMapPopupComponent } from './components/mobilitydashbord/mobilitydashbord-map-popup/mobilitydashbord-map-popup.component';
import { LikutTaskChooseScanToAddComponent } from './components/likut-task/likut-task-choose-scan-to-add/likut-task-choose-scan-to-add.component';
import { ProfitCalcPipe } from './Pipes/profit-calc.pipe';
import { LikutTaskSfiraComponent } from './components/likut-task-sfira/likut-task-sfira.component';
import { KanbanDeleteAssignmentPopupComponent } from './components/kanban-assignment/kanban-assignment-popup/kanban-delete-assignment-popup/kanban-delete-assignment-popup.component';
import { LikutManageVeterinaryReportComponent } from './components/likut-manage-veterinary-report/likut-manage-veterinary-report.component';
import { VetstatusTextPipe } from './Pipes/vetstatus-text.pipe';
import { ScanDialogComponent } from './components/scan-dialog/scan-dialog.component';
import { ChangeAgentPopupComponent } from './components/likut-reports/change-agent-popup/change-agent-popup.component';
import { EditTokefDialogComponent } from './components/likut-task/likut-task-scan-history/edit-tokef-dialog/edit-tokef-dialog.component';
import { ProdForClientComponent } from './components/prod-for-client/prod-for-client.component';
import { ProdPerOneClientComponent } from './components/prod-for-client/prod-per-one-client/prod-per-one-client.component';
import { ChangeWarehouseComponent } from '@components/change-warehouse/change-warehouse.component';
import { SidebarComponent } from '@components/sidebar/sidebar.component';
import { ProductListItemComponent } from './components/likut/product-list-item/product-list-item.component';
import { OrderHeaderComponent } from './components/likut/order-header/order-header.component';
import { ProductSearchPopupComponent } from './components/likut/product-search-popup/product-search-popup.component';
import { WarehouseFinishComponent } from './features/change-warehouse/components/warehouse-finish/warehouse-finish.component';
import { ChangeWarehouseHeaderComponent } from '@components/change-warehouse/change-warehouse-header/change-warehouse-header.component';
import { LikutCompletionPopupComponent } from './components/likut-task/likut-completion-popup/likut-completion-popup.component';
import { Galleryv2Component } from './shared/components/galleryv2/galleryv2.component';
import { MapComponent } from 'src/app/shared/components/map/map.component';
import { NewHomeComponent } from './components/new-home/new-home.component';
import { SideBarComponent } from './shared/components/side-bar/side-bar.component';
import { NgxIndexedDBModule } from 'ngx-indexed-db';
import { dbConfig } from './DB/ngx-db.config';
import { OfflineImagePipe } from './Pipes/offline-image.pipe';
import { EmailShirionPopupComponent } from './components/email-shirion-popup/email-shirion-popup.component';
import { StockPopupComponent } from './components/stock-popup/stock-popup.component';
import { AlertDialogImageComponent } from './components/alert-dialog-image/alert-dialog-image.component';
import { PodToAgentComponent } from './features/distribution/pod-to-agent/components/pod-to-agent/pod-to-agent.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HomeComponent,
    ClientcardComponent,
    ClientsComponent,
    ClienthovotComponent,
    ClientteudotComponent,
    ProductsComponent,
    TeudaComponent,
    ClientteudoteachComponent,
    ClienthovoteachComponent,
    DohotComponent,
    MobilitydashbordComponent,
    MobilitydashbordTwoComponent,
    DailyreportComponent,
    DailyReportEachComponent,
    DohotteudotComponent,
    DohotteudoteachComponent,
    DohotmotzarimComponent,
    DohotmotzarimmlayComponent,
    DohotlekohotComponent,
    DohotlekohothovotComponent,
    DohotBizoimComponent,
    DohotBizoimAgentComponent,
    DohotbizoimlekohotComponent,
    AdminComponent,
    AdminbizoateudotComponent,
    AdminBizoaHevraComponent,
    DohbakaraComponent,
    DohmechiraComponent,
    DohotBizoimGviaComponent,
    DohotBizoimAzmanotComponent,
    AdminbizoaazmanotComponent,
    AdmindohotproductsComponent,
    // AdmincakeComponent,
    ClientactivComponent,
    AdminactivComponent,
    DohotlekohotbydateComponent,
    BizoimlekohotyearComponent,
    MismachimComponent,
    DohotdinamicagentComponent,
    PrivacyComponent,
    Clientactiv2Component,
    DohotmotzarimreverseComponent,
    Clientactiv3Component,
    UnformatPhoneNumberPipe,
    FallbacksrcDirective,
    AdminGoalsComponent,
    BarcodeReaderComponent,
    DohotbizoimyaadimComponent,
    AdminUsersComponent,
    GetBorderColorDirective,
    GetRemarkHeaderPipe,
    DohotAgentCategoriesPerformanceComponent,
    SetCardStyleDirective,
    ToMatrixPipe,
    DetermineInputTypePipe,
    ReturnTimeFormattedPipe,
    GetBackgroundDirective,
    // MenuButtonComponent,
    NewReceiptComponent,
    ShouldStockShowPipe,
    SetViewPipe,
    ShekelsPipe,
    ToNormalNumberPipe,
    HelpFormComponent,
    GetNewReceiptScreenTitlePipe,
    DisplayAmountLeftToPayPipe,
    StockFlagComponent,
    SpecialsComponent,
    GetBonusNumberPipe,
    EncodeURIPipe,
    ShouldCheckboxBeMarkedPipe,
    DashboardReceiptsComponent,
    GetTeudaStatusPipe,
    ProductInfoDialogComponent,
    ReceiptTypePipe,
    DohotBizoimAgentDivisionComponent,
    AgentSalesProductsQuantitiesDatesComponent,
    BrandsTableComponent,
    GroupSalesAllComponent,
    ShowProductPipe,
    DailyInvoicesComponent,
    SalesVsReturnsComponent,
    BranchesLookupComponent,
    OrderWithoutSpecialPipe,
    SpecialInfoDialogComponent,
    PasswordForBypassComponent,
    AdminManageCompanyComponent,
    AdminReportsCompanyComponent,
    FilterArrayPipe,
    BaseComponent,
    ReportTableComponent,
    AlertManagerComponent,
    AgentGviaComponent,
    DebtParameterPipe,
    DohotLekohotHovotByDateComponent,
    LoadingComponent,
    IsAlertActivePipe,
    AlertDialogComponent,
    LikutClientsComponent,
    TaskTextPipe,
    LikutTaskComponent,
    LikutFinishComponent,
    LikutReportsComponent,
    GetImageNameFromPipe,
    DynamicReportComponent,
    ExcelButtonComponent,
    PlannedVsUnplannedComponent,
    VisitStatusTextPipe,
    AreQuantitiesDifferentPipe,
    GetTextColorDirective,
    DatePipe,
    TapDirective,
    SearchPreferenceComponent,
    KanbanAssignmentComponent,
    KanbanAssignmentPopupComponent,
    TaskAssignmentExtraDisplayPipe,
    MobilitydashbordFilterBoxComponent,
    MobilitydashbordTableHeaderComponent,
    MapDistributionComponent,
    MapDistributionPopupComponent,
    TaskSendingStatusPipe,
    AddItemExtraToNamePipe,
    WeightTypeTextPipe,
    WeightTypeDisplayPipe,
    TaskTextVisibilityPipe,
    FitHeightToContentDirective,
    LikutClientsWarehouseDialogComponent,
    CreditCardPaymentComponent,
    MaskedInputComponent,
    DecideBarcodePipe,
    ErrorMessageWithTruckGifComponent,
    ReclamationPopupContentComponent,
    PodProductStatusPipe,
    ReclamationTasksComponent,
    ReclamationFinishComponent,
    YaadGviaReportComponent,
    IsB2BSpecialProductPipe,
    CustomSvgComponent,
    ReportDashboardItemComponent,
    SetTextColorToFitBackgroundContrastDirective,
    SliderToggleComponent,
    DohotBizoimAzmanotTableDataComponent,
    AreNumbersDifferentPipe,
    LikutTaskScanHistoryComponent,
    PrintButtonComponent,
    MivzaPopupComponent,
    // LikutWarehouseComponent,
    LikutWarehouseDialogComponent,
    LikutWarehouseReportsComponent,
    ButtonTextPipe,
    ClientWalkOrderComponent,
    ClientWalkDialogComponent,
    CountToTextPipe,
    KanbanAssignmentNewTaskPopupComponent,
    ButtonComponent,
    MfaComponent,
    ClientExtraDataComponent,
    OpenOrdersReportComponent,
    ProfitToColorPipe,
    MobilityCustomSelectComponent,
    AdminGoalsReportComponent,
    TruckDistributionDriversComponent,
    AdminToHebrewNamePipe,
    TruckDistributionDriversPopupComponent,
    SignatureComponent,
    OpenObligoPipe,
    VanSalePrintsComponent,
    ReclamationFinishImageContainerComponent,
    ReclamationFinishImageUploadComponent,
    LikutWarehouseReportsWithDatepickerComponent,
    TrendArrowComponent,
    ClientGroupSalesReportComponent,
    TabulatorTableComponent,
    DohotBizoimSalesComponent,
    TeudotPaginatedWithPopupComponent,
    LikutScanPipe,
    IsMismachimDocTypePipe,
    TeudaServiceCallComponent,
    MobilityImageContainerComponent,
    MobilityImageUploadComponent,
    LikutBarcodeProductsManagementComponent,
    LikutBarcodeDefinitionsManagementComponent,
    LikutTaskManuallyAddScanComponent,
    MobilityCalculatorComponent,
    NewReceiptImageComponent,
    MobilitydashbordMapPopupComponent,
    LikutTaskChooseScanToAddComponent,
    ProfitCalcPipe,
    LikutTaskSfiraComponent,
    KanbanDeleteAssignmentPopupComponent,
    LikutManageVeterinaryReportComponent,
    VetstatusTextPipe,
    ScanDialogComponent,
    ChangeAgentPopupComponent,
    EditTokefDialogComponent,
    ProdForClientComponent,
    ProdPerOneClientComponent,
    ChangeWarehouseComponent,
    SidebarComponent,
    ProductListItemComponent,
    OrderHeaderComponent,
    ProductSearchPopupComponent,
    OfflineImagePipe,
    AlertDialogImageComponent,
  ],
  imports: [
    EmailShirionPopupComponent,
    BrowserModule,
    HammerModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    BrowserAnimationsModule,
    ScrollingModule,
    NgxSkeletonLoaderModule,
    // MatCheckboxModule,
    // PdfJsViewerModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
      // Register the ServiceWorker as soon as the application is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000',
    }),
    NgMultiSelectDropDownModule,
    MatNativeDateModule,
    SharedModule,
    CookieModule.withOptions(),
    CanvasPopupComponent,
    PdfViewerModule,
    NgxMaterialTimepickerModule.setOpts('he-IL'),
    MenuButtonComponent,
    WarehouseFinishComponent,
    ChangeWarehouseHeaderComponent,
    LikutCompletionPopupComponent,
    Galleryv2Component,
    MapComponent,
    SideBarComponent,
    NgxIndexedDBModule.forRoot(dbConfig),
    StockPopupComponent,
    PodToAgentComponent,
    MismachimeachComponent,
    SearchInputComponent,
    CustImagePipe,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoadingInterceptor,
      multi: true,
    },
    {
      provide: MAT_DATE_LOCALE,
      useFactory: (localeService: LocaleService) => localeService.getLocale(),
      deps: [LocaleService],
    },
  ],
  bootstrap: [AppComponent],
  exports: [CustImagePipe],
})
export class AppModule {}
