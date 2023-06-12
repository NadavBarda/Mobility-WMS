import { Component, OnInit, HostListener, OnDestroy, ViewChild, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, catchError, defaultIfEmpty, reduce, startWith, Subject, throwError } from 'rxjs';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { MsgType } from 'src/app/Interfaces/alerts';
import { AlertService } from 'src/app/services/alert.service';
import { AllClients } from 'src/app/Interfaces/all-clients';
import { LikutFromSql } from 'src/app/Interfaces/likut';

type LikutDisplay = { teudot: Record<string, LikutFromSql[]>; clientName: string; clientid: string; totalRow: number; totalTeudot: number; status: string };

@Component({
	selector: 'app-likut-clients',
	templateUrl: './likut-clients.component.html',
	styleUrls: ['./likut-clients.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikutClientsComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _receipt: ReceiptsService, private _util: UtilService, private _alert: AlertService) {}

	form = this._fb.nonNullable.group({
		ClientSearch: [''],
	});
	AllClients: Record<string, AllClients> = {};

	AllProducts;
	Loading = false;
	hasReports = false;

	allTeudot: LikutFromSql[] = [];
	allTeudotObject$: BehaviorSubject<Record<string, Record<string, LikutFromSql[]>>> = new BehaviorSubject({});
	teudotDisplay$: BehaviorSubject<LikutDisplay[]> = new BehaviorSubject([]);

	dateString = Intl.DateTimeFormat('he-il', { year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).format(+new Date());

	Date = new Date(new Date().getTime() - new Date().getTimezoneOffset() * Time.hourInMilliseconds);

	totalLikut$ = new BehaviorSubject(0);
	totalLikutCompleted$ = new BehaviorSubject(0);

	status$ = new BehaviorSubject('מעדכן מוצרים...');
	SearchErrorPop = false;
	OrderTypeList = false;
	shopFilterPop = false;

	isMelaketAgent = false;

	HasMultipleCompanys;
	online = window.navigator.onLine;

	CustCity = [];
	CustCitySearch;

	Datetwo;

	datedate = '';
	datetime = '';

	showSortPopupSanen = false;

	DateUpdate = new Date();

	Datee;

	Admin;

	isB2BAgent = false;
	isCatalogAgent = false;

	NavigateToClientSection = null;

	ShowSapakim = false;

	AllDocTypesSave;

	ShirionProducts;

	AllProductsPricess;

	SpecPriceSs;

	LoadingClient = false;

	ManualUpdate = 'false';
	Updating = 'false';

	AllUpdatesArray = [];

	windowWidth = innerWidth;

	destroy$ = new Subject<void>();

	zoomLevel = this.windowWidth > 767 && this.windowWidth < 1099 ? 1.2 : 1;

	itemSize = this.windowWidth > 768 ? 80 : 70;

	failedTeudotArray = [];

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

	async ngOnInit() {
		console.log('ngOnInit', performance.now());
		if (localStorage.getItem('AllClients') === null) {
			alert('אנא עדכן נתונים');
			this.router.navigate(['home']);
			return;
		}

		if (this._ss.CompanyNum === null) {
			this._ss.CompanyNum = 1;
		}

		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) this.router.navigate(['login']);

		console.log('before ls check', performance.now());

		if (localStorage.getItem('Updating') === null) {
			const ls5 = localStorage.getItem('AllProducts');

			if (ls5 !== null) {
				this._ss.ProductCompany = JSON.parse(decompress(ls5));
			}
		}
		const ls6 = localStorage.getItem('allTeudot');
		if (ls6) {
			this.allTeudot = JSON.parse(decompress(ls6)) as LikutFromSql[];
			// console.log(this.allTeudot);
		}

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		if (this.Admin) {
			if (this.Admin.includes('b2b')) {
				this.isB2BAgent = true;
				this._ss.AutoMoveHovot = 1;
			}

			if (this.Admin.includes('Catalog')) {
				this.isCatalogAgent = true;
			}
			if (this.Admin.toLowerCase().includes('Melaket')) {
				this.isMelaketAgent = true;
			}
		}

		if (localStorage.getItem('ManualUpdate') !== null) {
			this.ManualUpdate = localStorage.getItem('ManualUpdate');
		}

		if (localStorage.getItem('Updating') !== null) {
			this.Updating = localStorage.getItem('Updating');
		}

		if (localStorage.getItem('CustNum') !== null) {
			this._ss.CustNum = localStorage.getItem('CustNum');
		}

		if (this._ss.CustNum === '11111') {
			this.ShowSapakim = true;
		}

		this.online = window.navigator.onLine;

		const { AddToSupplyDate } = this._ss.CustomerInformation;

		if (AddToSupplyDate && !/\D/.test(AddToSupplyDate)) {
			const time = Intl.DateTimeFormat('en-IL', { hour: '2-digit', minute: 'numeric', second: 'numeric' }).format(new Date()).slice(0, 2);
			let toSubtract = 0;

			if (+time >= 0 && +time < 6) {
				toSubtract = 1;
			}

			this.SupplyDateTeuda = new Date(this.Date.getTime() + 1000 * 60 * 60 * 24 * (AddToSupplyDate - toSubtract)).toISOString().slice(0, 10);
		}

		if (localStorage.getItem('lastupdate') === null) this.router.navigate(['home']);

		console.log('after ls check', performance.now());

		this.Datetwo = JSON.parse(localStorage.getItem('lastupdate'));
		this.datedate = this.Date.toString().slice(0, 10);
		this.datetime = this.Date.toString().slice(11, 20);

		if (this.Datetwo?.toString().slice(0, 10) !== this.Date.toISOString().toString().slice(0, 10)) this.router.navigate(['home']);

		if (localStorage.getItem('Updating') === null && this.online && localStorage.getItem('refresh') !== null) {
			this.Datee = localStorage.getItem('refresh');
			this.Datee = JSON.parse(this.Datee);

			if (this.Datee.toString().slice(0, 13) !== this.DateUpdate.toISOString().toString().slice(0, 13)) {
				localStorage.setItem('refresh', JSON.stringify(this.Date.toISOString()));

				if (this._ss.CustomerInformation.CustChangeCss6 === '1') {
					localStorage.setItem('lastupdate', '0');
					localStorage.setItem('ManualUpdate', 'true');
				}
			}
		}

		this._ss.cleanupForProductsPage();

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		const allClients = JSON.parse(decompress(localStorage.getItem('AllClients'))) as AllClients[];

		this.AllClients = allClients.reduce((p, c) => {
			p[c.ClientId] = c;
			return p;
		}, {});

		this.allTeudotObject$.next(
			this.allTeudot.reduce((p, c) => {
				p[c.Client_Id] ||= {};
				p[c.Client_Id][c.TeudaNum] ||= [];
				p[c.Client_Id][c.TeudaNum].push(c);
				return p;
			}, {}),
		);

		this.refreshSubject('teudotDisplay');

		this.refreshSubject('totalLikut');

		if (this.HasMultipleCompanys === '2' && this._ss.AllClientsTwoCompanys.length === 0) {
			this.router.navigate(['home']);
		}

		if (this.Updating !== 'false') {
			localStorage.removeItem('ManualUpdate');
			localStorage.removeItem('Updating');
			localStorage.removeItem('SelectHearot');

			this.Loading = true;

			if (this.ManualUpdate === 'false') {
				localStorage.removeItem('DailyOrder');
				localStorage.removeItem('FinishBikor');
				localStorage.removeItem('LocalSaveTrucksSent');
			}

			try {
				await new Promise<void>((resolve, reject) => {
					this._ss
						.GetAllProducts()
						.pipe(catchError(() => throwError(() => reject())))
						.subscribe({
							next: res => {
								if (typeof res === 'string') {
									return reject();
								}

								localStorage.setItem('AllProducts', compress(JSON.stringify(res.recordset)));
								localStorage.setItem('lastupdate', JSON.stringify(this.Date.toISOString()));
								localStorage.setItem('refresh', JSON.stringify(this.Date.toISOString()));

								this.status$.next('מעדכן סוגי תעודות...');

								resolve();
							},
						});
				});
			} catch (error) {
				alert('תקלה בשרת, לא עודכנו מוצרים חדשים');

				if (this._ss.isMovingToDohot) {
					let route = 'dohot';

					if (this.isB2BAgent) {
						route += '-b2b';
					}

					this.router.navigate([route], { replaceUrl: true });
					return;
				}

				window.location.reload();
			}

			try {
				await new Promise<void>((resolve, reject) => {
					this._ss
						.GetDocTypePerClientAll()
						.pipe(catchError(() => throwError(() => resolve())))
						.subscribe({
							next: (res: any) => {
								if (!res.recordset) return resolve();

								this.DocTypePerClient = [];

								this.AllDocTypesSave = this._ss.allDoctypeNames = res.recordset;

								for (let x = 0; x < this.AllDocTypesSave.length; x++) {
									this.AllDocTypesSave[x].Show = 1;
								}

								localStorage.setItem('AllDocTypesSave', compress(JSON.stringify(this.AllDocTypesSave)));

								this.status$.next('מעדכן תעודות...');

								resolve();
							},
						});
				});

				await new Promise<void>((resolve, reject) => {
					this._ss
						.getAllTeudotForLikut({ from: 1 })
						.pipe(catchError(() => throwError(() => resolve())))
						.subscribe({
							next: (res: any) => {
								if (!res.recordset) return resolve();

								this.allTeudot = res.recordset;

								localStorage.setItem('allTeudot', compress(JSON.stringify(this.allTeudot)));

								this.status$.next('מעדכן פרמטרים...');

								resolve();
							},
						});
				});

				await new Promise<void>(resolve => {
					this._ss
						.GetCustInfo(this._ss.CustomerInformation.CustNum)
						.pipe(catchError(() => throwError(() => resolve())))
						.subscribe({
							next: (res: any) => {
								if (res === 'ConnectionError' || res === 'RequestError' || !res.recordset.length) return resolve();

								localStorage.setItem('CustomerInformation', compress(JSON.stringify(res.recordset[0])));

								this.status$.next('מעדכן התראות...');

								resolve();
							},
						});
				});

				await new Promise<void>(resolve => {
					this._ss
						.getAlerts()
						.pipe(catchError(() => throwError(() => resolve())))
						.subscribe({
							next: res => {
								if (res !== 'ConnectionError' && res !== 'RequestError') {
									this._alert.Alerts = res.recordset.map(alert => ({ ...alert, JSON: typeof alert.JSON === 'string' ? JSON.parse(alert.JSON) : alert.JSON }));
									localStorage.setItem('Alerts', compress(JSON.stringify(this._alert.Alerts)));
								}

								resolve();
							},
						});
				});

				this.status$.next('מייד מסיימים...');
				setTimeout(() => {
					window.location.reload();
				}, 700);
			} catch (error) {
				this.status$.next('מייד מסיימים...');
				setTimeout(() => {
					window.location.reload();
				}, 300);
			}
		} else {
			this._alert.handleAlertLogic(MsgType.afterUpdateLocal.msgType);

			const root: HTMLElement = document.querySelector(':root');
			const { MainColorCompany2, MainColor } = this._ss.CustomerInformation;
			if (this._ss.CompanyNum > 1 && MainColorCompany2 && MainColorCompany2 !== '0') {
				if (root) {
					root.style.setProperty('--main-color', MainColorCompany2);
					root.style.setProperty('--main-color-alpha', `${MainColorCompany2}70`);
					root.style.setProperty('--secondary-color', 'black');
				}
			} else {
				if (root) {
					root.style.setProperty('--main-color', MainColor);
					root.style.setProperty('--main-color-alpha', `${MainColor}70`);
					root.style.setProperty('--secondary-color', 'white');
				}
			}

			if (this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this.isB2BAgent) {
				const root: HTMLElement = document.querySelector(':root');

				if (root) {
					root.style.setProperty('--main-color', '#4040fb');
					root.style.setProperty('--main-color-alpha', `#4040fb70`);
				}
			}
		}
	}

	ngOnDestroy(): void {
		if (this._ss.CustomerInformation?.SpecificCompanyVersion === '1' && this._ss.DocType === 88) {
			localStorage.setItem('view', 'inline');
		}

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

	handleNavigateToProductsPage() {
		this._alert.handleAlertLogic(MsgType.enterProductsFromHour.msgType);
		this.router.navigate(['products']);
	}

	checkIfCompleted(likut: LikutDisplay) {
		const teudaArray = Object.values(likut.teudot)[0];
		this._ss.getAllTeudotForLikut({ teudanum: teudaArray[0].TeudaNum }).subscribe({
			next: res => {
				console.log(res);
			},
		});
	}

	refreshSubject(type: 'teudotDisplay' | 'totalLikut') {
		if (type === 'teudotDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const clients = !len
				? this.AllClients
				: Object.values(this.AllClients)
						.filter(client => {
							if (len && len <= 2) {
								if ((client.Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue || (client.ClientId ?? '').toLowerCase().slice(0, len) === clientSearchValue) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = client.Client_Name.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = client.ClientId.replace(/\s/g, '').toLowerCase(),
									clientCityWithoutSpaces = client.CustCity.replace(/\s/g, '').toLowerCase();

								// V8 optimizes this if statement
								if (typeof clientNameWithoutSpaces === 'string' && typeof clientCityWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if (
											(clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientCityWithoutSpaces && clientCityWithoutSpaces.indexOf(splitValue[j]) > -1)
										) {
											counter++;
										}
									}
								}

								if (counter === splitValue.length) {
									return true;
								}

								return false;
							}
							return true;
						})
						.reduce((p, c) => {
							p[c.ClientId] = c;
							return p;
						}, {});

			this.teudotDisplay$.next(
				Object.entries(this.allTeudotObject$.value)
					.map(([clientid, teudot]) => {
						let totalRow = 0,
							totalTeudot = 0,
							clientName = '',
							status = '0';

						for (const teuda of Object.values(teudot)) {
							clientName = teuda[0].Client_Name;
							if (teuda[0].TeudaSupplyDate.slice(0, 10) === Intl.DateTimeFormat('en-IL').format(new Date()).split('/').reverse().join('-')) {
								totalRow += +teuda.length;
								totalTeudot++;
								// status = teuda[0].LikutStatus;
								status = Math.ceil(Math.random() * 5) + ''
							}
						}

						return { clientid, totalRow, totalTeudot, teudot, clientName, status };
					})
					.filter(cl => {
						return cl.totalRow && clients[cl.clientid];
					}),
			);
			console.log(this.teudotDisplay$.value);
		}

		if (type === 'totalLikut') {
			const clients = this.AllClients;

			const values = Object.entries(this.allTeudotObject$.value)
				.map(([clientid, teudot]) => {
					let totalRow = 0,
						totalTeudot = 0,
						clientName = '',
						completed = false;

					for (const teuda of Object.values(teudot)) {
						clientName = teuda[0].Client_Name;
						if (teuda[0].TeudaSupplyDate.slice(0, 10) === Intl.DateTimeFormat('en-IL').format(new Date()).split('/').reverse().join('-')) {
							totalRow += +teuda.length;
							totalTeudot++;
							completed ||= ['1', '2', '3'].includes(teuda[0].LikutStatus);
						}
					}

					return { clientid, totalRow, totalTeudot, teudot, clientName, completed };
				})
				.filter(cl => {
					return cl.totalRow && clients[cl.clientid];
				});

			this.totalLikut$.next(values.length);
			this.totalLikutCompleted$.next(values.filter(likut => likut.completed).length);
		}
	}

	OpenOrder;
	GeneralFunction() {}

	show: { [key: number]: boolean } = {};

	indexClose = null;

	openSelect(index: number) {
		this.show[index] = !this.show[index];
	}

	openSelectClose(index: number) {
		this.show[index] = false;
	}

	Maslul;

	MaslulPickPop = false;

	AllClientsHelpSort = [];

	HovotOn = false;
	ForHovotAll;

	MoveToProductsOrderType(DocType, DocName, DocTypeShrion, NoObligoCheck, CheckMinPrice, MustCustRem1, MustCustRem2, MustCustRem3, MustCustRem4) {
		this.shopFilterPop = false;
		this.LoadingClient = true;

		this._ss.Heara1 = MustCustRem1;
		this._ss.Heara2 = MustCustRem2;
		this._ss.Heara3 = MustCustRem3;
		this._ss.Heara4 = MustCustRem4;
		this._ss.NoObligoCheck = NoObligoCheck;
		this._ss.DocTypeName = DocName;
		this._ss.DocType = DocType;
		this._ss.DocTypeShrion = DocTypeShrion;
		this._ss.CheckMinPrice = CheckMinPrice;

		this._ss.AllClientsHold = this.AllClients;

		this._ss.performance.push({ name: 'MoveToProductsOrderType', time: performance.now() });

		setTimeout(() => {
			this.handleNavigateToProductsPage();
		}, 100);
	}

	DocTypePerClient;

	Hazaonvar;
	Ordonvar;
	Retonvar;

	ClearClientSearch() {
		this._ss.AllClientsHoldSearch = 'חיפוש';
	}

	SearchClient() {
		this.refreshSubject('teudotDisplay');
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

	SendOpenTeudot() {
		this.SendAllTeudotPop = true;
		this.Finish = false;
	}

	CancelSendOpenTeudot() {
		this.SendAllTeudotPop = false;
		window.location.reload();
	}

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

	DailyOrder = [];
	DailyOrderAllorder;

	OrderGood = false;
	DrivingTruckPop = true;
	BackArrowPop = true;
	OrderInProgressLine;

	ResForConfirmedOrder;

	SendOpenTeudotOnePopConfirm = false;

	CancelSendOpenTeudotOnePopConfirm() {
		this.SendOpenTeudotOnePopConfirm = false;
	}
}
