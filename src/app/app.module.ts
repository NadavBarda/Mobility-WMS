import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule, HammerModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ClientcardComponent } from './components/clientcard/clientcard.component';
import { ClientsComponent } from './components/clients/clients.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { MobilitydashbordComponent } from './components/mobilitydashbord/mobilitydashbord.component';
import { ProductInfoDialogComponent } from './components/products/product-info-dialog.component';
import { ProductsComponent } from './components/products/products.component';
import { TeudaComponent } from './components/teuda/teuda.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ServiceWorkerModule } from '@angular/service-worker';
import { environment } from '../environments/environment';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { FallbacksrcDirective } from './Directives/img-fallback.directive';
import { UnformatPhoneNumberPipe } from './Pipes/unformat-phone-number.pipe';
import { MenuButtonComponent } from './components/menu-button/menu-button.component';
import { GetBackgroundDirective } from './Directives/get-background.directive';
import { GetBorderColorDirective } from './Directives/get-border-color.directive';
import { SetCardStyleDirective } from './Directives/set-card-style.directive';
import { DetermineInputTypePipe } from './Pipes/determine-input-type.pipe';
import { GetRemarkHeaderPipe } from './Pipes/get-remark-header.pipe';
import { ReturnTimeFormattedPipe } from './Pipes/return-time-formatted.pipe';
import { SetViewPipe } from './Pipes/set-view.pipe';
import { ShekelsPipe } from './Pipes/shekels.pipe';
import { ShouldStockShowPipe } from './Pipes/should-stock-show.pipe';
import { ToMatrixPipe } from './Pipes/to-matrix.pipe';
import { MatNativeDateModule } from '@angular/material/core';
import { CookieModule } from 'ngx-cookie';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { AlertDialogComponent } from './components/alert-dialog/alert-dialog.component';
import { BaseComponent } from './components/base-component/base.component';
import { ErrorMessageWithTruckGifComponent } from './components/error-message-with-truck-gif/error-message-with-truck-gif.component';
import { ExcelButtonComponent } from './components/excel-button/excel-button.component';
import { HelpFormComponent } from './components/help-form/help-form.component';
import { LoadingComponent } from './components/loading/loading.component';
import { MaskedInputComponent } from './components/masked-input/masked-input.component';
import { MobilitydashbordFilterBoxComponent } from './components/mobilitydashbord/mobilitydashbord-filter-box/mobilitydashbord-filter-box.component';
import { MobilitydashbordTableHeaderComponent } from './components/mobilitydashbord/mobilitydashbord-table-header/mobilitydashbord-table-header.component';
import { PasswordForBypassComponent } from './components/password-for-bypass/password-for-bypass.component';
import { MivzaPopupComponent } from './components/products/mivza-popup/mivza-popup.component';
import { ReportDashboardItemComponent } from './components/report-dashboard-item/report-dashboard-item.component';
import { SearchInputComponent } from './components/search-input/search-input.component';
import { SearchPreferenceComponent } from './components/search-preference/search-preference.component';
import { SliderToggleComponent } from './components/slider-toggle/slider-toggle.component';
import { StockFlagComponent } from './components/stock-flag/stock-flag.component';
import { CustomSvgComponent } from './components/svg/custom-svg.component';
import { FitHeightToContentDirective } from './Directives/fit-height-to-content.directive';
import { GetTextColorDirective } from './Directives/get-text-color.directive';
import { SetTextColorToFitBackgroundContrastDirective } from './Directives/set-text-color-to-fit-background-contrast.directive';
import { TapDirective } from './Directives/tap.directive';
import { LoadingInterceptor } from './Interceptors/http-interceptor.interceptor';
import { SharedModule } from './modules/shared/shared.module';
import { AddItemExtraToNamePipe } from './Pipes/add-item-extra-to-name.pipe';
import { AreNumbersDifferentPipe } from './Pipes/are-numbers-different.pipe';
import { AreQuantitiesDifferentPipe } from './Pipes/are-quantities-different.pipe';
import { ButtonTextPipe } from './Pipes/button-text.pipe';
import { DatePipe } from './Pipes/date.pipe';
import { DebtParameterPipe } from './Pipes/debt-parameter.pipe';
import { DecideBarcodePipe } from './Pipes/decide-barcode.pipe';
import { DisplayAmountLeftToPayPipe } from './Pipes/display-amount-left-to-pay.pipe';
import { EncodeURIPipe } from './Pipes/encode-uri.pipe';
import { FilterArrayPipe } from './Pipes/filter-array.pipe';
import { GetBonusNumberPipe } from './Pipes/get-bonus-number.pipe';
import { GetImageNameFromPipe } from './Pipes/get-image-name-from.pipe';
import { GetNewReceiptScreenTitlePipe } from './Pipes/get-new-receipt-screen-title.pipe';
import { GetTeudaStatusPipe } from './Pipes/get-teuda-status.pipe';
import { IsAlertActivePipe } from './Pipes/is-alert-active.pipe';
import { IsB2BSpecialProductPipe } from './Pipes/is-hatam.pipe';
import { OrderWithoutSpecialPipe } from './Pipes/order-without-special.pipe';
import { ReceiptTypePipe } from './Pipes/receipt-type.pipe';
import { ShouldCheckboxBeMarkedPipe } from './Pipes/should-checkbox-be-marked.pipe';
import { ShowProductPipe } from './Pipes/show-product.pipe';
import { ToNormalNumberPipe } from './Pipes/to-normal-number.pipe';
import { VisitStatusTextPipe } from './Pipes/visit-status-text.pipe';
import { WeightTypeDisplayPipe } from './Pipes/weight-type-display.pipe';
import { WeightTypeTextPipe } from './Pipes/weight-type-text.pipe';
import { ClienthovotComponent } from './components/clienthovot/clienthovot.component';
import { ClienthovoteachComponent } from './components/clienthovoteach/clienthovoteach.component';
import { DohotBizoimAzmanotComponent } from './components/dohot-bizoim-azmanot/dohot-bizoim-azmanot.component';
import { DohotBizoimAzmanotTableDataComponent } from './components/dohot-bizoim-azmanot/dohot-bizoim-azmanot-table-data.component';

@NgModule({
	declarations: [
		AppComponent,
		LoginComponent,
		HomeComponent,
		ClientcardComponent,
		ClientsComponent,
		ProductsComponent,
		TeudaComponent,
		MobilitydashbordComponent,
		PrivacyComponent,
		UnformatPhoneNumberPipe,
		FallbacksrcDirective,
		GetBorderColorDirective,
		GetRemarkHeaderPipe,
		SetCardStyleDirective,
		ToMatrixPipe,
		DetermineInputTypePipe,
		ReturnTimeFormattedPipe,
		GetBackgroundDirective,
		MenuButtonComponent,
		ShouldStockShowPipe,
		SetViewPipe,
		ShekelsPipe,
		ToNormalNumberPipe,
		HelpFormComponent,
		GetNewReceiptScreenTitlePipe,
		DisplayAmountLeftToPayPipe,
		StockFlagComponent,
		GetBonusNumberPipe,
		EncodeURIPipe,
		ShouldCheckboxBeMarkedPipe,
		GetTeudaStatusPipe,
		ProductInfoDialogComponent,
		ReceiptTypePipe,
		ShowProductPipe,
		OrderWithoutSpecialPipe,
		PasswordForBypassComponent,
		FilterArrayPipe,
		BaseComponent,
		DebtParameterPipe,
		LoadingComponent,
		IsAlertActivePipe,
		AlertDialogComponent,
		GetImageNameFromPipe,
		ExcelButtonComponent,
		VisitStatusTextPipe,
		AreQuantitiesDifferentPipe,
		GetTextColorDirective,
		DatePipe,
		TapDirective,
		SearchPreferenceComponent,
		MobilitydashbordFilterBoxComponent,
		MobilitydashbordTableHeaderComponent,
		AddItemExtraToNamePipe,
		WeightTypeTextPipe,
		WeightTypeDisplayPipe,
		FitHeightToContentDirective,
		MaskedInputComponent,
		DecideBarcodePipe,
		ErrorMessageWithTruckGifComponent,
		IsB2BSpecialProductPipe,
		CustomSvgComponent,
		ReportDashboardItemComponent,
		SetTextColorToFitBackgroundContrastDirective,
		SliderToggleComponent,
		SearchInputComponent,
		AreNumbersDifferentPipe,
		MivzaPopupComponent,
		ButtonTextPipe,
		ClienthovotComponent,
		ClienthovoteachComponent,
		DohotBizoimAzmanotComponent,
		DohotBizoimAzmanotTableDataComponent,
	],
	imports: [
		BrowserModule,
		HammerModule,
		AppRoutingModule,
		HttpClientModule,
		FormsModule,
		BrowserAnimationsModule,
		ScrollingModule,
		NgxSkeletonLoaderModule,
		ServiceWorkerModule.register('ngsw-worker.js', {
			enabled: environment.production,
			// Register the ServiceWorker as soon as the application is stable
			// or after 30 seconds (whichever comes first).
			registrationStrategy: 'registerWhenStable:30000',
		}),
		MatNativeDateModule,
		SharedModule,
		CookieModule.withOptions(),
	],
	providers: [
		{
			provide: HTTP_INTERCEPTORS,
			useClass: LoadingInterceptor,
			multi: true,
		},
	],
	bootstrap: [AppComponent],
})
export class AppModule {}
