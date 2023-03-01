import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { Router } from '@angular/router';
import { decompress, compress } from 'lz-string';
import { Subject, debounceTime, takeUntil, catchError, throwError } from 'rxjs';
import { ToNormalNumberPipe } from 'src/app/Pipes/to-normal-number.pipe';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { StoreService } from 'src/app/services/store.service';
import filterCharacters from '../../Helpers/removeProblematicCharacters'


@Component({
  selector: 'app-vehicles-table',
  templateUrl: './vehicles-table.component.html',
  styleUrls: ['./vehicles-table.component.scss']
})
export class VehiclesTableComponent implements OnInit {


	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _receipt: ReceiptsService) {}

	form = this._fb.group({
		ClientSearch: ['', Validators.required],
		CitySearch: ['', Validators.required],
		MaslulDate: ['', Validators.required],
	});
	AllClients = [];
	AllClientsSearch;

	Loading = false;
	Date = new Date();
	Status;
	SearchErrorPop = false;
	OrderTypeList = false;
	shopFilterPop = false;

	SearchStyleHelp;

	HasMultipleCompanys;
	online;

	CustCity = [];
	CustCitySearch;

	Datetwo;

	datedate = '';
	datetime = '';

	CityCheckedArray = [];

	Admin;

	LoadingClient = false;

	windowWidth;

	cityHolderSet = new Set();

	shouldClearCitySortButtonAppear = false;

	bizoimOfMonth = '';

	destroy$ = new Subject<void>();

	isOpenTeudotMenuOpen = false;

  typesList = ['מכונית1','מכונית2','מכונית3','מכונית4']

  checkboxes = ['חילוץ','שינוע','פרונט','TPMS']

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

	async ngOnInit() {

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.online = window.navigator.onLine;
		this.windowWidth = window.innerWidth;


		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) this.router.navigate(['login']);


		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}


		this.online = window.navigator.onLine;

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		this.AllClientsSearch = decompress(localStorage.getItem('AllClients'));
		this.AllClientsSearch = JSON.parse(this.AllClientsSearch);


		if (this.AllClientsSearch === undefined || this.AllClientsSearch === 'undefined' || this.AllClientsSearch === null) this.router.navigate(['home']);

		this.AllClients = this.AllClientsSearch

		setTimeout(() => {
			const selectedIndex = this.AllClients.findIndex(elem => elem.ClientId === this._ss.ClientForRETURN);
			if (this.virtualScroll && selectedIndex > -1) {
				this.virtualScroll.scrollToIndex(selectedIndex);
			}

			this.GeneralFunction();
		}, 101);

		for (let x = 0; x < this.AllClientsSearch.length; x++) {
			if (this.AllClientsSearch[x].CustCity) {
				this.cityHolderSet.add(this.AllClientsSearch[x].CustCity);
			}
		}

		console.log(this.AllClientsSearch);

		this.CustCitySearch = this.CustCity = [...this.cityHolderSet];

		this.form.controls.CitySearch.valueChanges.pipe(debounceTime(100), takeUntil(this.destroy$)).subscribe(val => {
			this.CustCity = val
				? this.CustCitySearch.filter(city => city.toLowerCase().includes(val.toLowerCase()))
				: [...this.CustCitySearch].sort(a => (this.CityCheckedArray.map(c => c.City).includes(a) ? -1 : 1));

			setTimeout(() => {
				for (let x = 0; x < this.CityCheckedArray.length; x++) {
					if (document.getElementById(this.CityCheckedArray[x].City) !== null) {
						document.getElementById(this.CityCheckedArray[x].City).classList.add('city-check-checked');
					}
				}
			}, 150);
		});
	}

	ngOnDestroy(): void {

		this.destroy$.next();
		this.destroy$.complete();
	}

	MoveToDailyReport() {
		this.router.navigate(['daily-report']);
	}

	MoveToDohot() {
		this.router.navigate(['dohot'], { replaceUrl: true });
	}

	BackToHome() {
		this.router.navigate(['home']);
	}

	OpenOrder;
	GeneralFunction() {
		this.OpenOrder = [];

		const datetime = Intl.DateTimeFormat('en-IL', {
			dateStyle: 'short',
			timeStyle: 'medium',
			timeZone: 'Israel',
		}).format;

		setTimeout(() => {
			for (let x = 0; x < this.AllClients.length; x++) {
				const { ClientId, company } = this.AllClients[x];
				const AOID = 'AllOrder' + ClientId;

				const savedOrders = ['74', '7', '88', '11', '170', '171', '172', '777'];

				for (const num of savedOrders) {
					const ls = localStorage.getItem(AOID + num + company);

					if (!ls) continue;

					if (num === '7') {
						this.AllClients[x].Azaha = datetime(new Date(JSON.parse(ls)[0].TeudaCreateDate));
					}

					if (num === '74') {
						this.AllClients[x].Ahzara = datetime(new Date(JSON.parse(ls)[0].TeudaCreateDate));
					}

					if (savedOrders.slice(2).includes(num)) {
						const total = (JSON.parse(ls) as any[]).reduce((p, c) => +p + c.TeudaTotalRow, 0);
						this.AllClients[x].Azmana = datetime(new Date(JSON.parse(ls)[0].TeudaCreateDate)) + ' - ' + new ToNormalNumberPipe().transform(total, 0, true);
						continue;
					}
				}
			}
		}, 200);
	}

	show: { [key: number]: boolean } = {};

	indexClose = null;

	openSelect(index: number) {
		this.show[index] = !this.show[index];
	}

	openSelectClose(index: number) {
		this.show[index] = false;
	}



	CityChecked(City) {
		let data = this.CityCheckedArray.find(ob => ob.City === City);

		if (data === undefined) {
			this.CityCheckedArray.push({ City: City });

			document.getElementById(City).classList.add('city-check-checked');
		} else {
			this.CityCheckedArray.splice(this.CityCheckedArray.indexOf(this.CityCheckedArray.find(ob => ob.City === City)), 1);
			document.getElementById(City).classList.remove('city-check-checked');
		}

		// this.shouldClearCitySortButtonAppear = !!this.CityCheckedArray.length

		setTimeout(() => {
			if (!this.CityCheckedArray.length) {
				this.AllClients =  this.AllClientsSearch;
				this.shouldClearCitySortButtonAppear = false;
			} else {
				this.shouldClearCitySortButtonAppear = true;

				this.AllClients = [];

					for (let x = 0; x < this.CityCheckedArray.length; x++) {
						for (let y = 0; y < this.AllClientsSearch.length; y++) {
							if (this.CityCheckedArray[x].City === this.AllClientsSearch[y].CustCity) {
								this.AllClients.push(this.AllClientsSearch[y]);
							}
						}
					}

			}
		}, 100);

		setTimeout(() => {
			this.GeneralFunction();
		}, 100);
	}

	CustCityClicked(CustCity) {
		window.scrollTo(0, 0);

		this.AllClients = [];

		for (let x = 0; x < this.AllClientsSearch.length; x++) {
			if (this.AllClientsSearch[x].CustCity === CustCity) {
				this.AllClients.push(this.AllClientsSearch[x]);
			}
		}

		setTimeout(() => {
			this.GeneralFunction();
		}, 1000);
	}

	AllClientsHelpSort = [];

	ScrollUp() {
		window.scrollTo(0, 0);
		this.virtualScroll.scrollToIndex(0);
	}

	//GENERAL FUNCTIONS //BUTTOM

	//ALL SEARCH CLIENT FUNCTIONS// TOP

	ClearClientSearch() {
		this._ss.AllClientsHoldSearch = 'חיפוש';

		localStorage.removeItem('NavigateToClientSection');


		this.shouldClearCitySortButtonAppear = false;

		this.CustCity = this.CustCitySearch;

		this.AllClients = [];
		this.CityCheckedArray = [];
		this.SearchErrorPop = false;
		this.form.reset();
		for (let x = 0; x < this.AllClientsSearch.length; x++) {
			this.AllClients.push(this.AllClientsSearch[x]);
		}

		const wasSortPopupOpenBeforeTimeout = this.showSortPopup;

		setTimeout(() => {
			if (!wasSortPopupOpenBeforeTimeout) {
				document.getElementById('clientsearch').focus();
			}
			this.GeneralFunction();
		}, 1000);
	}

	SearchClient() {
		this._ss.AllClientsHoldSearch = this.form.controls['ClientSearch'].value;

		const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
		const clientSearchValueLength = clientSearchValue?.length;

		this.AllClients = [];

		window.scrollTo(0, 0);
		this.virtualScroll.scrollToIndex(0);

		this.SearchErrorPop = false;

		if (!clientSearchValue) {
			this._ss.AllClientsHoldSearch = 'חיפוש';
			this.AllClients = this.AllClientsSearch;
		}

		if (clientSearchValue && clientSearchValueLength <= 2) {
			const len = clientSearchValueLength;
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (
					(this.AllClientsSearch[x].Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
					(this.AllClientsSearch[x].ClientId ?? '').toLowerCase().slice(0, len) === clientSearchValue
				) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}
		if (clientSearchValueLength > 2) {
			const len = clientSearchValueLength;
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				for (let z = 0; z < 50; z++) {
					if (
						(this.AllClientsSearch[x].Client_Name ?? '').toLowerCase().slice(z, len + z) === clientSearchValue ||
						(this.AllClientsSearch[x].ClientId ?? '').toLowerCase().slice(z, len + z) === clientSearchValue ||
						(this.AllClientsSearch[x].CustCity ?? '').toLowerCase().slice(z, len + z) === clientSearchValue
					) {
						this.AllClients.push(this.AllClientsSearch[x]);
						break;
					}
				}
			}
		}
		if (this.AllClients.length === 0) {
			this.SearchErrorPop = true;
		}

		this.GeneralFunction();
	}

	//ALL SEARCH CLIENT FUNCTIONS// BUTTOM

	OpenOrdersClients(val = 'all') {
		this._ss.AllClientsHoldSearch = 'חיפוש';

		window.scrollTo(0, 0);

		this.AllClients = [];

		for (let x = 0; x < this.AllClientsSearch.length; x++) {
			const { ClientId, company } = this.AllClientsSearch[x];

			let lsString = ['11', '170', '171', '172', '88', '7'];

			if (val === 'returns') {
				lsString = ['74'];
			}

			if (val === 'all') {
				lsString.push('74');
			}

			if (lsString.some(ls => localStorage.getItem('AllOrder' + ClientId + ls + company) !== null)) {
				this.AllClients.push(this.AllClientsSearch[x]);
			}
		}

		this.showHideSortPopup(false);
		setTimeout(() => {
			this.GeneralFunction();
		}, 1000);
	}

	//ADDED BY DESIGN // UP

	showPopup = false;
	shopRange = false;
	shopFilter = false;
	emptyResult = false;
	delivery = false;

	showHidePopup(value: boolean, type?: string): void {
		this.shopRange = false;
		this.shopFilter = false;
		this.showPopup = value;

		if (type === this.popupType.range) {
			this.shopRange = true;
		}
	}

	showEmptyResult(): void {
		this.emptyResult = true;
	}

	showDelivery(): void {
		this.delivery = true;
	}

	showHideMenu(value: boolean): void {
		this._ss.burgerMenu = value;

		if (value) {
			this._ss.headerAbsolute = value;
			this._ss.burgerMenuNoScroll = value;
		} else {
			setTimeout(() => {
				this._ss.headerAbsolute = value;
				this._ss.burgerMenuNoScroll = value;
			}, 1000);
		}
	}

	//ADDED BY DESIGN // BUTTOM

	filterSortActive = false;
	filterSortBlock = false;
	presentBlock = false;
	showDepartmentsPopup = false;
	showDepartmentsList = false;
	showProductPopup = false;
	showSortPopup = false;
	showSortList = false;
	headerAbsolute = false;

	showLogoutPopup = false;

	commentBlock = false;
	commentText = '0';

	popupType = {
		range: 'range',
		filter: 'filter',
	};

	commentCharacterLimit = 140;

	showHideSortBlock(value: boolean): void {
		this.filterSortActive = value;
		this.filterSortBlock = value;
	}

	showHideDepartmentsPopup(value: boolean): void {
		this.showDepartmentsPopup = value;
	}

	showHideSortPopup(value: boolean): void {
		if (value) {
			setTimeout(() => {
				document.querySelector('.order-popup.order-popup_sort.popup__content').classList.add('open');
			}, 10);
			this.showSortPopup = value;

			const ls = localStorage['receiptsToSend'];
			if (ls) {
				this._receipt.receiptsWaitingToBeSent = JSON.parse(decompress(ls));
				console.log(this._receipt.receiptsWaitingToBeSent);
			}
		} else {
			setTimeout(() => {
				document.querySelector('.order-popup.order-popup_sort.popup__content').classList.remove('open');
			}, 10);
			setTimeout(() => {
				this.showSortPopup = value;
			}, 370);
		}
	}

	showHideSortList(): void {
		this.showSortList = !this.showSortList;
	}

	showHideLogoutPopup(value: boolean): void {
		this.showLogoutPopup = value;
	}

	SendAllTeudotPop = false;

	ButtonsShowSentAllTeudot = true;

	SentArray = [];

	Finish = false;


	WichToSend = 0;
	AllOrder;


	AllOrderSwitch;
	TotalSumOAllOrder = 0;
	TotalSumOAllOrderPlusVat = 0;

	showHideFirstStep = false;
	showHideSecondStep = false;
	showHideThreeStep = false;
	showHideFourStep = false;
	orderProcess = false;
	orderSuccess = false;
	CancelOrder = false;
	orderError = false;
	SendOrder = false;
	SaveTeudaPop = false;
	DeleteProductPop = false;
	AllProductsSearch;

	HelpPriceArizot = 0;

	ChoosenDeleteProduct;
	ChoosenDeleteProductId;
	NewCart;
	CustDiscountShow = 0;
	CustDiscountShowVat = 0;

	StatusOrder = 0;

	Vorder = false;

	HearaNewOrder = '';

	OrderStatusNumberSend = '0';
	OrderStatusNumber = '0';

	SupplyDateTeuda = this.Date.toISOString().toString().slice(0, 10);

	AllClientsHelp;




  searchOutlet(){

  }

  clearSearch(){}

  preventInteraction(e:MatCheckboxChange){
    e.source.checked = !e.checked
  }

}
