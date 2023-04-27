import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input, Inject, AfterViewInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';
import { Subscription, Observable, fromEvent, catchError, throwError, takeUntil, BehaviorSubject, Subject } from 'rxjs';
import { AllGroupDiscounts } from 'src/app/Interfaces/allgroupdiscounts';
import { MatRadioButton } from '@angular/material/radio';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
// import { Platform, } from '@angular/cdk/platform';
import { AllProducts, Product, Product2 } from 'src/app/Interfaces/all-products';
import { Special, SpecialInCart, SpecialInCartObj, SpecialObjectHash } from 'src/app/Interfaces/special';
import ChangedDate from 'src/app/Helpers/changedDate';
import { SpecialInfoDialog } from '../specials/special-dialog.component';
import { UtilService } from 'src/app/services/util.service';
// import { IndexedDBService } from 'src/app/services/indexed-db.service';

@Component({
	selector: 'app-products',
	templateUrl: './products.component.html',
	styleUrls: ['./products.component.scss'],
})
export class ProductsComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		private router: Router,
		private _fb: FormBuilder,
		private dialog: MatDialog,
		private _util: UtilService, //  public _idb:IndexedDBService
	) {}

	form: FormGroup;
	AllProductsSearch = [];
	AllProducts = [];
	SearchErrorPop;
	Groups;
	NumOfTimesProducts = null;
	DocCreateDateProducts;
	ErpProducts;
	AllOrder = [];
	AllOrderSwitch;
	TotalSumOAllOrder = 0;
	ChoosenSection = 'כל המוצרים';
	SearchProductInAllProducts = false;
	SaveSectionSearch = [];
	SaveSectionSearchOnlySpecPricessOrderByDate = [];
	GroupsSearch;
	online;
	SpecPrice;
	PriceAhoz = 0;
	HelpCantChange = 0;
	HelpPriceArizot = 0;
	showMoreDetails = false;
	ShowHelpLine = true;
	ExtraInfoClient = false;
	ItemExtraOne = this._ss.ItemExtra;
	ItemExtraOneSearch = this._ss.ItemExtra;
	ProductCard = false;
	AllProductsDoble;
	OneProductPop = false;
	ProductIdForBack;
	CommentsProduct;
	TotalR;
	Spec;
	Mode;
	testpop = [];
	ProductCompany;
	NoConnection = false;
	HelpNumOfTimesProducts = [];
	GroupCompany;
	HelpAllOrderMigvan = [];
	Mlayres;
	MlayReg = false;
	LastBoughtOn = false;
	SaveMahlakotShichim = [];
	OnMivza = false;
	showSortPopupSanen = false;
	ItemRxtraSanenArray = [];
	OnlyRespondVAllProducts;
	HasMainGroup;
	HasMahlakotMain = 0;
	SaveMainGroups;
	IsHistFirst;
	long;
	alt;
	Admin;
	isB2BAgent = false;
	isCatalogAgent = false;
	isB2BLeasing = false;
	ShowProfit;
	windowHeight = 0;
	AddProductTrueOrFalse;
	SeeImages = 0;
	SeeImagesGeneral = 0;

	ShowExtraHearot = 0;
	SeeDateOrNumOfTimes = null;
	ShowMainTeudaIcon = true;

	ShirionProducts;

	dis = 0;

	AllProductsPricess;

	AllProductsInfo;

	AhuzAnahaMerge = 0;

	FilterMigvanFilter;

	FilterMehironim = [];

	IgnorMinPrice;

	updatingProducts = false;
	updatingSpecials = false;

	allGroupDiscounts: AllGroupDiscounts[] = [];

	windowVisibilityObservable$: Observable<Event>;
	windowVisibilitySubscription$: Subscription = new Subscription();

	destory$ = new Subject<void>();

	AllOrder$;

	groupSort = new FormControl('1');

	// isTestEnv = true
	isTestEnv = false;
	// isTestEnv = location.href.includes('test.mobilityltd');
	performance = this._ss.performance;

	profitNumber = 0;

	timeoutID: number;
	prices$: Subscription;

	// logic comes from CustomerInformation.UnBlockQty
	// this.handleUnBlockQty()
	shouldOverrideAgentProductQuantities = false;

	// logic comes from CustomerInformation.BlockChangingPriceBonusDiscountOrQuantities
	// this.handleBlockInputs()
	shouldDisablePriceAndDiscountInput = false;
	shouldDisableChangingInputs = false;
	shouldDisableChangingClickingFunctions = false;

	isDuplicateOrder = false;
	duplicateOrderTeudaRemark = '';

	allSpecials: Special[] = [];
	allSpecials$ = new BehaviorSubject<Special[]>(this.allSpecials);

	isSpecialsPopupOpen = false;

	productsHash: { [key: string]: any } = {};

	specialsInCart: SpecialInCartObj = {};
	showOnlyTheseSpecials: number[] | null = null;

	totalQuantities = {
		quantity: 0,
		packQuantity: 0,
	};

	month = new Date().getMonth();

	// orderProductsMargin = '';

	testingAlternativeProductCalculations = false;

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;
	async ngOnInit() {
		this.performance.push({ name: 'products', time: performance.now() });

		this.form = this._fb.group({
			ProductSearch: ['', Validators.required],
			SectionSearch: ['', Validators.required],
			Yehidot: ['', Validators.required],
			Arizot: ['', Validators.required],
			ChangePrice: ['', Validators.required],
			ChangeBasePrice: ['', Validators.required],
			ChangeDiscount: ['', Validators.required],
			HearaForProduct: ['', Validators.required],
			Bonus: ['', Validators.required],
			BonusArizot: ['', Validators.required],
			ExtraSearch: ['', Validators.required],
			NewProductAdd: ['', Validators.required],
			NewProductAddKamot: ['', Validators.required],
			NewProductAddArizot: ['', Validators.required],
			NewProductAddPrice: ['', Validators.required],
			NewProductAddHeara: ['', Validators.required],
			SearchOptions: [this.returnSearchOptionInitialSelected(), Validators.required],
			NewProductAddPriceAhuz: ['', Validators.required],
			ItemPackInput: ['', Validators.required],
		});

		this._ss.BackFromClientCard = false;

		console.log(this._ss.OneClientInfo);

		if (this._ss.OneClientInfo.BCU === 1) {
			if (this._ss.CustomerInformation.TemporaryPassword === '1') {
				const input = prompt('לקוח זה חסום. אם ידועה לך סיסמה אנא הקש אותה כעת.');

				(async () => {
					if (input != (await this._util.getPasswordPIN(this._ss.AgentIdConnected, this._ss.OneClientInfo.ClientId, this._ss.CompanyNum, 1))) {
						alert('סיסמה שגויה');
						this.router.navigate(['clients']);
						return;
					}
				})();
			} else {
				alert('לקוח חסום');
				this.router.navigate(['clients']);
				return;
			}
		}

		// TODO Figure out how to denest this. Last Time I tried it broke the app for some users
		if (this._ss.OneClientInfo.COD + this._ss.OneClientInfo.COC < this._ss.OneClientInfo.CMC || this._ss.OneClientInfo.BCO === 0) {
		} else {
			if (this._ss.OneClientInfo.BCO === 1 && this._ss.NoObligoCheck !== 1) {
				alert('התראה: חריגת אובליגו ');
			}

			if (this._ss.OneClientInfo.BCO === 2 && this._ss.NoObligoCheck !== 1) {
				alert(' חסימה עקב חריגת אובליגו ');
				this.router.navigate(['clients']);
				return;
			}
		}

		if (localStorage.getItem('testingAlternativeProductCalculations')) {
			this.testingAlternativeProductCalculations = true;
		}

		this.windowVisibilityObservable$ = fromEvent(window, 'visibilitychange');
		this.windowVisibilitySubscription$ = this.windowVisibilityObservable$.pipe(takeUntil(this.destory$)).subscribe(() => {
			const ls = localStorage.getItem('lastupdate');
			if (ls === null) {
				this.router.navigate(['home']);
				return;
			}

			const Datetwo = JSON.parse(ls);
			const date = new Date().toISOString().slice(0, 10);

			if (Datetwo.toString().slice(0, 10) !== date) {
				this.router.navigate(['home']);
			}
		});

		// Don't know why this is here, but it's here ¯\_(ツ)_/¯
		if (this._ss.DocType === null) {
			this.router.navigate(['clients']);
			return;
		}

		this.online = window.navigator.onLine;
		this.windowWidth = window.innerWidth;

		if (this.windowWidth > 768) {
			// if user is on PC. Currently only relevant for foie-gras

			let setProductsPerRowInMediumViewIfWindowWidthLargerThan768 = this.productsPerRowMedium;

			const num = this.windowWidth - 1100;

			if (num > -1) {
				setProductsPerRowInMediumViewIfWindowWidthLargerThan768 = 3;
			}
			// if monitor is ultra-wide, for some reason?
			if (num > 250) {
				setProductsPerRowInMediumViewIfWindowWidthLargerThan768 += Math.floor(num / 250);
			}
			this.productsPerRowMedium = setProductsPerRowInMediumViewIfWindowWidthLargerThan768;
		}

		this.windowHeight = window.innerHeight;
		this._ss.FromProductsToDohot = false;

		window.scrollTo(0, 0);

		const { Cm, company } = this._ss.OneClientInfo;

		this.FilterMigvanFilter = this._ss.FilterMigvan.filter(migvan => migvan.mig === Cm && migvan.cm === company);

		this.handleUnBlockQty();
		this.handleBlockInputs();

		if (this._ss.CustomerInformation.CustSeeImages === '1') {
			this.SeeImages = 1;
		}

		if (this._ss.CustomerInformation.CustSeeImageGeneral === '1') {
			this.SeeImagesGeneral = 1;
		}

		if (this._ss.CustomerInformation.CustChangeCss2 === '1') {
			this.ShowExtraHearot = 1;
		}

		if (this._ss.CustNum === '10259' || this._ss.CustomerInformation.CustBlockParam3 === '1') {
			this._ss.BlockMlayParam3 = false;
		}

		if (this._ss.CustNum === '10152.1' || this._ss.CustomerInformation.CustSeeArizot === '1') {
			this._ss.SeeArizot = false;
		}

		// if (this._ss.isLocalhost && this._ss.CustomerInformation.CustNum === '20520'){
		// 	// this._ss.CustomerInformation.SkipRequest = '1'
		// 	this._ss.OneClientInfo.DSP = 2
		// }

		// if (this._ss.CustomerInformation.CustNum === '20380'){
		//   console.log('object');
		//   this._ss.CustomerInformation.ShowProduct = '8'
		// }

		console.log(this._ss.CustomerInformation);

		const ignoreMinPrice = localStorage.getItem('IgnorMinPrice');

		if (ignoreMinPrice !== null) {
			this.IgnorMinPrice = ignoreMinPrice;
			if (this.IgnorMinPrice == 1) {
				this._ss.CheckMinPrice = 1;
			}
		}

		this.AddProductTrueOrFalse = localStorage.getItem('AddProduct') ?? this.AddProductTrueOrFalse;

		if (this._ss.CustomerInformation.CustNum === '10033') {
			this.AddProductTrueOrFalse = '1';
		}

		this.Admin = localStorage.getItem('Admin') ?? this.Admin;

		if (this.Admin) {
			if (this.Admin.includes('b2b')) {
				this.isB2BAgent = true;
				this.isB2BLeasing = this.Admin === 'b2bL' || this.Admin === 'b2bLM';
				this._ss.AutoMoveHovot = 1;
			}

			if (this.Admin.includes('Catalog')) {
				this.isCatalogAgent = true;
			}
		}

		this.ShowProfit = localStorage.getItem('ShowProfit') ?? this.ShowProfit;

		this.IsHistFirst = localStorage.getItem('IsHistFirst') ?? this.IsHistFirst;

		if (this._ss.CustomerInformation.CustExtra === '1') {
			this.IsHistFirst = '1';
		}

		if ([89, 90, 91, 92].includes(this._ss.DocType)) {
			this.IsHistFirst = null;
		}

		this._ss.SeeTotalPrice = localStorage.getItem('SeeTotalPrice') ?? this._ss.SeeTotalPrice;

		this.productType = localStorage.getItem('view') ?? this.productType;

		if (this.isCatalogAgent) {
			this.productType = 'small';
		}

		this.SeeDateOrNumOfTimes = localStorage.getItem('SeeDateOrNumOfTimes') ?? this.SeeDateOrNumOfTimes;

		const isAnOrder = localStorage.getItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company);

		if (isAnOrder) {
			this.AllOrder = this.AllOrderSwitch = JSON.parse(isAnOrder);
			const dup = this.AllOrder.find(ao => ao.DuplicateOrder === 'true');

			if (dup) {
				this.isDuplicateOrder = true;
				this.duplicateOrderTeudaRemark = dup.TeudaRemark;
			}
		}

		if (!this._ss.allGroupDiscounts.length) {
			const fromLS = localStorage.getItem('allGroupDiscounts');

			if (fromLS) {
				this._ss.allGroupDiscounts = this.allGroupDiscounts = JSON.parse(decompress(fromLS));
				console.log({ groupDiscounts: this.allGroupDiscounts });

				this.handleGroupDiscountsClientAndCompanyFilter();
			} else {
				if (this._ss.CustomerInformation.CustChange8 == '1') {
					this._ss.GetGroupDiscounts().subscribe({
						next: res => {
							if (typeof res == 'string' || !res.recordset.length) {
								console.log({ res, msg: 'getgroupdiscounts failed' });
							} else {
								this._ss.allGroupDiscounts = this.allGroupDiscounts = res.recordset;
								localStorage.setItem('allGroupDiscounts', compress(JSON.stringify(this.allGroupDiscounts)));

								this.handleGroupDiscountsClientAndCompanyFilter();
							}
						},
						error: err => {
							console.log({ msg: 'groupdiscounts error', err });
						},
					});
				}
			}
		} else {
			this.allGroupDiscounts = this._ss.allGroupDiscounts;
			this.handleGroupDiscountsClientAndCompanyFilter();
		}

		if (localStorage.getItem('HasMainGroup') !== null) {
			this.HasMainGroup = localStorage.getItem('HasMainGroup');
			if (this.HasMainGroup === '1') {
				this.performance.push({ name: 'has main group', time: performance.now() });

				this.HasMahlakotMain = 1;

				if (this._ss.SaveMainGroups === null) {
					if (localStorage.getItem('SaveMainGroups') !== null) {
						this._ss.SaveMainGroups = localStorage.getItem('SaveMainGroups');
						this._ss.SaveMainGroups = JSON.parse(this._ss.SaveMainGroups);
						this.GroupsSearch = this._ss.SaveMainGroups;
						this.Groups = this._ss.SaveMainGroups;
					} else {
						this._ss.GetMainGroups().subscribe(res => {
							this.Groups = res;
							this.Groups = this.Groups.recordset;
							for (let x = 0; x < this.Groups.length; x++) {
								this.Groups[x].GroupName = this.Groups[x].mgn;
								this.Groups[x].GroupId = this.Groups[x].mg;
							}

							this.GroupsSearch = this.Groups;
							this._ss.SaveMainGroups = this.Groups;

							localStorage.setItem('SaveMainGroups', JSON.stringify(this._ss.SaveMainGroups));

							this._ss.SecondGroupSecond().subscribe(res => {
								this._ss.AllSavedMahlakot = res;
								this._ss.AllSavedMahlakot = this._ss.AllSavedMahlakot.recordset;
								localStorage.setItem('AllSavedMahlakot', JSON.stringify(this._ss.AllSavedMahlakot));
							});
						});
					}
				} else {
					this.Groups = this._ss.SaveMainGroups;
					this.GroupsSearch = this._ss.SaveMainGroups;
				}
			} else {
				this.GroupCompany = localStorage.getItem('GroupName');
				this.GroupCompany = JSON.parse(this.GroupCompany);

				this.GroupsSearch = this.Groups = this.GroupCompany.filter(gc => gc.company === this._ss.OneClientInfo.company);
			}
		} else {
			this.GroupCompany = localStorage.getItem('GroupName');
			this.GroupCompany = JSON.parse(this.GroupCompany);

			this.GroupsSearch = this.Groups = this.GroupCompany.filter(gc => gc.company === this._ss.OneClientInfo.company);
		}

		this.Mode = this.online;

		if (localStorage.getItem('work') !== null) {
			this.Mode = false;
			this.online = false;
		}

		if (this._ss.CustomerInformation.AlertHearotWhenEnter === '1' && this._ss.OneClientInfo.Hearot) {
			alert(this._ss.OneClientInfo.Hearot);
		}

		// if navigate back to page
		if (this._ss.SpecPriceSs !== null) {
			this.AllProductsSearch = this._ss.SpecPriceSs;

			this.AllProducts = this._ss.BackToProductsFromTeuda;

			this.ChoosenSection = this._ss.BackToProductsFromTeudaSectionName;

			this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.allProductsSearchByDateForSchichim;

			for (const product of this.AllProducts) {
				product.TeudaTotalRow = product.TeudaQuantity = product.TeudaPackQuantity = product.TeudaBonusQuantity = 0;
				product.ChangePrice = product.Price;
				product.ChangeDiscount = product.discount;
			}

			this.ExtraInfoClient = false;
			setTimeout(() => {
				this.postOnInitFunctions();
			}, 200);
		} else {
			if (this._ss.CustomerInformation.RecvVproductsWhenEnter === '1') {
				this.updatingProducts = true;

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

									this._ss.ProductCompany = res.recordset;

									this.updatingProducts = false;

									resolve();
								},
							});
					});
				} catch (error) {
					alert('לא היה ניתן לעדכן את המוצרים, אנא נסה שנית מאוחר יותר');
					// location.reload();
					// this._ss.reloadWhenEnterClientsPage = true;

					this.router.navigate(['clients'], { replaceUrl: true });
					return;
				}
			}

			this.AllProductsSearch = [];
			for (let x = 0; x < this._ss.ProductCompany.length; x++) {
				if (this._ss.ProductCompany[x].company === this._ss.OneClientInfo.company) {
					this._ss.ProductCompany[x].NumOfTimes = 0;
					this._ss.ProductCompany[x].DocNetPrice = 0;
					this._ss.ProductCompany[x].DocPrice = 0;
					this._ss.ProductCompany[x].DocDiscount = 0;
					this._ss.ProductCompany[x].docquantity = 0;
					let str = this._ss.ProductCompany[x].Product_Name;
					let strid = this._ss.ProductCompany[x].ProductId;
					// this._ss.ProductCompany[x].Product_Name = str.toString().toLowerCase()
					this._ss.ProductCompany[x].ProductId = strid.toString().toLowerCase();
					this._ss.ProductCompany[x].present = { icon: true, showContent: false };
					this._ss.ProductCompany[x].TeudaQuantity = 0;
					this._ss.ProductCompany[x].TeudaPackQuantity = 0;
					this._ss.ProductCompany[x].TeudaBonusQuantity = 0;
					this._ss.ProductCompany[x].ChangePrice = this._ss.ProductCompany[x].NetPrice;
					this._ss.ProductCompany[x].ChangeDiscount = this._ss.ProductCompany[x].discount;
					this._ss.ProductCompany[x].TeudaTotalRow = 0;
					this._ss.ProductCompany[x].Heara = 'הוסף הערה...';
					this._ss.ProductCompany[x].ShowPrice = this._ss.ProductCompany[x].Price;
					this.AllProductsSearch.push(this._ss.ProductCompany[x]);
				}
			}

			if (this._ss.CustomerInformation.CustChange8 == '1' && !this._ss.allGroupDiscounts.length) {
				const response = confirm('חלה תקלה בעת חישוב הנחות קבוצתיות, האם לנסות שוב?');

				if (response) {
					this._ss.GetGroupDiscounts().subscribe({
						next: res => {
							if (typeof res == 'string' || !res.recordset.length) {
								console.log({ res, msg: 'getgroupdiscounts failed' });
								alert('לא ניתן לקבל הנחות קבוצתיות בגלל שגיאת שרת');
							} else {
								this._ss.allGroupDiscounts = this.allGroupDiscounts = res.recordset;
								localStorage.setItem('allGroupDiscounts', compress(JSON.stringify(this.allGroupDiscounts)));

								document.location.reload();
							}
						},
						error: err => {
							console.log({ msg: 'groupdiscounts error', err });

							alert('לא ניתן לקבל הנחות קבוצתיות');
						},
					});
				}
			}

			this.handleGroupDiscountsClientAndCompanyFilter();

			let relevantProductIDGR = [];

			if (this.allGroupDiscounts.length) {
				relevantProductIDGR = [...new Set([...this.AllProductsSearch.map(prd => prd.IDGR), ...this.allGroupDiscounts.map(grp => grp.gr)])];
			}
			const relevantDiscounts = this.allGroupDiscounts.filter(grp => relevantProductIDGR.includes(grp.gr));

			const relevantPriceLists = [...new Set(relevantDiscounts.map(grp => grp.pl))];

			console.log({ relevantDiscounts, relevantPriceLists });

			for (let x = 0; x < this._ss.Mehironim.length; x++) {
				const shouldGetPriceListAndDiscountFromGroupDiscounts = relevantPriceLists.includes(this._ss.Mehironim[x].pl);

				if (shouldGetPriceListAndDiscountFromGroupDiscounts) {
					this._ss.Mehironim[x].it = this._ss.Mehironim[x].it.toLowerCase();
					this.FilterMehironim.push({ ...this._ss.Mehironim[x], groupDiscount: relevantDiscounts });

					continue;
				}

				if (this._ss.OneClientInfo.CPL === this._ss.Mehironim[x].pl && this._ss.OneClientInfo.company === this._ss.Mehironim[x].cm) {
					this._ss.Mehironim[x].it = this._ss.Mehironim[x].it.toLowerCase();
					this.FilterMehironim.push(this._ss.Mehironim[x]);
				}
			}

			const productHashMap = this.AllProductsSearch.reduce((acc, product) => {
				acc[product.ProductId] = product;
				return acc;
			}, {});

			let counter = 0;

			// console.log({ mehironim: this.FilterMehironim });

			for (const mehiron of this.FilterMehironim) {
				const product = productHashMap[mehiron.it];

				if (!product) continue;

				if (product.passedCustGroup) continue;

				if (this._ss.CustomerInformation.BlockCopyCustPrice !== '1') {
					product.ShowPrice = product.Price = mehiron.prc;
				}

				product.NetPrice = product.Price * ((100 - mehiron.dsc) / 100);
				product.MinPrice = mehiron.mn;
				product.discount = +Intl.NumberFormat('he-IL', {
					minimumFractionDigits: 0,
					maximumFractionDigits: 2,
				}).format(+mehiron.dsc || 0);
				product.CPP = mehiron.prof;

				if (!mehiron.groupDiscount) continue;

				const isSameIDGRGroupDiscount = mehiron.groupDiscount.find(group => group.gr == product.IDGR && mehiron.pl === group.pl);

				if (!isSameIDGRGroupDiscount) continue;

				counter++;

				//If discount is 0.0001, hack by Yossi to lock pricelist
				product.ChangeDiscount = product.discount = +Intl.NumberFormat('he-IL', {
					minimumFractionDigits: 0,
					maximumFractionDigits: 2,
				}).format(+isSameIDGRGroupDiscount.dsc || 0);

				if (product.ChangeDiscount === 0) {
					product.ChangeDiscount = product.discount = mehiron.dsc;
				}

				product.NetPrice = product.ChangePrice = product.Price * ((100 - product.ChangeDiscount) / 100);
				product.passedCustGroup = true;
			}

			console.log('passed through groupdiscounts: ', counter);

			if (this.online === true && this._ss.CustomerInformation.SkipRequest !== '1') {
				this.performance.push({ name: 'start online', time: performance.now() });

				if ([88, 888].includes(this._ss.DocType)) {
					this.ExtraInfoClient = true;

					// doctype 888 for autolux
					const overrideClientForDoctype888 = this._ss.DocType === 888 ? 99999999 : undefined;

					this._ss.GetAllPricesShirion(overrideClientForDoctype888).subscribe({
						next: (res: any) => {
							console.log(res.recordset);

							this.AllProductsSearch = this._ss.SpecPriceSs = res.recordset;
							for (let z = 0; z < this.AllProductsSearch.length; z++) {
								this.AllProductsSearch[z].present = { icon: true, showContent: false };
								let str = this.AllProductsSearch[z].Product_Name;
								let strid = this.AllProductsSearch[z].ProductId;
								// this.AllProductsSearch[z].Product_Name = str.toString().toLowerCase()
								this.AllProductsSearch[z].ProductId = strid.toString().toLowerCase();
								this.AllProductsSearch[z].TeudaQuantity = 0;
								this.AllProductsSearch[z].TeudaPackQuantity = 0;
								this.AllProductsSearch[z].TeudaBonusQuantity = 0;
								this.AllProductsSearch[z].ChangePrice = this.AllProductsSearch[z].NetPrice;
								this.AllProductsSearch[z].ChangeDiscount = this.AllProductsSearch[z].discount;
								this.AllProductsSearch[z].TeudaTotalRow = 0;
								this.AllProductsSearch[z].ShowPrice = this.AllProductsSearch[z].Price;
								this.AllProductsSearch[z].Heara = 'הוסף הערה...';
							}

							if (this._ss.OneClientInfo.HM === 1 && this.online === true) {
								this.OnMivza = true;
								this._ss.Mivza().subscribe({
									next: res => {
										this.OnMivza = false;

										this._ss.MivzaA = res;
										this._ss.MivzaA = this._ss.MivzaA.recordset;
										for (let z = 0; z < this._ss.MivzaA.length; z++) {
											let str = this._ss.MivzaA[z].ItemCode;
											this._ss.MivzaA[z].ItemCode = str.toString().toLowerCase();
										}
									},
									error: err => {
										this.OnMivza = false;

										alert('בעיה בקבלת מבצעים למוצרים');
									},
								});
							}

							this.AllProducts = this.AllProductsSearch;

							if (this.HasMahlakotMain !== 1) {
								const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

								this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
							}

							this.ExtraInfoClient = false;

							for (let x = 0; x < this.AllProducts.length; x++) {
								this.AllProducts[x].TeudaTotalRow = this.AllProducts[x].TeudaQuantity = this.AllProducts[x].TeudaPackQuantity = this.AllProducts[x].TeudaBonusQuantity = 0;
								this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
								this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
								this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
							}
							setTimeout(() => {
								this.postOnInitFunctions();
							}, 200);
						},
						error: err => {
							const shirionProducts = localStorage.getItem('ShirionProducts');
							if (shirionProducts !== null) {
								this._ss.SpecPriceSs = [];

								this.ShirionProducts = decompress(shirionProducts);
								this.ShirionProducts = JSON.parse(this.ShirionProducts);

								for (let x = 0; x < this.ShirionProducts.length; x++) {
									if (this.ShirionProducts[x].ClientId === this._ss.OneClientInfo.ClientId && this.ShirionProducts[x].company === this._ss.OneClientInfo.company) {
										this._ss.SpecPriceSs.push(this.ShirionProducts[x]);
									}
								}

								this.AllProductsSearch = this._ss.SpecPriceSs;
								for (let z = 0; z < this.AllProductsSearch.length; z++) {
									this.AllProductsSearch[z].present = { icon: true, showContent: false };
									// this.AllProductsSearch[z].ProductIdNoChange = this.AllProductsSearch[z].ProductId
									let str = this.AllProductsSearch[z].Product_Name;
									let strid = this.AllProductsSearch[z].ProductId;
									// this.AllProductsSearch[z].Product_Name = str.toString().toLowerCase()
									this.AllProductsSearch[z].ProductId = strid.toString().toLowerCase();
									this.AllProductsSearch[z].TeudaQuantity = 0;
									this.AllProductsSearch[z].TeudaPackQuantity = 0;
									this.AllProductsSearch[z].TeudaBonusQuantity = 0;
									this.AllProductsSearch[z].ChangePrice = this.AllProductsSearch[z].NetPrice;
									this.AllProductsSearch[z].ChangeDiscount = this.AllProductsSearch[z].discount;
									this.AllProductsSearch[z].TeudaTotalRow = 0;
									this.AllProductsSearch[z].ShowPrice = this.AllProductsSearch[z].Price;
								}

								this.AllProducts = this.AllProductsSearch;

								if (this.HasMahlakotMain !== 1) {
									const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

									this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
								}

								this.ExtraInfoClient = false;

								for (let x = 0; x < this.AllProducts.length; x++) {
									this.AllProducts[x].TeudaTotalRow = 0;
									this.AllProducts[x].TeudaQuantity = 0;
									this.AllProducts[x].TeudaPackQuantity = 0;
									this.AllProducts[x].TeudaBonusQuantity = 0;
									this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
									this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
									this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
								}
								setTimeout(() => {
									this.postOnInitFunctions();
								}, 200);
							} else {
								alert('תקלה בקבלת שריון ');
								this.router.navigate(['clients']);
							}
						},
					});
				} else {
					this.ExtraInfoClient = true;

					if (this._ss.CustomerInformation.SkipRequest === '2') {
						this.timeoutID = window.setTimeout(() => {
							this.prices$.unsubscribe();
							this.getAllPricesError();
						}, 20000);
					}

					this.prices$ = this._ss
						.GetAllPrices()
						.pipe(takeUntil(this.destory$))
						.subscribe({
							next: (res: any) => {
								if (this._ss.CustomerInformation.SkipRequest === '2') {
									clearTimeout(this.timeoutID);
								}

								console.log(res);

								this.Mode = true;

								// this._ss.SpecPriceSs = res
								this._ss.SpecPriceSs = res.recordset;

								if (this._ss.SpecPriceSs.length && this._ss.SpecPriceSs[0].ClientId !== this._ss.OneClientInfo.ClientId) {
									alert('ארעה שגיאה ,הנך מועבר לדף לקוחות , אנא נסה שנית');
									this.router.navigate(['clients']);
								}

								// this.AllProductsSearch = res
								// this.AllProductsSearch = this.AllProductsSearch.recordset
								for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
									this._ss.SpecPriceSs[z].present = { icon: true, showContent: false };
									let str = this._ss.SpecPriceSs[z].Product_Name;
									let strid = this._ss.SpecPriceSs[z].ProductId;
									// this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
									this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase();
									this._ss.SpecPriceSs[z].TeudaQuantity = 0;
									this._ss.SpecPriceSs[z].TeudaPackQuantity = 0;
									this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0;
									this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice;
									this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount;
									this._ss.SpecPriceSs[z].TeudaTotalRow = 0;
									this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...';
									this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price;
								}

								this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs;

								console.log({ _ssSpecPriceSs: this._ss.SpecPriceSs, AllProductsSearch: this.AllProductsSearch });

								console.log(this.AllProductsSearch.filter(item => item.BP || item.BD || item.BB));

								console.log({ UnBlockQty: this._ss.CustomerInformation.UnBlockQty, doctype: this._ss.DocType });

								// Order of products is important
								const map = new Map();

								const prodMapObj = this.AllProductsSearch.reduce((prev, curr) => {
									prev.set(curr.ProductId, curr);
									return prev;
								}, map);

								for (let i = 0; i < this._ss.SpecPriceSs.length; i++) {
									const product = this._ss.SpecPriceSs[i];

									if (prodMapObj.has(product.ProductId)) {
										const prod = prodMapObj.get(product.ProductId);

										// product.NetPrice = product.Price * ((100 - mehiron.dsc) / 100)
										// product.MinPrice = mehiron.mn
										// product.discount =
										// product.CPP = mehiron.prof

										// let obj:any = {}
										if (prod.passedCustGroup) {
											// obj.ChangeDiscount = obj.discount = prod.discount
											// obj.ShowPrice = obj.Price =  prod.Price
											// obj.NetPrice = obj.ChangePrice = prod.NetPrice
											// obj.MinPrice = prod.MinPrice
											// obj.CPP = prod.CPP
											product.passedCustGroup = true;
										}
										prodMapObj.set(product.ProductId, product);
									}
								}

								this.AllProductsSearch = Array.from(prodMapObj.values());

								if (this.AllOrder.length > 0) {
									for (let x = 0; x < this.AllOrder.length; x++) {
										for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
											if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
												this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice;
												this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount;
											}
										}
									}
								}

								if (this._ss.OneClientInfo.Cm !== '0') {
									for (let m = 0; m < this.FilterMigvanFilter.length; m++) {
										let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);
										let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);

										if (data === undefined && data2 !== undefined) {
											this._ss.SpecPriceSs.push(data2);
										}
									}

									this.AllProductsSearch = this._ss.SpecPriceSs;
									this.OnlyRespondVAllProducts = this._ss.SpecPriceSs;

									if (this.AllOrder.length > 0) {
										for (let x = 0; x < this.AllOrder.length; x++) {
											let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
											if (data === undefined) {
											} else {
												this.HelpAllOrderMigvan.push(this.AllOrder[x]);
											}
										}

										this.AllOrder = this.HelpAllOrderMigvan;
									}

									if (this.HasMahlakotMain !== 1) {
										const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

										this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
									}
								} else {
									//--בדיקה לפתיחת מחיר לפי תעודה
									if (this._ss.DocTypeShrion === 2) {
										for (let x = 0; x < this.AllProductsSearch.length; x++) {
											this.AllProductsSearch[x].BP = 0;
											this.AllProductsSearch[x].BD = 0;
										}
									}
									//--בדיקה לפתיחת מחיר לפי תעודה

									this._ss.SpecPriceSs = this.AllProductsSearch;
									this.OnlyRespondVAllProducts = this.AllProductsSearch;
								}

								this.performance.push({ name: 'cm 0', time: performance.now() });

								//--טבלת מבצע
								if (this._ss.OneClientInfo.HM === 1 && this.online === true) {
									this.OnMivza = true;
									this._ss.Mivza().subscribe({
										next: res => {
											this.OnMivza = false;

											this.ExtraInfoClient = false;

											if (this._ss.CustomerInformation.CustExtra1 === '1') {
												this.RefreshMlay();
											}

											this._ss.MivzaA = res;
											this._ss.MivzaA = this._ss.MivzaA.recordset;
											for (let z = 0; z < this._ss.MivzaA.length; z++) {
												let str = this._ss.MivzaA[z].ItemCode;
												this._ss.MivzaA[z].ItemCode = str.toString().toLowerCase();
											}

											if (this._ss.MivzaA.length === 0 && this.OnlyRespondVAllProducts.length !== 0) {
												for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {
													if (this.OnlyRespondVAllProducts[x].discount !== 0) {
														this._ss.MivzaA.push({
															ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
															FromQty: 1,
															ToQty: 99999999,
															PriceGet: this.OnlyRespondVAllProducts[x].Price,
															NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
															DiscountGet: this.OnlyRespondVAllProducts[x].discount,
															BonusGet: 0,
															Level: 1,
															company: this._ss.OneClientInfo.company,
														});
													}
												}
											}
										},
										error: err => {
											this.OnMivza = false;
											this.ExtraInfoClient = false;

											alert('תקלה בקבלת מבצעים למוצרים');
										},
									});
								} else {
									this.ExtraInfoClient = false;

									if (this._ss.CustomerInformation.CustExtra1 === '1') {
										this.RefreshMlay();
									}

									if (this.OnlyRespondVAllProducts.length !== 0) {
										this._ss.MivzaA = [];

										for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {
											if (this.OnlyRespondVAllProducts[x].discount !== 0) {
												this._ss.MivzaA.push({
													ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
													FromQty: 1,
													ToQty: 99999999,
													PriceGet: this.OnlyRespondVAllProducts[x].Price,
													NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
													DiscountGet: this.OnlyRespondVAllProducts[x].discount,
													BonusGet: 0,
													Level: 1,
													company: this._ss.OneClientInfo.company,
												});
											}
										}
									}
								}
								//--טבלת מבצע

								//--נקנו לאחרונה

								if (this.IsHistFirst === '1' && !this.isCatalogAgent) {
									this.performance.push({ name: 'isHistFirst 1', time: performance.now() });
									for (let x = 0; x < this.AllProductsSearch.length; x++) {
										if (this._ss.DocType === 74) {
											this.AllProductsSearch[x].qt = 0;
										}
										if (this.AllProductsSearch[x].NumOfTimes > 0) {
											this.SaveSectionSearch.push(this.AllProductsSearch[x]);
										}
									}

									if (this.SaveSectionSearch.length !== 0) {
										if (this.SeeDateOrNumOfTimes === 'true') {
											this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate;
										} else {
											if (!this._ss.CustomerInformation.SortProductsBy || this._ss.CustomerInformation.SortProductsBy === '0') {
												this.SaveSectionSearch.sort(function (a, b) {
													return b.NumOfTimes - a.NumOfTimes;
												});
											}
										}

										this.SearchProductInAllProducts = true;
										this.ChoosenSection = 'נקנו לאחרונה';
										this.LastBoughtOn = true;

										this.handleSortProducts();

										this.AllProducts = this.SaveSectionSearch;

										if (this.HasMainGroup !== '1') {
											const saveSectionSet = new Set(this.SaveSectionSearch.map(product => product.IGC));

											this.Groups = this.GroupsSearch.filter(group => saveSectionSet.has(group.GroupId));
										}
									} else {
										this.handleSortProducts();
										this.AllProducts = this.AllProductsSearch;

										if (this.HasMahlakotMain !== 1) {
											const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

											this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
										}
									}
								} else {
									this.performance.push({ name: 'isHistFirst 2', time: performance.now() });

									for (let x = 0; x < this.AllProductsSearch.length; x++) {
										if (this._ss.DocType === 74) {
											this.AllProductsSearch[x].qt = 0;
										}
									}
									this.handleSortProducts();
									this.AllProducts = this.AllProductsSearch;

									if (this.HasMahlakotMain !== 1) {
										const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

										this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
									}
								}

								//--נקנו לאחרונה

								this.ExtraInfoClient = false;

								for (let x = 0; x < this.AllProducts.length; x++) {
									this.AllProducts[x].TeudaTotalRow = 0;
									this.AllProducts[x].TeudaQuantity = 0;
									this.AllProducts[x].TeudaPackQuantity = 0;
									this.AllProducts[x].TeudaBonusQuantity = 0;
									this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
									this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
									this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
								}

								this.performance.push({ name: 'before filter', time: performance.now() });
								setTimeout(() => {
									this.postOnInitFunctions();
								}, 200);
							},
							error: err => {
								this.Mode = false;
								/////////
								if (this._ss.AllProductsInfo !== null && this._ss.AllProductsPricess !== null) {
									this._ss.SpecPriceSs = [];

									// for (const price of this._ss.AllProductsPricess) {
									//   price.it = price.toString().toLowerCase()
									// }

									// * hijacked filter to lower the loop counts
									const relevantPrices = this._ss.AllProductsPricess.filter(prdprice => {
										prdprice.it = prdprice.it.toString().toLowerCase();
										return prdprice.ClientId == this._ss.OneClientInfo.ClientId;
									});

									// TODO - refactor to use a map instead of a loop
									for (let x = 0; x < this.AllProductsSearch.length; x++) {
										for (let y = 0; y < relevantPrices.length; y++) {
											// let strid = relevantPrices[y].it
											// relevantPrices[y].it = strid.toString().toLowerCase()
											if (relevantPrices[y].ClientId === this._ss.OneClientInfo.ClientId && relevantPrices[y].it === this.AllProductsSearch[x].ProductId) {
												this.AllProductsSearch[x].Price = relevantPrices[y].prc;

												if (this._ss.CustomerInformation.OfflineLogic === '1') {
													this.AllProductsSearch[x].NetPrice = relevantPrices[y].prc;
													this.AllProductsSearch[x].Price = relevantPrices[y].prc / ((100 - relevantPrices[y].dsc) / 100);
												}

												this.AllProductsSearch[x].discount = relevantPrices[y].dsc;
												this.AllProductsSearch[x].MinPrice = relevantPrices[y].mn;
												this.AllProductsSearch[x].CPP = relevantPrices[y].prof;
												this._ss.SpecPriceSs.push(this.AllProductsSearch[x]);
											}
										}
									}

									for (let x = 0; x < this._ss.AllProductsInfo.length; x++) {
										if (this._ss.AllProductsInfo[x].ClientId === this._ss.OneClientInfo.ClientId && this._ss.AllProductsInfo[x].company === this._ss.OneClientInfo.company) {
											this._ss.SpecPriceSs.push(this._ss.AllProductsInfo[x]);
										}
									}

									console.log(this.AllProductsSearch);
									console.log(this._ss.SpecPriceSs);

									for (let x = 0; x < this.AllProductsSearch.length; x++) {
										for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
											if (this.AllProductsSearch[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this._ss.SpecPriceSs[y].NumOfTimes > 0) {
												this.AllProductsSearch[x] = this._ss.SpecPriceSs[y];
											}
										}
									}

									for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
										this._ss.SpecPriceSs[z].present = { icon: true, showContent: false };
										let str = this._ss.SpecPriceSs[z].Product_Name;
										let strid = this._ss.SpecPriceSs[z].ProductId;
										// this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
										this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase();
										this._ss.SpecPriceSs[z].TeudaQuantity = 0;
										this._ss.SpecPriceSs[z].TeudaPackQuantity = 0;
										this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0;
										this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice;
										this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount;
										this._ss.SpecPriceSs[z].TeudaTotalRow = 0;
										this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...';
										this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price;
									}

									this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs;

									for (let x = 0; x < this._ss.SpecPriceSs.length; x++) {
										for (let y = 0; y < this.AllProductsSearch.length; y++) {
											if (this._ss.SpecPriceSs[x].ProductId === this.AllProductsSearch[y].ProductId) {
												this.AllProductsSearch[y] = this._ss.SpecPriceSs[x];
											}
										}
									}

									if (this.AllOrder.length > 0) {
										for (let x = 0; x < this.AllOrder.length; x++) {
											for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
												if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
													this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice;
													this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount;
												}
											}
										}
									}

									if (this._ss.OneClientInfo.Cm !== '0') {
										for (let m = 0; m < this.FilterMigvanFilter.length; m++) {
											let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);
											let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);

											if (data === undefined && data2 !== undefined) {
												this._ss.SpecPriceSs.push(data2);
											}
										}

										this.AllProductsSearch = this._ss.SpecPriceSs;
										this.OnlyRespondVAllProducts = this._ss.SpecPriceSs;
										if (this.AllOrder.length > 0) {
											for (let x = 0; x < this.AllOrder.length; x++) {
												let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
												if (data === undefined) {
												} else {
													this.HelpAllOrderMigvan.push(this.AllOrder[x]);
												}
											}

											this.AllOrder = this.HelpAllOrderMigvan;
										}

										if (this.HasMahlakotMain !== 1) {
											const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

											this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
										}
									} else {
										//--בדיקה לפתיחת מחיר לפי תעודה
										if (this._ss.DocTypeShrion === 2) {
											for (let x = 0; x < this.AllProductsSearch.length; x++) {
												this.AllProductsSearch[x].BP = 0;
												this.AllProductsSearch[x].BD = 0;
											}
										}
										//--בדיקה לפתיחת מחיר לפי תעודה

										this._ss.SpecPriceSs = this.AllProductsSearch;
										this.OnlyRespondVAllProducts = this.AllProductsSearch;
									}
									//--טבלת מבצע

									this._ss.MivzaA = [];

									for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {
										if (this.OnlyRespondVAllProducts[x].discount !== 0) {
											this._ss.MivzaA.push({
												ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
												FromQty: 1,
												ToQty: 99999999,
												PriceGet: this.OnlyRespondVAllProducts[x].Price,
												NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
												DiscountGet: this.OnlyRespondVAllProducts[x].discount,
												BonusGet: 0,
												Level: 1,
												company: this._ss.OneClientInfo.company,
											});
										}
									}

									//--טבלת מבצע

									//--נקנו לאחרונה

									if (this.IsHistFirst === '1' && !this.isCatalogAgent) {
										for (let x = 0; x < this.AllProductsSearch.length; x++) {
											if (this._ss.DocType === 74) {
												this.AllProductsSearch[x].qt = 0;
											}
											if (this.AllProductsSearch[x].NumOfTimes > 0) {
												this.SaveSectionSearch.push(this.AllProductsSearch[x]);
											}
										}
										if (this.SaveSectionSearch.length !== 0) {
											if (this.SeeDateOrNumOfTimes === 'true') {
												this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate;
											} else {
												if (!this._ss.CustomerInformation.SortProductsBy || this._ss.CustomerInformation.SortProductsBy === '0') {
													this.SaveSectionSearch.sort(function (a, b) {
														return b.NumOfTimes - a.NumOfTimes;
													});
												}
											}

											this.SearchProductInAllProducts = true;
											this.ChoosenSection = 'נקנו לאחרונה';
											this.LastBoughtOn = true;

											this.handleSortProducts();

											this.AllProducts = this.SaveSectionSearch;

											if (this.HasMainGroup !== '1') {
												const saveSectionSet = new Set(this.SaveSectionSearch.map(product => product.IGC));

												this.Groups = this.GroupsSearch.filter(group => saveSectionSet.has(group.GroupId));
											}
										} else {
											this.handleSortProducts();
											this.AllProducts = this.AllProductsSearch;

											if (this.HasMahlakotMain !== 1) {
												const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

												this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
											}
										}
									} else {
										for (let x = 0; x < this.AllProductsSearch.length; x++) {
											if (this._ss.DocType === 74) {
												this.AllProductsSearch[x].qt = 0;
											}
										}
										this.handleSortProducts();
										this.AllProducts = this.AllProductsSearch;

										if (this.HasMahlakotMain !== 1) {
											const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

											this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
										}
									}

									//--נקנו לאחרונה

									this.ExtraInfoClient = false;

									for (let x = 0; x < this.AllProducts.length; x++) {
										this.AllProducts[x].TeudaTotalRow = 0;
										this.AllProducts[x].TeudaQuantity = 0;
										this.AllProducts[x].TeudaPackQuantity = 0;
										this.AllProducts[x].TeudaBonusQuantity = 0;
										this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
										this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
										this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
									}
									setTimeout(() => {
										this.postOnInitFunctions();
									}, 200);
								} else {
									this.handleSortProducts();
									this.AllProducts = this.AllProductsSearch;

									this.ExtraInfoClient = false;
									setTimeout(() => {
										this.postOnInitFunctions();
									}, 200);
								}
							},
						});
				}
			} else {
				this.Mode = this.online;

				if (this._ss.DocType === 88) {
					if (localStorage.getItem('ShirionProducts') !== null) {
						this._ss.SpecPriceSs = [];

						this.ShirionProducts = decompress(localStorage.getItem('ShirionProducts'));
						this.ShirionProducts = JSON.parse(this.ShirionProducts);

						// doctype 888 for autolux
						const overrideClientForDoctype888 = this._ss.DocType === 888 ? 99999999 : undefined;

						for (let x = 0; x < this.ShirionProducts.length; x++) {
							if (this.ShirionProducts[x].ClientId === (overrideClientForDoctype888 || this._ss.OneClientInfo.ClientId) && this.ShirionProducts[x].company === this._ss.OneClientInfo.company) {
								this._ss.SpecPriceSs.push(this.ShirionProducts[x]);
							}
						}

						this.AllProductsSearch = this._ss.SpecPriceSs;
						for (let z = 0; z < this.AllProductsSearch.length; z++) {
							this.AllProductsSearch[z].present = { icon: true, showContent: false };
							// this.AllProductsSearch[z].ProductIdNoChange = this.AllProductsSearch[z].ProductId
							let str = this.AllProductsSearch[z].Product_Name;
							let strid = this.AllProductsSearch[z].ProductId;
							// this.AllProductsSearch[z].Product_Name = str.toString().toLowerCase()
							this.AllProductsSearch[z].ProductId = strid.toString().toLowerCase();
							this.AllProductsSearch[z].TeudaQuantity = 0;
							this.AllProductsSearch[z].TeudaPackQuantity = 0;
							this.AllProductsSearch[z].TeudaBonusQuantity = 0;
							this.AllProductsSearch[z].ChangePrice = this.AllProductsSearch[z].NetPrice;
							this.AllProductsSearch[z].ChangeDiscount = this.AllProductsSearch[z].discount;
							this.AllProductsSearch[z].TeudaTotalRow = 0;
							this.AllProductsSearch[z].Heara = 'הוסף הערה...';
							this.AllProductsSearch[z].ShowPrice = this.AllProductsSearch[z].Price;
						}

						this.AllProducts = this.AllProductsSearch;

						const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

						this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));

						this.ExtraInfoClient = false;

						for (let x = 0; x < this.AllProducts.length; x++) {
							this.AllProducts[x].TeudaTotalRow = 0;
							this.AllProducts[x].TeudaQuantity = 0;
							this.AllProducts[x].TeudaPackQuantity = 0;
							this.AllProducts[x].TeudaBonusQuantity = 0;
							this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
							this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
							this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
						}
						setTimeout(() => {
							this.postOnInitFunctions();
						}, 200);
					} else {
						alert('תקלה בקבלת שריון ');
						this.router.navigate(['clients']);
					}
				} else {
					////
					if (this._ss.AllProductsInfo !== null && this._ss.AllProductsPricess !== null) {
						this._ss.SpecPriceSs = [];

						const relevantPrices = this._ss.AllProductsPricess.filter(prdprice => {
							prdprice.it = prdprice.it.toString().toLowerCase();
							return prdprice.ClientId == this._ss.OneClientInfo.ClientId;
						});

						for (let x = 0; x < this.AllProductsSearch.length; x++) {
							for (let y = 0; y < relevantPrices.length; y++) {
								// let strid = relevantPrices[y].it
								// relevantPrices[y].it = strid.toString().toLowerCase()
								if (relevantPrices[y].it === this.AllProductsSearch[x].ProductId) {
									this.AllProductsSearch[x].Price = relevantPrices[y].prc;
									this.AllProductsSearch[x].discount = relevantPrices[y].dsc;
									this.AllProductsSearch[x].MinPrice = relevantPrices[y].mn;
									this.AllProductsSearch[x].CPP = relevantPrices[y].prof;
									this._ss.SpecPriceSs.push(this.AllProductsSearch[x]);
								}
							}
						}

						for (let x = 0; x < this._ss.AllProductsInfo.length; x++) {
							if (this._ss.AllProductsInfo[x].ClientId === this._ss.OneClientInfo.ClientId && this._ss.AllProductsInfo[x].company === this._ss.OneClientInfo.company) {
								this._ss.SpecPriceSs.push(this._ss.AllProductsInfo[x]);
							}
						}

						this.performance.push({ name: 'before specpricesswithnumoftimes', time: performance.now() });

						const specPriceSsWithNumOfTimes = this._ss.SpecPriceSs.filter(spec => spec.NumOfTimes > 0);

						for (let x = 0; x < this.AllProductsSearch.length; x++) {
							for (let y = 0; y < specPriceSsWithNumOfTimes.length; y++) {
								if (this.AllProductsSearch[x].ProductId === specPriceSsWithNumOfTimes[y].ProductId) {
									this.AllProductsSearch[x] = specPriceSsWithNumOfTimes[y];
								}
							}
						}

						for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
							this._ss.SpecPriceSs[z].present = { icon: true, showContent: false };
							// this._ss.SpecPriceSs[z].ProductIdNoChange = this._ss.SpecPriceSs[z].ProductId
							let str = this._ss.SpecPriceSs[z].Product_Name;
							let strid = this._ss.SpecPriceSs[z].ProductId;
							// this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
							this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase();
							this._ss.SpecPriceSs[z].TeudaQuantity = 0;
							this._ss.SpecPriceSs[z].TeudaPackQuantity = 0;
							this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0;
							this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice;
							this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount;
							this._ss.SpecPriceSs[z].TeudaTotalRow = 0;
							this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...';
							this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price;
						}

						this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs;

						for (let x = 0; x < this._ss.SpecPriceSs.length; x++) {
							for (let y = 0; y < this.AllProductsSearch.length; y++) {
								if (this._ss.SpecPriceSs[x].ProductId === this.AllProductsSearch[y].ProductId) {
									this.AllProductsSearch[y] = this._ss.SpecPriceSs[x];
								}
							}
						}

						if (this.AllOrder.length > 0) {
							for (let x = 0; x < this.AllOrder.length; x++) {
								for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
									if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
										this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice;
										this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount;
									}
								}
							}
						}

						if (this._ss.OneClientInfo.Cm !== '0') {
							for (let m = 0; m < this.FilterMigvanFilter.length; m++) {
								let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);
								let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);

								if (data === undefined && data2 !== undefined) {
									this._ss.SpecPriceSs.push(data2);
								}
							}

							this.AllProductsSearch = this._ss.SpecPriceSs;
							this.OnlyRespondVAllProducts = this._ss.SpecPriceSs;
							if (this.AllOrder.length > 0) {
								for (let x = 0; x < this.AllOrder.length; x++) {
									let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
									if (data === undefined) {
									} else {
										this.HelpAllOrderMigvan.push(this.AllOrder[x]);
									}
								}

								this.AllOrder = this.HelpAllOrderMigvan;
							}

							if (this.HasMahlakotMain !== 1) {
								const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

								this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
							}
						} else {
							//--בדיקה לפתיחת מחיר לפי תעודה
							if (this._ss.DocTypeShrion === 2) {
								for (let x = 0; x < this.AllProductsSearch.length; x++) {
									this.AllProductsSearch[x].BP = 0;
									this.AllProductsSearch[x].BD = 0;
								}
							}
							//--בדיקה לפתיחת מחיר לפי תעודה

							this._ss.SpecPriceSs = this.AllProductsSearch;
							this.OnlyRespondVAllProducts = this.AllProductsSearch;
						}
						//--טבלת מבצע

						this._ss.MivzaA = [];

						for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {
							if (this.OnlyRespondVAllProducts[x].discount !== 0) {
								this._ss.MivzaA.push({
									ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
									FromQty: 1,
									ToQty: 99999999,
									PriceGet: this.OnlyRespondVAllProducts[x].Price,
									NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
									DiscountGet: this.OnlyRespondVAllProducts[x].discount,
									BonusGet: 0,
									Level: 1,
									company: this._ss.OneClientInfo.company,
								});
							}
						}

						//--טבלת מבצע

						this.performance.push({ name: 'after specpricesswithnumoftimes', time: performance.now() });

						//--נקנו לאחרונה

						if (this.IsHistFirst === '1' && !this.isCatalogAgent) {
							for (let x = 0; x < this.AllProductsSearch.length; x++) {
								if (this._ss.DocType === 74) {
									this.AllProductsSearch[x].qt = 0;
								}
								if (this.AllProductsSearch[x].NumOfTimes > 0) {
									this.SaveSectionSearch.push(this.AllProductsSearch[x]);
								}
							}
							if (this.SaveSectionSearch.length !== 0) {
								if (this.SeeDateOrNumOfTimes === 'true') {
									this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate;
								} else {
									if (!this._ss.CustomerInformation.SortProductsBy || this._ss.CustomerInformation.SortProductsBy === '0') {
										this.SaveSectionSearch.sort(function (a, b) {
											return b.NumOfTimes - a.NumOfTimes;
										});
									}
								}

								this.SearchProductInAllProducts = true;
								this.ChoosenSection = 'נקנו לאחרונה';
								this.LastBoughtOn = true;

								this.AllProducts = this.SaveSectionSearch;

								if (this.HasMainGroup !== '1') {
									const saveSectionSet = new Set(this.SaveSectionSearch.map(product => product.IGC));

									this.Groups = this.GroupsSearch.filter(group => saveSectionSet.has(group.GroupId));
								}
							} else {
								this.AllProducts = this.AllProductsSearch;

								if (this.HasMahlakotMain !== 1) {
									const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

									this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
								}
							}
						} else {
							for (let x = 0; x < this.AllProductsSearch.length; x++) {
								if (this._ss.DocType === 74) {
									this.AllProductsSearch[x].qt = 0;
								}
								this.AllProducts = this.AllProductsSearch;
							}

							if (this.HasMahlakotMain !== 1) {
								const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

								this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
							}
						}

						//--נקנו לאחרונה

						this.ExtraInfoClient = false;

						for (let x = 0; x < this.AllProducts.length; x++) {
							this.AllProducts[x].TeudaTotalRow = 0;
							this.AllProducts[x].TeudaQuantity = 0;
							this.AllProducts[x].TeudaPackQuantity = 0;
							this.AllProducts[x].TeudaBonusQuantity = 0;
							this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
							this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
							this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
						}
						setTimeout(() => {
							this.postOnInitFunctions();
						}, 200);
					} else {
						this.AllProducts = this.AllProductsSearch;

						this.ExtraInfoClient = false;

						setTimeout(() => {
							this.postOnInitFunctions();
						}, 200);
					}
				}
			}
		}
	}

	ngOnDestroy() {
		this._ss.performance = [];

		this.destory$.next();
		this.destory$.complete();

		this.cleanupOrFilterOrder();
	}

	cleanupOrFilterOrder() {
		if (this._ss.OneClientInfo) {
			const { ClientId, company } = this._ss.OneClientInfo;

			const shouldKeepOrder = this.AllOrder.filter(order => order.TeudaPackQuantity > 0 || order.TeudaQuantity > 0 || order.TeudaBonusQuantity > 0 || typeof order.SpecialID === 'number');

			if (!shouldKeepOrder.length) {
				localStorage.removeItem('AllOrder' + ClientId + this._ss.DocType + company);
				return;
			}

			if (shouldKeepOrder.length !== this.AllOrder.length) {
				localStorage.setItem('AllOrder' + ClientId + this._ss.DocType + company, JSON.stringify(shouldKeepOrder));
			}
		}
	}

	getAllPricesError() {
		this.Mode = false;

		if (this._ss.AllProductsInfo !== null && this._ss.AllProductsPricess !== null) {
			this._ss.SpecPriceSs = [];

			// * hijacked filter to lower the loop counts
			const relevantPrices = this._ss.AllProductsPricess.filter(prdprice => {
				prdprice.it = prdprice.it.toString().toLowerCase();
				return prdprice.ClientId == this._ss.OneClientInfo.ClientId;
			});

			// TODO - refactor to use a map instead of a loop
			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				for (let y = 0; y < relevantPrices.length; y++) {
					// let strid = relevantPrices[y].it
					// relevantPrices[y].it = strid.toString().toLowerCase()
					if (relevantPrices[y].ClientId === this._ss.OneClientInfo.ClientId && relevantPrices[y].it === this.AllProductsSearch[x].ProductId) {
						this.AllProductsSearch[x].Price = relevantPrices[y].prc;

						if (this._ss.CustomerInformation.OfflineLogic === '1') {
							this.AllProductsSearch[x].NetPrice = relevantPrices[y].prc;
							this.AllProductsSearch[x].Price = relevantPrices[y].prc / ((100 - relevantPrices[y].dsc) / 100);
						}
						this.AllProductsSearch[x].discount = relevantPrices[y].dsc;
						this.AllProductsSearch[x].MinPrice = relevantPrices[y].mn;
						this.AllProductsSearch[x].CPP = relevantPrices[y].prof;
						this._ss.SpecPriceSs.push(this.AllProductsSearch[x]);
					}
				}
			}

			for (let x = 0; x < this._ss.AllProductsInfo.length; x++) {
				if (this._ss.AllProductsInfo[x].ClientId === this._ss.OneClientInfo.ClientId && this._ss.AllProductsInfo[x].company === this._ss.OneClientInfo.company) {
					this._ss.SpecPriceSs.push(this._ss.AllProductsInfo[x]);
				}
			}

			console.log(this.AllProductsSearch);
			console.log(this._ss.SpecPriceSs);

			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
					if (this.AllProductsSearch[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this._ss.SpecPriceSs[y].NumOfTimes > 0) {
						this.AllProductsSearch[x] = this._ss.SpecPriceSs[y];
					}
				}
			}

			for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
				this._ss.SpecPriceSs[z].present = { icon: true, showContent: false };
				let str = this._ss.SpecPriceSs[z].Product_Name;
				let strid = this._ss.SpecPriceSs[z].ProductId;
				// this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
				this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase();
				this._ss.SpecPriceSs[z].TeudaQuantity = 0;
				this._ss.SpecPriceSs[z].TeudaPackQuantity = 0;
				this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0;
				this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice;
				this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount;
				this._ss.SpecPriceSs[z].TeudaTotalRow = 0;
				this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...';
				this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price;
			}

			this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs;

			for (let x = 0; x < this._ss.SpecPriceSs.length; x++) {
				for (let y = 0; y < this.AllProductsSearch.length; y++) {
					if (this._ss.SpecPriceSs[x].ProductId === this.AllProductsSearch[y].ProductId) {
						this.AllProductsSearch[y] = this._ss.SpecPriceSs[x];
					}
				}
			}

			if (this.AllOrder.length > 0) {
				for (let x = 0; x < this.AllOrder.length; x++) {
					for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
						if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
							this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice;
							this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount;
						}
					}
				}
			}

			if (this._ss.OneClientInfo.Cm !== '0') {
				for (let m = 0; m < this.FilterMigvanFilter.length; m++) {
					let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);
					let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this.FilterMigvanFilter[m].it);

					if (data === undefined && data2 !== undefined) {
						this._ss.SpecPriceSs.push(data2);
					}
				}

				this.AllProductsSearch = this._ss.SpecPriceSs;
				this.OnlyRespondVAllProducts = this._ss.SpecPriceSs;
				if (this.AllOrder.length > 0) {
					for (let x = 0; x < this.AllOrder.length; x++) {
						let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
						if (data === undefined) {
						} else {
							this.HelpAllOrderMigvan.push(this.AllOrder[x]);
						}
					}

					this.AllOrder = this.HelpAllOrderMigvan;
				}

				if (this.HasMahlakotMain !== 1) {
					const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

					this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
				}
			} else {
				//--בדיקה לפתיחת מחיר לפי תעודה
				if (this._ss.DocTypeShrion === 2) {
					for (let x = 0; x < this.AllProductsSearch.length; x++) {
						this.AllProductsSearch[x].BP = 0;
						this.AllProductsSearch[x].BD = 0;
					}
				}
				//--בדיקה לפתיחת מחיר לפי תעודה

				this._ss.SpecPriceSs = this.AllProductsSearch;
				this.OnlyRespondVAllProducts = this.AllProductsSearch;
			}
			//--טבלת מבצע

			this._ss.MivzaA = [];

			for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {
				if (this.OnlyRespondVAllProducts[x].discount !== 0) {
					this._ss.MivzaA.push({
						ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
						FromQty: 1,
						ToQty: 99999999,
						PriceGet: this.OnlyRespondVAllProducts[x].Price,
						NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
						DiscountGet: this.OnlyRespondVAllProducts[x].discount,
						BonusGet: 0,
						Level: 1,
						company: this._ss.OneClientInfo.company,
					});
				}
			}

			//--טבלת מבצע

			//--נקנו לאחרונה

			if (this.IsHistFirst === '1' && !this.isCatalogAgent) {
				for (let x = 0; x < this.AllProductsSearch.length; x++) {
					if (this._ss.DocType === 74) {
						this.AllProductsSearch[x].qt = 0;
					}
					if (this.AllProductsSearch[x].NumOfTimes > 0) {
						this.SaveSectionSearch.push(this.AllProductsSearch[x]);
					}
				}
				if (this.SaveSectionSearch.length !== 0) {
					if (this.SeeDateOrNumOfTimes === 'true') {
						this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate;
					} else {
						if (!this._ss.CustomerInformation.SortProductsBy || this._ss.CustomerInformation.SortProductsBy === '0') {
							this.SaveSectionSearch.sort(function (a, b) {
								return b.NumOfTimes - a.NumOfTimes;
							});
						}
					}

					this.SearchProductInAllProducts = true;
					this.ChoosenSection = 'נקנו לאחרונה';
					this.LastBoughtOn = true;

					this.AllProducts = this.SaveSectionSearch;

					if (this.HasMainGroup !== '1') {
						const saveSectionSet = new Set(this.SaveSectionSearch.map(product => product.IGC));

						this.Groups = this.GroupsSearch.filter(group => saveSectionSet.has(group.GroupId));
					}
				} else {
					this.AllProducts = this.AllProductsSearch;

					if (this.HasMahlakotMain !== 1) {
						const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

						this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
					}
				}
			} else {
				for (let x = 0; x < this.AllProductsSearch.length; x++) {
					if (this._ss.DocType === 74) {
						this.AllProductsSearch[x].qt = 0;
					}
					this.AllProducts = this.AllProductsSearch;
				}

				if (this.HasMahlakotMain !== 1) {
					const productIGCSet = new Set(this.AllProductsSearch.map(product => product.IGC));

					this.Groups = this.GroupsSearch = this.GroupsSearch.filter(group => productIGCSet.has(group.GroupId));
				}
			}

			//--נקנו לאחרונה

			this.ExtraInfoClient = false;

			for (let x = 0; x < this.AllProducts.length; x++) {
				this.AllProducts[x].TeudaTotalRow = 0;
				this.AllProducts[x].TeudaQuantity = 0;
				this.AllProducts[x].TeudaPackQuantity = 0;
				this.AllProducts[x].TeudaBonusQuantity = 0;
				this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
				this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
				this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
			}
			setTimeout(() => {
				this.postOnInitFunctions();
			}, 200);
		} else {
			this.AllProducts = this.AllProductsSearch;

			this.ExtraInfoClient = false;
			setTimeout(() => {
				this.postOnInitFunctions();
			}, 200);
		}
	}

	async getAllProductsFirst() {
		await new Promise<void>((resolve, reject) => {
			this._ss.GetAllProducts().subscribe({
				next: res => {
					if (typeof res === 'string') {
						return reject();
					}

					this.AllProducts = res.recordset;

					localStorage.setItem('AllProducts', compress(JSON.stringify(this.AllProducts)));

					return resolve();
				},
				error: err => {
					return reject();
				},
			});
		});
	}

	isConnectionFastEnough() {
		return (window && window?.navigator && window.navigator['connection'] && window.navigator['connection']['downlink'] && window.navigator['connection']['downlink'] > 0.5) ?? true;
	}

	returnSearchOptionInitialSelected() {
		switch (this._ss.CustomerInformation?.CustChange5) {
			case '0':
			case undefined:
				return '';

			case '1':
				return 'Name';

			case '2':
				return 'Code';

			case '3':
				return 'Barcode';

			default:
				return '';
		}
	}

	FilterProductName() {
		// TODO Check if can be replaced
		// for (let i = 0; i < this.AllProductsSearch.length; i++) {
		//   product.Product_NameFilterd = product.Product_Name.replace(/[\/r]/gi,"")
		// }

		if (this._ss.BackToProductsFromTeuda) return;

		const shouldSkipCharacter = (str: string): boolean => ['/', 'r', 'x', '+', '-', '*', '.'].includes(str);

		for (let x = 0; x < this.AllProductsSearch.length; x++) {
			const product = this.AllProductsSearch[x];

			if (product.Product_Name) {
				product.Product_Name = String(product.Product_Name).normalize('NFKD');
				product.Product_NameFilterd = (product.Product_Name as string).toLowerCase();
			} else {
				console.log({ productWithoutName: product });
				product.Product_Name = product.ProductId || '';
			}
			if (product.ProductId) {
				product.ProductId = String(product.ProductId).normalize('NFKD');
				product.ProductIdFilterd = product.ProductId.toLowerCase();
			} else {
				console.log({ productWithoutID: product });
				product.ProductId = product.Product_Name || '';
			}

			for (let y = 0; y < product.Product_NameFilterd?.length; y++) {
				if (shouldSkipCharacter(product.Product_NameFilterd.slice(y, y + 1))) {
					product.Product_NameFilterd = product.Product_NameFilterd.slice(0, y) + product.Product_NameFilterd.slice(y + 1);
				}
			}

			for (let y = 0; y < product.ProductIdFilterd?.length; y++) {
				if (shouldSkipCharacter(product.ProductIdFilterd.slice(y, y + 1))) {
					product.ProductIdFilterd = product.ProductIdFilterd.slice(0, y) + product.ProductIdFilterd.slice(y + 1);
				}
			}
		}

		this._ss.performance.push({ name: 'filter finish', time: performance.now() });
	}

	ShowTotal() {
		if (this._ss.SeeTotalPrice === '1') {
			this._ss.SeeTotalPrice = '0';
		} else {
			this._ss.SeeTotalPrice = '1';
		}
	}

	Heshbonit;
	HeshbonitClickPop = false;
	loadingHeshbonit = false;

	HeshbonitClick(DocDocNum, DocDocType, Company) {
		this.HeshbonitClickPop = true;
		this.loadingHeshbonit = true;
		this.Heshbonit = [];

		this._ss.GetOneTeudaAgentNew({ DocDocNum, DocDocType }, Company).subscribe({
			next: (res: any) => {
				this.loadingHeshbonit = false;
				if (typeof res === 'string') {
					return;
				}

				this.Heshbonit = res.recordset;
				setTimeout(() => {
					this.rightSideOfTableHistoriyaOrDohotPopupTable.nativeElement.scrollIntoView();
				}, 10);
			},
			error: () => {
				this.loadingHeshbonit = false;
			},
		});
	}

	CloseHeshbonitPop() {
		this.HeshbonitClickPop = false;
	}

	qtnumhelp = 0;
	BDnumhelp = 0;
	BPnumhelp = 0;
	BBnumhelp = 0;
	CloseKeybord(product, i) {
		this.showPresentContent(i);

		setTimeout(() => {
			this.GeneralFunction();
		}, 200);
	}

	StockAlert = false;

	CloseStockAlert() {
		this.StockAlert = false;
	}

	ProductPackOptions;
	ProductPackOptionsPop = false;
	Kamot;

	GetItemPackOptions(ProductId, event) {
		this.Kamot = ProductId;

		this.ProductPackOptions = [];

		this._ss.GetPackOptionsService(ProductId).subscribe(res => {
			this.ProductPackOptions = res;
			this.ProductPackOptions = this.ProductPackOptions.recordset;

			if (this.ProductPackOptions.length > 1) {
				this.ProductPackOptionsPop = true;
			}
		});
	}

	CloseProductKmotPop() {
		this.ProductPackOptionsPop = false;
	}

	ChangeKamotProduct(ProductID, UnitPerPack, PriceChange, Unit) {
		if (PriceChange === 0) {
			PriceChange = 1;
		}

		for (let x = 0; x < this.AllProducts.length; x++) {
			if (this.AllProducts[x].ProductId === ProductID) {
				this.AllProducts[x].ItemPack = UnitPerPack;
				this.AllProducts[x].Unit = Unit;
				this.AllProducts[x].Price *= PriceChange;
				this.AllProducts[x].NetPrice *= PriceChange;
			}
		}

		for (let x = 0; x < this.AllOrder.length; x++) {
			if (this.AllOrder[x].ProductId === ProductID) {
				this.AllOrder[x].ItemPack = UnitPerPack;
				this.AllOrder[x].Price *= PriceChange;
				this.AllOrder[x].Unit = Unit;
			}
		}

		for (let x = 0; x < this.AllProductsSearch.length; x++) {
			if (this.AllProductsSearch[x].ProductId === ProductID) {
				this.AllProductsSearch[x].ItemPack = UnitPerPack;
				this.AllProductsSearch[x].Unit = Unit;
				this.AllProductsSearch[x].Price *= PriceChange;
				this.AllProductsSearch[x].NetPrice *= PriceChange;
			}
		}

		for (let x = 0; x < this.SaveSectionSearch.length; x++) {
			if (this.SaveSectionSearch[x].ProductId === ProductID) {
				this.SaveSectionSearch[x].ItemPack = UnitPerPack;
				this.SaveSectionSearch[x].Unit = Unit;
				this.SaveSectionSearch[x].Price *= PriceChange;
				this.SaveSectionSearch[x].NetPrice *= PriceChange;
			}
		}

		let data = this.AllOrder.find(ob => ob.ProductId === ProductID);

		if (data) {
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].TeudaPackQuantity * UnitPerPack;
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice *
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].Price;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
		}

		this.GeneralFunction();

		this.ProductPackOptionsPop = false;
	}

	ChangeKamotProductInput(ProductID) {
		if (this.form.controls['ItemPackInput'].value !== null) {
			for (let x = 0; x < this.AllProducts.length; x++) {
				if (this.AllProducts[x].ProductId === ProductID) {
					this.AllProducts[x].ItemPack = this.form.controls['ItemPackInput'].value;
				}
			}

			for (let x = 0; x < this.AllOrder.length; x++) {
				if (this.AllOrder[x].ProductId === ProductID) {
					this.AllOrder[x].ItemPack = this.form.controls['ItemPackInput'].value;
				}
			}

			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				if (this.AllProductsSearch[x].ProductId === ProductID) {
					this.AllProductsSearch[x].ItemPack = this.form.controls['ItemPackInput'].value;
				}
			}

			for (let x = 0; x < this.SaveSectionSearch.length; x++) {
				if (this.SaveSectionSearch[x].ProductId === ProductID) {
					this.SaveSectionSearch[x].ItemPack = this.form.controls['ItemPackInput'].value;
				}
			}

			let data = this.AllOrder.find(ob => ob.ProductId === ProductID);

			if (data) {
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice =
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].TeudaPackQuantity * this.form.controls['ItemPackInput'].value;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice =
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice *
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].Price;
				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}

			this.GeneralFunction();
		} else {
			for (let x = 0; x < this.AllProducts.length; x++) {
				if (this.AllProducts[x].ProductId === ProductID) {
					this.AllProducts[x].ItemPack = 1;
				}
			}

			for (let x = 0; x < this.AllOrder.length; x++) {
				if (this.AllOrder[x].ProductId === ProductID) {
					this.AllOrder[x].ItemPack = 1;
				}
			}

			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				if (this.AllProductsSearch[x].ProductId === ProductID) {
					this.AllProductsSearch[x].ItemPack = 1;
				}
			}

			for (let x = 0; x < this.SaveSectionSearch.length; x++) {
				if (this.SaveSectionSearch[x].ProductId === ProductID) {
					this.SaveSectionSearch[x].ItemPack = 1;
				}
			}

			let data = this.AllOrder.find(ob => ob.ProductId === ProductID);

			if (data) {
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice =
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].TeudaPackQuantity * 1;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice =
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice *
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].Price;
				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}

			this.GeneralFunction();
		}
	}

	FilterGroup = [];

	FilterGroups(mg) {
		this.Groups = [];
		this.GroupsSearch = [];

		if (this._ss.AllSavedMahlakot === null) {
			if (localStorage.getItem('AllSavedMahlakot') !== null) {
				this._ss.AllSavedMahlakot = localStorage.getItem('AllSavedMahlakot');
				this._ss.AllSavedMahlakot = JSON.parse(this._ss.AllSavedMahlakot);

				for (let x = 0; x < this._ss.AllSavedMahlakot.length; x++) {
					if (this._ss.AllSavedMahlakot[x].mg === mg) {
						this.Groups.push(this._ss.AllSavedMahlakot[x]);
					}
				}
				this.GroupsSearch = this.Groups;
			} else {
				this._ss.SecondGroupSecond().subscribe(res => {
					this._ss.AllSavedMahlakot = res;
					this._ss.AllSavedMahlakot = this._ss.AllSavedMahlakot.recordset;
					localStorage.setItem('AllSavedMahlakot', JSON.stringify(this._ss.AllSavedMahlakot));
					for (let x = 0; x < this._ss.AllSavedMahlakot.length; x++) {
						if (this._ss.AllSavedMahlakot[x].mg === mg) {
							this.Groups.push(this._ss.AllSavedMahlakot[x]);
						}
					}
					this.GroupsSearch = this.Groups;
				});
			}
		} else {
			for (let x = 0; x < this._ss.AllSavedMahlakot.length; x++) {
				if (this._ss.AllSavedMahlakot[x].mg === mg) {
					this.Groups.push(this._ss.AllSavedMahlakot[x]);
				}
			}
			this.GroupsSearch = this.Groups;
		}
	}

	OpenSanen() {
		this.showSortPopupSanen = true;

		setTimeout(() => {
			for (let x = 0; x < this.ItemRxtraSanenArray.length; x++) {
				if (document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1) !== null) {
					document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1).style.backgroundColor = '#38D88B';
				}
			}
		}, 150);
	}

	itemExtraObject = {
		itemExtra1: [],
		itemExtra2: [],
		itemExtra3: [],
		itemExtra4: [],
		itemExtra5: [],
	};

	itemExtraChosen = 0;

	SanenChecked(ItemExtra1) {
		window.scrollTo(0, 0);
		this.ProductCard = false;
		this.SearchErrorPop = false;
		this.SearchProductInAllProducts = true;
		this.ChoosenSection = 'מוצרים מסינון';
		this.AllProducts = [];
		this.SaveSectionSearch = [];
		this.FormReset();

		let data = this.ItemRxtraSanenArray.find(ob => ob.ItemExtra1 === ItemExtra1);

		const element = document.getElementById(ItemExtra1);

		if (data === undefined) {
			this.ItemRxtraSanenArray.push({ ItemExtra1: ItemExtra1 });

			if (element) element.style.backgroundColor = '#38D88B';
		} else {
			this.ItemRxtraSanenArray.splice(this.ItemRxtraSanenArray.indexOf(this.ItemRxtraSanenArray.find(ob => ob.ItemExtra1 === ItemExtra1)), 1);

			if (element) element.style.backgroundColor = 'white';
		}

		if (!this.ItemRxtraSanenArray.length) {
			this.AllProducts = this.AllProductsSearch;
		} else {
			for (let x = 0; x < this.ItemRxtraSanenArray.length; x++) {
				for (let y = 0; y < this.AllProductsSearch.length; y++) {
					if (this.ItemRxtraSanenArray[x].ItemExtra1 === this.AllProductsSearch[y].ItemExtra1) {
						this.AllProducts.push(this.AllProductsSearch[y]);

						this.SaveSectionSearch.push(this.AllProductsSearch[y]);
					}
				}
			}
		}

		setTimeout(() => {
			this.GeneralFunction();
		}, 100);
	}

	// TODO refactor all search functions into one modular function. No need for 300 lines of the same thing

	SearchItemExtra() {
		this.ItemExtraOne = [];

		let searchInputValue = this.form.controls['ExtraSearch']?.value;

		if (searchInputValue) {
			searchInputValue = searchInputValue.toLowerCase();
		}

		const arrayToSearch = this.ItemExtraOneSearch;

		const arrayForDisplay = this.ItemExtraOne;

		if (!searchInputValue) {
			this.ItemExtraOne = arrayToSearch;
		}

		console.log('object');

		if (searchInputValue && searchInputValue.length <= 2) {
			for (let i = 0; i < arrayToSearch.length; i++) {
				if (arrayToSearch[i].slice(0, searchInputValue.length).toLowerCase() === searchInputValue) {
					arrayForDisplay.push(arrayToSearch[i]);
				}
			}
		}

		if (searchInputValue && searchInputValue.length > 2) {
			const splitValue = searchInputValue.split(' ');

			for (let i = 0; i < arrayToSearch.length; i++) {
				let counter = 0;

				const prodWithoutSpaces = arrayToSearch[i].replace(/\s/g, '').toLowerCase();

				// V8 optimizes this if statement
				if (typeof prodWithoutSpaces === 'string') {
					for (let j = 0; j < splitValue.length; j++) {
						if (prodWithoutSpaces && prodWithoutSpaces.indexOf(splitValue[j]) > -1) {
							counter++;
						}
					}
				}

				if (counter === splitValue.length) {
					arrayForDisplay.push(arrayToSearch[i]);
				}
			}
		}

		setTimeout(() => {
			for (let x = 0; x < this.ItemRxtraSanenArray.length; x++) {
				if (document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1) !== null) {
					document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1).style.backgroundColor = '#38D88B';
				}
			}
		}, 150);
	}

	CloseSanen() {
		this.showSortPopupSanen = false;
	}

	MoveToDohot() {
		this._ss.BackToProductsFromTeuda = this.AllProducts;
		this._ss.BackToProductsFromTeudaSectionName = this.ChoosenSection;

		this._ss.FromProductsToDohot = true;
		this.router.navigate(['dohot']);
	}

	MoveToDailyReport() {
		this.router.navigate(['daily-report']);
	}

	BackToHome() {
		this.router.navigate(['home'], { replaceUrl: true });
	}

	NoAmount = [];

	MoveToTeuda() {
		console.log(this.AllOrder);

		if (this.isB2BAgent && this._ss.CustomerInformation.MinimumTotalOrderB2B) {
			const shouldPrompt = /\?/.test(this._ss.CustomerInformation.MinimumTotalOrderB2B);

			const shouldCalculateCustDiscount = /%/.test(this._ss.CustomerInformation.MinimumTotalOrderB2B);

			const calc: string | number = shouldCalculateCustDiscount ? this._ss.OneClientInfo.CustDiscount : 0;

			const checkAgainst: string = this._ss.CustomerInformation.MinimumTotalOrderB2B.replace(/%\?/g, '');

			if (this.TotalSumOAllOrder * (1 - +calc / 100) < +checkAgainst) {
				if (shouldPrompt) {
					const q = prompt('סכום התעודה קטן מסכום מינימום הנדרש, האם להמשיך?');
					if (!q) return;
				} else {
					alert('סכום התעודה קטן מהסכום המינימלי: ' + checkAgainst + '. אנא הוסף מוצרים כדי להשלים את התעודה.');
					return;
				}
			}
		}

		this.NoAmount = this.AllOrder.filter(order => order.TeudaPackQuantity > 0 || order.TeudaQuantity > 0 || order.TeudaBonusQuantity > 0 || order.SpecialID);

		if (!this.NoAmount.length) {
			this.ShowMainTeudaIcon = true;
			alert('חייב להזין כמות או בונוס');
			return;
		}

		this._ss.BackToProductsFromTeuda = this.AllProducts;
		this._ss.allProductsSearchForTeudaCheck = this.AllProductsSearch;
		this._ss.allProductsSearchByDateForSchichim = this.SaveSectionSearchOnlySpecPricessOrderByDate;
		this._ss.BackToProductsFromTeudaSectionName = this.ChoosenSection;

		this.ShowMainTeudaIcon = false;

		if (this._ss.DocType === 555 && this.AllOrder.length > 1) {
			this.ShowMainTeudaIcon = true;
			this.InOrderProducts();
			alert('הזמנת רקלמציה יכולה להכיל רק מוצר אחד, אנא בחר איזה מוצר להוריד');
			return;
		}

		if (this._ss.OrderInProcess === false) {
			this.AllOrder = this.NoAmount;
			for (let x = 0; x < this.AllOrder.length; x++) {
				for (let y = 0; y < this.AllProductsSearch.length; y++) {
					if (this.AllOrder[x].ProductId === this.AllProductsSearch[y].ProductId) {
						this.AllOrder[x].PermPrice = this.AllProductsSearch[y].ShowPrice;
					}
				}
			}
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

			this.router.navigate(['teuda']);
		} else {
			this.ShowMainTeudaIcon = true;
			alert('תעודה בתהליך אנא המתן');
		}
	}

	BackToClients() {
		this.router.navigate(['clients']);
	}

	MoveToHovot() {
		this._ss.BackToProductsFromTeuda = this.AllProducts;
		this._ss.BackToProductsFromTeudaSectionName = this.ChoosenSection;
		this._ss.allProductsSearchForTeudaCheck = this.AllProductsSearch;
		this._ss.allProductsSearchByDateForSchichim = this.SaveSectionSearchOnlySpecPricessOrderByDate;

		this._ss.BackFromClientCard = true;

		this._ss.GetOneClientInfoDebt(this._ss.OneClientInfo.ClientId).subscribe((res: any) => {
			this._ss.OneClientInfoDebt = res.recordset;

			this.router.navigate(['client-hovot']);
		});
	}

	MoveToClientCard() {
		this._ss.BackToProductsFromTeuda = this.AllProducts;
		this._ss.BackToProductsFromTeudaSectionName = this.ChoosenSection;
		this._ss.allProductsSearchForTeudaCheck = this.AllProductsSearch;
		this._ss.allProductsSearchByDateForSchichim = this.SaveSectionSearchOnlySpecPricessOrderByDate;

		this._ss.BackFromClientCard = true;
		if (this.isB2BAgent) {
			this._ss.AutoMoveHovot = 1;
		}
		this.router.navigate(['client-card']);
	}

	SearchClear() {
		this.form.controls['HearaForProduct'].reset();
		this.form.controls['ChangeDiscount'].reset();
		this.form.controls['ChangePrice'].reset();
		this.form.controls['Yehidot'].reset();
		this.form.controls['Arizot'].reset();
		this.form.controls['ProductSearch'].reset();
		this.form.controls['SectionSearch'].reset();
		this.form.controls['Bonus'].reset();
		this.form.controls['ExtraSearch'].reset();
		this.form.controls['NewProductAdd'].reset();
		this.form.controls['NewProductAddKamot'].reset();
		this.form.controls['NewProductAddPrice'].reset();
		this.form.controls['NewProductAddHeara'].reset();

		this.AllProducts = [];
		this.ProductCard = false;
		this.SearchErrorPop = false;

		if (this.SearchProductInAllProducts === false) {
			this.AllProducts = this.AllProductsSearch;
		} else {
			this.AllProducts = this.SaveSectionSearch;
		}

		if (this.selectedGroup.GroupId) {
			this.AllProducts = this.AllProducts.filter(product => product.IGC === this.selectedGroup.GroupId);
		}

		setTimeout(() => {
			document.getElementById('productsearch').focus();
			this.GeneralFunction();
		}, 100);
	}

	ScrollUp() {
		window.scrollTo(0, 0);
	}

	prevent(e) {
		e.preventDefault();
	}

	FormReset() {
		this.form.controls['ItemPackInput'].reset();
		this.form.controls['Yehidot'].reset();
		this.form.controls['Arizot'].reset();
		this.form.controls['Bonus'].reset();
		this.form.controls['BonusArizot'].reset();
		this.form.controls['ChangePrice'].reset();
		this.form.controls['ChangeDiscount'].reset();
		this.form.controls['HearaForProduct'].reset();
		this.form.controls['SectionSearch'].reset();
		this.form.controls['Yehidot'].reset();
		this.form.controls['Arizot'].reset();
	}

	ExtraMlayClient = false;
	RefreshMlay() {
		this.virtualScroll.scrollToIndex(0);
		this.ExtraMlayClient = true;
		if (this._ss.burgerMenu) this.showHideMenu(false);

		this.showHideSortBlock(false);

		this.FormReset();
		this._ss.RefreshMlayService().subscribe({
			next: res => {
				this.Mlayres = res;
				this.Mlayres = this.Mlayres.recordset;
				for (let x = 0; x < this.AllProductsSearch.length; x++) {
					for (let y = 0; y < this.Mlayres.length; y++) {
						if (this.Mlayres[y].it === this.AllProductsSearch[x].ProductId) {
							this.AllProductsSearch[x].Stock = this.Mlayres[y].mly;
						}
					}
				}

				for (let x = 0; x < this.AllProducts.length; x++) {
					for (let y = 0; y < this.Mlayres.length; y++) {
						if (this.Mlayres[y].it === this.AllProducts[x].ProductId) {
							this.AllProducts[x].Stock = this.Mlayres[y].mly;
						}
					}
				}

				this.MlayReg = false;

				this.ExtraMlayClient = false;
			},
			error: err => {
				this.Mlayres = [];

				for (let x = 0; x < this.AllProductsSearch.length; x++) {
					for (let y = 0; y < this.Mlayres.length; y++) {
						if (this.Mlayres[y].it === this.AllProductsSearch[x].ProductId) {
							this.AllProductsSearch[x].Stock = this.Mlayres[y].mly;
						}
					}
				}

				for (let x = 0; x < this.AllProducts.length; x++) {
					for (let y = 0; y < this.Mlayres.length; y++) {
						if (this.Mlayres[y].it === this.AllProducts[x].ProductId) {
							this.AllProducts[x].Stock = this.Mlayres[y].mly;
						}
					}
				}

				this.MlayReg = false;

				this.ExtraMlayClient = false;
			},
		});
	}

	MlayMinusPlus() {
		this.virtualScroll.scrollToIndex(0);
		this.ExtraInfoClient = true;

		this.ProductCard = false;
		this.SearchErrorPop = false;
		this.showHideSortBlock(false);
		this.AllProducts = [];
		this.SearchProductInAllProducts = false;
		this.ChoosenSection = 'כל המוצרים';

		this.FormReset();

		// Assign variable so sort can get closured value
		const mlayReg = this.MlayReg;

		// Don't mutate original Array with .sort()
		this.AllProducts = [...this.AllProductsSearch].sort(function (a, b) {
			return mlayReg ? a.Stock - b.Stock : b.Stock - a.Stock;
		});

		this.MlayReg = !this.MlayReg;

		setTimeout(() => {
			// this.AllProducts = this.AllProductsSearch
			this.ExtraInfoClient = false;
			this.GeneralFunction();
		}, 500);

		this.showHideSortPopup(false, 'remember');
	}

	InOrderProducts() {
		this.virtualScroll.scrollToIndex(0);
		window.scrollTo(0, 0);
		this.ProductCard = false;
		this.SearchErrorPop = false;
		this.SearchProductInAllProducts = true;
		this.ChoosenSection = 'מוצרים בסל';
		this.AllProducts = [];
		this.SaveSectionSearch = [];
		this.FormReset();

		this.LastBoughtOn = false;

		for (let x = 0; x < this.AllOrder.length; x++) {
			for (let y = 0; y < this.AllProductsSearch.length; y++) {
				if (this.AllProductsSearch[y].ProductId === this.AllOrder[x].ProductId) {
					this.SaveSectionSearch.push(this.AllProductsSearch[y]);
					break;
				}
			}
		}

		for (let x = 0; x < this.SaveSectionSearch.length; x++) {
			this.AllProducts.push(this.SaveSectionSearch[x]);
			this.show[x] = false;
		}

		const allProductsSet = new Set(this.AllProducts.map(product => product.IGC));

		this.Groups = this.GroupsSearch.filter(group => allProductsSet.has(group.GroupId));

		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].present.showContent = false;
		}
		this.GeneralFunction();

		setTimeout(() => {
			if (this.AllProducts.length === 0) {
				this.SearchErrorPop = true;
			}
		}, 200);
	}

	preventPropagation(e: Event) {
		e.stopPropagation();
	}

	InMivzaProducts() {
		this.virtualScroll.scrollToIndex(0);
		window.scrollTo(0, 0);
		this.ProductCard = false;
		this.SearchErrorPop = false;
		this.SearchProductInAllProducts = true;
		this.ChoosenSection = 'מוצרים במבצע';
		this.AllProducts = [];
		this.SaveSectionSearch = [];
		this.FormReset();

		this.LastBoughtOn = false;

		for (let y = 0; y < this.AllProductsSearch.length; y++) {
			if (this.AllProductsSearch[y].RE.length > 1) {
				this.SaveSectionSearch.push(this.AllProductsSearch[y]);
			}
		}

		for (let x = 0; x < this.SaveSectionSearch.length; x++) {
			this.AllProducts.push(this.SaveSectionSearch[x]);
			this.show[x] = false;
		}

		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].present.showContent = false;
		}
		this.GeneralFunction();

		setTimeout(() => {
			if (this.AllProducts.length === 0) {
				this.SearchErrorPop = true;
			}
		}, 200);
	}

	ItemExtraClicked(ItemExtra1) {
		window.scrollTo(0, 0);
		this.ProductCard = false;

		this.SearchErrorPop = false;
		this.SearchProductInAllProducts = true;
		this.ChoosenSection = ItemExtra1;
		this.AllProducts = [];
		this.SaveSectionSearch = [];

		this.form.reset();

		this.form.controls['SearchOptions'].reset('');

		for (let x = 0; x < this.AllProductsSearch.length; x++) {
			if (this.AllProductsSearch[x].ItemExtra1 === ItemExtra1) {
				this.AllProducts.push(this.AllProductsSearch[x]);
				this.show[x] = false;
			}
		}

		for (let x = 0; x < this.AllProductsSearch.length; x++) {
			if (this.AllProductsSearch[x].ItemExtra1 === ItemExtra1) {
				this.SaveSectionSearch.push(this.AllProductsSearch[x]);
			}
		}

		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].present.showContent = false;
		}

		this.GeneralFunction();

		setTimeout(() => {
			if (this.SaveSectionSearch.length === 0) {
				this.SearchErrorPop = true;
			}
		}, 500);
	}

	selectedGroup = { GroupId: '', GroupName: '' };

	ShowChosenMahlaka(GroupId, GroupName) {
		this.selectedGroup = { GroupId, GroupName };
		this.virtualScroll.scrollToIndex(0);
		const sectionSearchValue = this.form.controls['SectionSearch'].value;

		const grp = this.GroupsSearch.find(gs => gs.GroupId === GroupId);

		if (grp) {
			grp.visitedThisSession = true;
		}

		if (this.HasMahlakotMain === 1) {
			this.FilterGroups(GroupId);
			this.HasMahlakotMain = 0;
			this.form.controls['SectionSearch'].reset();
			return;
		}

		window.scrollTo(0, 0);
		this.ProductCard = false;
		this.SearchErrorPop = false;
		this.SearchProductInAllProducts = true;
		this.ChoosenSection = GroupName;
		this.AllProducts = [];
		this.SaveSectionSearch = [];
		this.SaveMahlakotShichim = [];

		this.form.reset();

		this.form.controls['SearchOptions'].reset('');

		this.form.controls['SectionSearch'].setValue(sectionSearchValue);

		if (this.LastBoughtOn === false) {
			this.SaveSectionSearch = [];

			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				this.show[x] = false;
				if (this.AllProductsSearch[x].IGC === GroupId) {
					this.AllProducts.push(this.AllProductsSearch[x]);
				}
			}

			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				if (this.AllProductsSearch[x].IGC === GroupId) {
					this.SaveSectionSearch.push(this.AllProductsSearch[x]);
				}
			}
		} else {
			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				if (this.AllProductsSearch[x].NumOfTimes > 0) {
					this.SaveSectionSearch.push(this.AllProductsSearch[x]);
				}
			}

			for (let x = 0; x < this.SaveSectionSearch.length; x++) {
				this.show[x] = false;
				if (this.SaveSectionSearch[x].IGC === GroupId) {
					this.SaveMahlakotShichim.push(this.SaveSectionSearch[x]);

					this.AllProducts.push(this.SaveSectionSearch[x]);
				}
			}

			this.SaveSectionSearch = this.SaveMahlakotShichim;
		}

		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].present.showContent = false;
		}
		this.GeneralFunction();

		setTimeout(() => {
			if (this.GroupsSearch.length === 0) {
				this.SearchErrorPop = true;
			}
		}, 500);

		setTimeout(() => {
			if (this.SaveSectionSearch.length === 0) {
				this.SearchErrorPop = true;
			}
		}, 500);
	}

	handleFilterButton(mode: 'popularOrAll' | 'basket') {
		if (mode === 'basket') {
			this.InOrderProducts();
			return;
		}

		if (this.LastBoughtOn) {
			this.KolHamozarim();
		} else {
			let num = 0;

			if (this._ss.CustomerInformation.PopularDefault) {
				num = +this._ss.CustomerInformation.PopularDefault;
			}

			this.Shchichim(num);
		}

		if (this.selectedGroup.GroupName) {
			const { GroupName, GroupId } = this.selectedGroup;
			this.AllProducts = this.AllProducts.filter(prod => prod.IGC === GroupId);
			this.ChoosenSection = GroupName;

			this.showHideSortBlock(true);
		}
	}

	Shchichim(num: number) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		this.virtualScroll.scrollToIndex(0);
		window.scrollTo(0, 0);
		this.ProductCard = false;
		this.SearchErrorPop = false;
		this.SearchProductInAllProducts = true;
		this.AllProducts = [];

		this.FormReset();

		this.LastBoughtOn = true;

		console.log('schichim');

		if (num === 0) {
			const hasDefaultOrderBy = this.AllProductsSearch[0].DefaultOrderBY || this.AllProductsSearch[0].DefaultOrderBy;

			this.SaveSectionSearch = [];

			for (let x = 0; x < this.AllProductsSearch.length; x++) {
				if (this.AllProductsSearch[x].NumOfTimes > 0) {
					this.SaveSectionSearch.push(this.AllProductsSearch[x]);
				}
			}

			if (hasDefaultOrderBy) {
				this.SaveSectionSearch.sort((a, b) => {
					return Intl.Collator('he', opt).compare(a.DefaultOrderBY || a.DefaultOrderBy, b.DefaultOrderBY || b.DefaultOrderBy);
				});
			} else {
				this.SaveSectionSearch.sort(function (a, b) {
					return b.NumOfTimes - a.NumOfTimes;
				});
			}

			this.AllProducts = this.SaveSectionSearch;

			this.ChoosenSection = 'פופולרי';

			localStorage.setItem('SeeDateOrNumOfTimes', 'false');

			this.SearchProducts();
		}

		if (num === 1) {
			this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate;
			this.AllProducts = this.SaveSectionSearch;

			localStorage.setItem('SeeDateOrNumOfTimes', 'true');

			this.ChoosenSection = 'תאריך';

			this.AllProducts = this.SaveSectionSearch = this.SaveSectionSearch.filter(prod => prod.docquantity > 0);

			this.SearchProducts();
		}

		if (num === 2) {
			this.AllProducts = this.SaveSectionSearch = [...this.SaveSectionSearchOnlySpecPricessOrderByDate].sort((a, b) => new Intl.Collator('he', opt).compare(a.Product_Name, b.Product_Name));

			this.AllProducts = this.SaveSectionSearch = this.SaveSectionSearch.filter(prod => prod.docquantity > 0);

			this.ChoosenSection = "א'-ב'";
			this.SearchProducts();
		}

		if (num === 3) {
			this.AllProducts = this.SaveSectionSearch = [...this.SaveSectionSearchOnlySpecPricessOrderByDate].sort((a, b) => new Intl.Collator('he', opt).compare(a.ProductId, b.ProductId));

			this.AllProducts = this.SaveSectionSearch = this.SaveSectionSearch.filter(prod => prod.docquantity > 0);
			this.ChoosenSection = 'מק"ט';

			this.SearchProducts();
		}

		if (this.HasMainGroup !== '1') {
			const saveSectionSet = new Set(this.SaveSectionSearch.map(product => product.IGC));

			this.Groups = this.GroupsSearch.filter(group => saveSectionSet.has(group.GroupId));
		}

		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].present.showContent = false;
		}
		this.GeneralFunction();

		setTimeout(() => {
			if (this.AllProducts.length === 0) {
				this.SearchErrorPop = true;
			}
		}, 200);
	}

	KolHamozarim() {
		this.virtualScroll.scrollToIndex(0);
		this.ProductCard = false;
		this.SearchErrorPop = false;

		this.showHideSortBlock(false);

		this.SearchProductInAllProducts = false;
		this.ChoosenSection = 'כל המוצרים';
		this.AllProducts = [];
		this.FormReset();

		this.LastBoughtOn = false;

		this.AllProducts = this.AllProductsSearch;

		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].present.showContent = false;
		}

		this.SearchProducts();

		this.Groups = [];
		for (let x = 0; x < this.GroupsSearch.length; x++) {
			this.Groups.push(this.GroupsSearch[x]);
		}

		setTimeout(() => {
			this.GeneralFunction();
		}, 100);
	}

	handleLastBoughtOnFilter(range: 30 | 60) {
		const dateRange = new Date(new Date().getTime() - 1000 * 60 * 60 * 24 * range);
		this.AllProducts = this.AllProductsSearch.filter(
			ap => new Date((ap.DocCreateDateDisplay && ap.DocCreateDateDisplay.split('-').reverse().join('-')) || 0).getTime() < dateRange.getTime() && ap.docquantity > 0,
		);

		// this.AllClients.sort((a,b) => new Date(b.Ldt || 0).getTime() - new Date(a.Ldt || 0).getTime())

		// this._ss.AllClientsHoldSearch = range+' יום';
	}

	show: { [key: number]: boolean } = {};

	indexClose = null;

	openSelect(index: number, ProductId) {
		this.form.controls['ChangeDiscount'].reset();
		this.form.controls['ChangePrice'].reset();
		this.form.controls['Bonus'].reset();
		this.form.controls['HearaForProduct'].reset();

		this.show[index] = true;

		let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

		if (data) {
			setTimeout(() => {
				document.getElementById('ChangePrice' + ProductId).setAttribute('placeholder', data.ChangePrice);
				document.getElementById('ChangeDiscount' + ProductId).setAttribute('placeholder', data.ChangeDiscount);
				document.getElementById('Bonusqty' + ProductId).setAttribute('placeholder', data.TeudaBonusQuantity);
				this.TotalR = data.ArizotPrice + data.YehidotPrice;
				if (document.getElementById('RowPrice' + ProductId) !== null) {
					document.getElementById('RowPrice' + ProductId).innerHTML = new Intl.NumberFormat().format(this.TotalR);
				}
			}, 100);
		}
	}

	CloseopenSelect(index: number, ProductId) {
		this.form.controls['ChangeDiscount'].reset();
		this.form.controls['ChangePrice'].reset();
		this.form.controls['Bonus'].reset();
		this.form.controls['HearaForProduct'].reset();

		this.show[index] = false;
	}

	ShowMlay: { [key: number]: boolean } = {};

	openSelectMlay(index: number) {
		if (this._ss.CustomerInformation.HideStock === '4' || (this._ss.CustomerInformation.HideStock === '5' && this.isB2BAgent)) return;

		this.ShowMlay[index] = !this.ShowMlay[index];
	}

	GeneralFunction() {
		if (this._ss.DocType === null || this._ss.DocTypeName === null || this._ss.DocType === undefined || this._ss.DocTypeName === undefined) {
			alert('ארעה שגיאה בסוג התעודה,אנא צא למסך הלקוחות ונסה שנית');
			this.router.navigate(['clients']);
			return;
		}

		for (let x = 0; x < this.AllOrder.length; x++) {
			if (this._ss.MivzaA !== null && !this.AllOrder[x].passedCustGroup && typeof this.AllOrder[x].SpecialID !== 'number' && !this.AllOrder[x].dontTouchPriceOrDiscount) {
				console.log('is MivzaA');

				for (let y = 0; y < this._ss.MivzaA.length; y++) {
					if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 1 && this.AllOrder[x].IfChangePriceOrDisc === 0) {
						if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
								// const from = Math.floor( (this.AllOrder[x].TeudaQuantity + this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack)  / this._ss.MivzaA[y].BonusGet)
								// this.AllOrder[x].TeudaBonusQuantity = Math.floor( (this.AllOrder[x].TeudaQuantity + this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack)  / this._ss.MivzaA[y].FromQty) * this._ss.MivzaA[y].BonusGet
							}

							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						} else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						} else {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this.AllOrder[x].PermPrice;
							this.AllOrder[x].ChangePrice = this.AllOrder[x].PermPrice;
							this.AllOrder[x].ChangeDiscount = 0;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						}
					}
					if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 2 && this.AllOrder[x].IfChangePriceOrDisc === 0) {
						if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						} else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						}
					}
					if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 3 && this.AllOrder[x].IfChangePriceOrDisc === 0) {
						if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						} else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						}
					}
					if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 4 && this.AllOrder[x].IfChangePriceOrDisc === 0) {
						if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						} else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						}
					}
					if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 5 && this.AllOrder[x].IfChangePriceOrDisc === 0) {
						if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						} else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {
							if (this._ss.OneClientInfo.HM === 1) {
								this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet;
							}
							this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet;
							this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet;

							localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
						}
					}
				}
			}
		}

		//MIVZA

		setTimeout(() => {
			this.TotalSumOAllOrder = 0;
			if (this.AllOrder.length !== 0) {
				this.totalQuantities.quantity = 0;
				this.totalQuantities.packQuantity = 0;

				for (let x = 0; x < this.AllOrder.length; x++) {
					const order = this.AllOrder[x];

					if (typeof order.SpecialID === 'number') {
						this.TotalSumOAllOrder += order.TeudaTotalRow = order.TeudaItemNetPrice * order.quantity;
						if (!this.specialsInCart[order.SpecialID]) {
							this.specialsInCart[order.SpecialID] = { special: this.allSpecials.filter(sp => sp.SpecialID === order.SpecialID), quantity: 0 };
						}

						const inCart = this.specialsInCart[order.SpecialID];

						inCart.quantity = order.quantity;

						this.handlePopulateProductHash();

						const teudaQuantities = inCart.special.map(spc => ({
							ItemPack: this.productsHash[spc.ProductID].ItemPack,
							TeudaQuantity: spc.TeudaQuantity,
							TeudaPackQuantity: spc.TeudaPackQuantity,
						}));

						this.totalQuantities.packQuantity += teudaQuantities.reduce((p, c) => p + +c.TeudaPackQuantity, 0) * inCart.quantity;

						this.totalQuantities.quantity += teudaQuantities.reduce((p, c) => p + +c.TeudaQuantity + c.TeudaPackQuantity * c.ItemPack, 0) * inCart.quantity;

						continue;
					}

					order.ArizotPrice = order.Price * (order.TeudaPackQuantity * order.ItemPack);
					order.YehidotPrice = order.Price * order.TeudaQuantity;
					order.TeudaTotalRow = order.ArizotPrice + order.YehidotPrice;
					this.TotalSumOAllOrder += order.TeudaTotalRow;

					if (order.TeudaQuantity || (order.TeudaPackQuantity && order.ItemPack)) {
						this.totalQuantities.quantity += order.TeudaQuantity + order.TeudaPackQuantity * order.ItemPack;
					}
					this.totalQuantities.packQuantity += order.TeudaPackQuantity || 0;
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

				setTimeout(() => {
					for (let x = 0; x < this.AllOrder.length; x++) {
						const order = this.AllOrder[x];

						if (typeof order.SpecialID === 'number') continue;

						const productInAllProducts = this.AllProducts.find(ob => ob.ProductId === order.ProductId);

						if (productInAllProducts) {
							productInAllProducts.TeudaTotalRow = order.TeudaTotalRow;
							productInAllProducts.TeudaQuantity = order.TeudaQuantity;
							productInAllProducts.TeudaPackQuantity = order.TeudaPackQuantity;
							productInAllProducts.TeudaBonusQuantity = order.TeudaBonusQuantity;
							productInAllProducts.ChangePrice = order.ChangePrice;
							productInAllProducts.ChangeDiscount = order.ChangeDiscount;
							productInAllProducts.NetPrice = order.NetPrice || order.Price;
							//  * (1 - ((order.ChangeDiscount || 0)/100))
							productInAllProducts.Heara = order.TeudaItemRemark;
							if (order.PriceInInput !== undefined) {
								productInAllProducts.Price = order.PriceInInput;
							}

							if (order.Unit) {
								productInAllProducts.Unit = order.Unit;
							}
						}

						if (!this.testpop) continue;

						const productInPopup = this.testpop.find(ob => ob.ProductId === order.ProductId);

						if (productInPopup) {
							productInPopup.TeudaTotalRow = order.TeudaTotalRow;
							productInPopup.TeudaQuantity = order.TeudaQuantity;
							productInPopup.TeudaPackQuantity = order.TeudaPackQuantity;
							productInPopup.TeudaBonusQuantity = order.TeudaBonusQuantity;
							productInPopup.ChangePrice = order.ChangePrice;
							productInPopup.ChangeDiscount = order.ChangeDiscount;
							productInPopup.NetPrice = order.NetPrice || order.Price;
							//  * (1 - ((order.ChangeDiscount || 0)/100))
							productInPopup.Heara = order.TeudaItemRemark;
							if (order.PriceInInput !== undefined) {
								productInPopup.Price = order.PriceInInput;
							}
							if (order.Unit) {
								productInPopup.Unit = order.Unit;
							}
						}
					}

					// localStorage.setItem("AllProducts", compress(JSON.stringify(this.AllProducts)))
				}, 100);
			} else {
				const lsIdentifier = '' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company;

				const existing = localStorage.getItem('AllOrder' + lsIdentifier);

				if (existing) {
					localStorage.removeItem('AllOrder' + lsIdentifier);

					const localStorageArrToCheck = ['HearaNewOrder', 'HearaNewOrder1', 'HearaNewOrder2', 'HearaNewOrder3', 'HearaNewOrder4', 'SupplyDateTeuda'];

					for (const string of localStorageArrToCheck) {
						localStorage.removeItem(string + lsIdentifier);
					}

					this.FormReset();
				}
			}

			if (this._ss.CustomerInformation.HasSpecials === '1') {
				this.refreshSpecials();
			}
		}, 100);
	}

	DeleteTeudaProducts() {
		this.AreYouSureDeletePop = false;

		this.AllOrder = [];
		this.specialsInCart = {};
		for (let x = 0; x < this.AllProducts.length; x++) {
			this.AllProducts[x].TeudaTotalRow = 0;
			this.AllProducts[x].TeudaQuantity = 0;
			this.AllProducts[x].TeudaPackQuantity = 0;
			this.AllProducts[x].TeudaBonusQuantity = 0;
			this.AllProducts[x].ChangePrice = this.AllProducts[x].Price;
			this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount;
			this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice;
			this.AllProducts[x].Heara = 'הוסף הערה...';
		}

		setTimeout(() => {
			this.KolHamozarim();
		}, 100);
	}

	Mehiron(product: any) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ShowPrice: DocNetPrice, ItemPicName, BD, BP, BM, qt, BS, PKD, CPP } = product;

		this.FormReset();

		if (
			(BD === 1 && BP === 1) ||
			this._ss.CustomerInformation.BlockCopyCustPrice === '1' ||
			(MinPrice > DocNetPrice && BM !== 0 && this._ss.CheckMinPrice !== 1) ||
			this.shouldDisablePriceAndDiscountInput ||
			this.shouldDisableChangingInputs ||
			this.shouldDisableChangingClickingFunctions
		)
			return;

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		if (!order) {
			if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true) || BS === 6) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					ItemPack,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					ItemBarcode,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',
					ChangeDiscount: 0,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',
					IfChangePriceOrDisc: 1,
					ChangePrice: DocNetPrice,
					Price: DocNetPrice,
					PermPrice: Price,
					PriceInInput: DocNetPrice,
				});

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				const order = this.AllOrder[this.AllOrder.length - 1];

				order.PKD = product.PKD;
				order.CPP = product.CPP;

				product.Price = DocNetPrice;
				order.ChangeDiscount = 0;
				order.PriceInInput = DocNetPrice;

				// typeof check might be uneeded
				if (typeof this.Mode === 'boolean') {
					order.StatusInsertItem === this.Mode ? 'ONLINE' : 'OFFLINE';
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (DocNetPrice !== null) {
				if (DocNetPrice === 0 || DocNetPrice === '' || DocNetPrice === undefined) {
					order.IfChangePriceOrDisc = 0;
					order.ChangePrice = Price;
					order.Price = Price;

					order.Price = product.ShowPrice;
					product.Price = product.ShowPrice;
					order.PriceInInput = product.ShowPrice;

					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				} else {
					order.IfChangePriceOrDisc = 1;
					order.ChangePrice = DocNetPrice;
					order.Price = DocNetPrice;
					order.ChangeDiscount = 0;

					product.Price = DocNetPrice;
					order.ChangeDiscount = 0;
					order.PriceInInput = DocNetPrice;

					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			}
		}

		setTimeout(() => {
			if (DocNetPrice === null || DocNetPrice === undefined) {
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price;

				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice;
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}, 200);

		setTimeout(() => {
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack;
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice *
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price;

			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity *
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

			this.GeneralFunction();
		}, 250);
	}

	AddedSuccess = false;
	CloseAddedSuccess() {
		this.AddedSuccess = false;
		this.form.controls['NewProductAdd'].reset();
		this.form.controls['NewProductAddPrice'].reset();
		this.form.controls['NewProductAddKamot'].reset();
		this.form.controls['NewProductAddHeara'].reset();
	}

	AddAhuz = 0;
	AddPrice = 0;
	AddArizot = 0;
	AddKamot = 0;
	PriceAhozTotal;
	HelpCantChangeAdd = 0;

	AddNewProduct(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {
		let range = { min: 1, max: 1000000 };
		let delta = range.max - range.min;

		const rand = Math.round(range.min + Math.random() * delta);

		console.log(rand);

		if (this.form.controls['NewProductAddPriceAhuz'].value === null || this.form.controls['NewProductAddPriceAhuz'].value.length === 0 || this.form.controls['NewProductAddPriceAhuz'].value === '') {
			this.AddAhuz = 0;
		} else {
			this.AddAhuz = this.form.controls['NewProductAddPriceAhuz'].value;
		}

		if (this.form.controls['NewProductAddArizot'].value === null || this.form.controls['NewProductAddArizot'].value.length === 0 || this.form.controls['NewProductAddArizot'].value === '') {
			this.AddArizot = 0;
		} else {
			this.AddArizot = this.form.controls['NewProductAddArizot'].value;
		}

		if (this.form.controls['NewProductAddPrice'].value === null || this.form.controls['NewProductAddPrice'].value.length === 0 || this.form.controls['NewProductAddPrice'].value === '') {
			this.AddPrice = Price;
		} else {
			this.AddPrice = this.form.controls['NewProductAddPrice'].value;
		}

		if (this.form.controls['NewProductAddKamot'].value === null || this.form.controls['NewProductAddKamot'].value.length === 0 || this.form.controls['NewProductAddKamot'].value === '') {
			this.AddKamot = 0;
		} else {
			this.AddKamot = this.form.controls['NewProductAddKamot'].value;
		}

		setTimeout(() => {
			this.PriceAhozTotal = this.AddPrice * this.AddAhuz;
			this.PriceAhozTotal /= 100;
			this.HelpCantChangeAdd = this.AddPrice - this.PriceAhozTotal;

			if (this.form.controls['NewProductAdd'].value !== null && this.form.controls['NewProductAdd'].value !== '' && this.form.controls['NewProductAdd'].value.length > 0) {
				var name = this.form.controls['NewProductAdd'].value;
			} else {
				var name = Product_Name;
			}

			var number = JSON.stringify(rand) + '12345';

			this.AllOrder.push({
				Stock,
				ItemPicName,
				BD,
				BP,
				BM,
				MinPrice,
				qt,
				BS,
				ItemPack,
				ProductId: number,
				Product_Name: name,
				Price: this.HelpCantChangeAdd,
				PermPrice: Price,
				TeudaQuantity: this.AddKamot,
				TeudaPackQuantity: this.AddArizot,
				TeudaBonusQuantity: 0,
				YehidotPrice: this.HelpCantChangeAdd * this.AddKamot,
				ArizotPrice: this.AddArizot * (ItemPack * this.HelpCantChangeAdd),
				ItemBarcode: ItemBarcode,
				TeudaItemRemark: this.form.controls['NewProductAddHeara'].value,
				TeudaRemark: this.duplicateOrderTeudaRemark || '',

				ChangePrice: this.HelpCantChangeAdd,
				ChangeDiscount: this.AddAhuz,
				Ptve: this._ss.VersionNumber,
				Duplicate: ProductId,
				DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

				IfChangePriceOrDisc: 0,
				PriceInInput: this.form.controls['NewProductAddPrice'].value,
			});

			this.handleTeudaNum();
			this.handleTeudaCreateDate();

			// Stock:Stock,
			// ProductId:ProductId,
			// Product_Name:Product_Name,
			// Price:DocNetPrice,
			// PermPrice:Price,
			// ItemPack:ItemPack,
			// TeudaQuantity:0,
			// TeudaPackQuantity:0,
			// TeudaBonusQuantity:0,
			// YehidotPrice:0,
			// ArizotPrice:0,
			// ItemBarcode:ItemBarcode,
			// TeudaItemRemark:"",
			// TeudaRemark:"",
			// ChangePrice:DocNetPrice,
			// ChangeDiscount:0,
			// ItemPicName:ItemPicName,
			// BD:BD,
			// BP:BP,
			// BM:BM,
			// MinPrice:MinPrice,
			// qt:qt,
			// BS:BS,
			// Ptve:this._ss.VersionNumber,
			// Duplicate:"false",
			// DuplicateOrder:"false",
			// IfChangePriceOrDisc:1,
			// PriceInInput:DocNetPrice,

			setTimeout(() => {
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].PKD =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].CPP =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].PriceInInput = this.HelpCantChangeAdd;
			}, 500);

			if (this.Mode === false) {
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].StatusInsertItem = 'OFFLINE';
			}

			if (this.Mode === true) {
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].StatusInsertItem = 'ONLINE';
			}
			this.AddedSuccess = true;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

			this.GeneralFunction();
			this.showHideAddPopup(false);
		}, 200);
	}

	ChangePriceClickLastPriceFunctionMinPrice(product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, PKD, CPP, ShowPrice } = product;

		if ((BD === 1 && BP === 1) || this.shouldDisablePriceAndDiscountInput || this.shouldDisableChangingInputs || this.shouldDisableChangingClickingFunctions) return;

		this.FormReset();

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		if (!order) {
			if ((BS === 1 || BS === 6 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					ItemPack,
					ItemBarcode,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					Price: MinPrice,
					PermPrice: Price,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					ChangePrice: MinPrice,
					ChangeDiscount: 0,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					IfChangePriceOrDisc: 1,
					PriceInInput: MinPrice,
				});

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				const order = this.AllOrder[this.AllOrder.length - 1];

				product.Price = MinPrice;
				order.ChangeDiscount = 0;
				order.PriceInInput = MinPrice;

				// I dont know if this is needed but it was written with === true and === false
				if (typeof this.Mode === 'boolean') {
					order.StatusInsertItem = this.Mode ? 'ONLINE' : 'OFFLINE';
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (MinPrice !== null) {
				if (MinPrice === 0 || MinPrice === '' || MinPrice === undefined) {
					order.IfChangePriceOrDisc = 0;
					order.ChangePrice = Price;
					order.ChangeDiscount = 0;
					order.Price = Price;

					order.Price = ShowPrice;
					order.PriceInInput = ShowPrice;
					product.Price = product.ShowPrice;
				} else {
					order.IfChangePriceOrDisc = 1;
					order.ChangePrice = MinPrice;
					order.Price = MinPrice;
					order.ChangeDiscount = 0;

					product.Price = MinPrice;
					order.ChangeDiscount = 0;
					order.PriceInInput = MinPrice;
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}

		setTimeout(() => {
			if (MinPrice === null || MinPrice === undefined) {
				const order = this.AllOrder.find(ob => ob.ProductId === ProductId);
				const product = this.AllProducts.find(ob => ob.ProductId === ProductId);

				order.IfChangePriceOrDisc = 0;
				order.ChangePrice = 0;
				order.Price = Price;
				order.ChangeDiscount = 0;

				order.Price = product.ShowPrice;
				order.PriceInInput = product.ShowPrice;
				product.Price = product.ShowPrice;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}, 200);

		setTimeout(() => {
			const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

			order.ArizotPrice = order.TeudaPackQuantity * ItemPack * order.Price;

			order.YehidotPrice = order.TeudaQuantity * order.Price;

			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

			this.GeneralFunction();
		}, 250);
	}

	LastAmount(product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, docquantity, BM, qt, BS, PKD, CPP, dontTouchPriceOrDiscount } = product;

		if ((qt !== 0 && qt !== 3) || this.shouldDisablePriceAndDiscountInput || this.shouldDisableChangingInputs || this.shouldDisableChangingClickingFunctions) return;

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		if (!order) {
			if ((BS === 1 || BS === 6 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && (Stock < docquantity || (isRallyanceWithDoctype88 && +product.ItemExtra5 < docquantity))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock < docquantity || (isRallyanceWithDoctype88 && +product.ItemExtra5 < docquantity))) {
				this.StockAlert = true;
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					Price,
					ItemPack,
					ItemBarcode,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					PermPrice: Price,
					TeudaQuantity: docquantity,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					TeudaBonusPackQuantity: 0,
					YehidotPrice: Price * docquantity,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					ChangePrice: 0,
					ChangeDiscount: 0,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					IfChangePriceOrDisc: 0,
					PriceInInput: Price,
				});

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				const order = this.AllOrder[this.AllOrder.length - 1];

				if (dontTouchPriceOrDiscount) {
					order.dontTouchPriceOrDiscount = true;
				}

				// TODO typeof check might be redundant, needs checking
				if (typeof this.Mode === 'boolean') {
					order.StatusInsertItem = this.Mode ? 'ONLINE' : 'OFFLINE';
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (BS === 1 && (Stock < docquantity || (isRallyanceWithDoctype88 && +product.ItemExtra5 < docquantity))) {
				this.StockAlert = true;
			} else {
				order.TeudaQuantity = docquantity;
				order.YehidotPrice = docquantity * order.Price;
				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}

		const orderIndex = this.AllOrder.findIndex(ob => ob.ProductId === ProductId);
		const existingOrder = this.AllOrder[orderIndex];

		if (docquantity === null) {
			existingOrder.TeudaQuantity = 0;
			existingOrder.YehidotPrice = existingOrder.TeudaQuantity * existingOrder.Price;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
		}

		if (existingOrder.TeudaQuantity === 0 && existingOrder.TeudaPackQuantity === 0) {
			this.AllOrder.splice(orderIndex, 1);
		}

		this.GeneralFunction();
	}

	MinAlertChangePrice = false;
	ShowDisAhuz = 0;

	ChangePriceFunction(product: any) {
		this.form.controls['ChangeDiscount'].reset();

		const { ShowPrice, Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, PKD, CPP } = product;

		const changePriceInput = this.form.controls['ChangePrice'];

		if (changePriceInput.value < 0) {
			changePriceInput.setValue(0);
		}

		if (this._ss.CustomerInformation.BlockIncreasePrice === '1' && product.ShowPrice && product.ShowPrice < changePriceInput.value) {
			changePriceInput.setValue(product.ShowPrice);
		}

		if (Price !== 0) {
			this.dis = 1 - changePriceInput.value / ShowPrice;
			this.ShowDisAhuz = this.dis * 100;
			this.dis = this.dis * 100;
		} else {
			this.dis = 0;
		}

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		let order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		if (MinPrice > changePriceInput.value && (BM === 1 || BM === 3) && changePriceInput.value && this._ss.CheckMinPrice !== 1 && !this.shouldOverrideAgentProductQuantities) {
			this.MinAlertChangePrice = true;
			if (document.getElementById('ChangePrice' + ProductId) !== null) {
				document.getElementById('ChangePrice' + ProductId).style.borderColor = 'red';
			}
			return;
		}

		this.MinAlertChangePrice = this.MinAlertChangeDiscount = false;

		if (document.getElementById('ChangePrice' + ProductId) !== null) {
			document.getElementById('ChangePrice' + ProductId).style.borderColor = '#38D88B';
		}
		if (document.getElementById('ChangeDiscount' + ProductId) !== null) {
			document.getElementById('ChangeDiscount' + ProductId).style.borderColor = '#38D88B';
		}

		if (MinPrice > changePriceInput.value && (BM === 2 || BM === 4)) {
			this.MinAlertChangePrice = true;
			if (document.getElementById('ChangePrice' + ProductId) !== null) {
				document.getElementById('ChangePrice' + ProductId).style.borderColor = 'red';
			}
		}

		if (!order) {
			if ((BS === 1 || BS === 6 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0)) && !this.shouldOverrideAgentProductQuantities) {
				this.StockAlert = true;
			} else {
				order = {
					Stock,
					ProductId,
					Product_Name,
					ItemBarcode,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					Price: changePriceInput.value,
					PermPrice: Price,
					ItemPack: ItemPack,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					ChangePrice: changePriceInput.value,
					ChangeDiscount: this.dis,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					IfChangePriceOrDisc: 1,
					PriceInInput: changePriceInput.value,
					StatusInsertItem: this.Mode ? 'ONLINE' : 'OFFLINE',
				};

				this.AllOrder.push(order);

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				product.Price = changePriceInput.value;
				if (this._ss.CustomerInformation.CustChange1 === '1' || this._ss.CustomerInformation.DiscountLogic === '2' || this._ss.CustomerInformation.DiscountLogic === '3') {
					order.ChangeDiscount = this.dis;
				} else {
					order.ChangeDiscount = 0;
				}
				order.PriceInInput = changePriceInput.value;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (changePriceInput.value !== null) {
				if (changePriceInput.value.length === 0 || changePriceInput.value === 0 || changePriceInput.value === '' || changePriceInput.value === undefined || changePriceInput.value === '') {
					order.IfChangePriceOrDisc = 0;
					order.ChangePrice = Price;
					order.ChangeDiscount = 0;

					order.Price = order.PriceInInput = product.Price = ShowPrice;
				} else {
					order.IfChangePriceOrDisc = 1;
					order.ChangePrice = changePriceInput.value;

					if (this._ss.CustomerInformation.CustChange1 === '1' || this._ss.CustomerInformation.DiscountLogic === '2' || this._ss.CustomerInformation.DiscountLogic === '3') {
						order.ChangeDiscount = this.dis;
					} else {
						order.ChangeDiscount = 0;
					}

					order.Price = changePriceInput.value;

					product.Price = changePriceInput.value;
					order.PriceInInput = changePriceInput.value;
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}

		setTimeout(() => {
			if (changePriceInput.value === null) {
				order.IfChangePriceOrDisc = 0;
				order.ChangePrice = 0;
				order.ChangeDiscount = 0;

				order.Price = order.PriceInInput = product.Price = ShowPrice;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}, 100);

		setTimeout(() => {
			order.ArizotPrice = order.TeudaPackQuantity * ItemPack * order.Price;

			order.YehidotPrice = order.TeudaQuantity * order.Price;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			this.GeneralFunction();
		}, 200);
	}

	changeBasePrice(product: Product2) {
		this.form.controls['ChangePrice'].reset();
		this.form.controls['ChangeDiscount'].reset();

		const { ShowPrice, Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, PKD, CPP, discount } = product;

		const changeBasePriceInput = this.form.controls['ChangePrice'];

		if (changeBasePriceInput.value < 0) {
			changeBasePriceInput.setValue(0);
		}

		if (MinPrice > changeBasePriceInput.value && (BM === 1 || BM === 3) && changeBasePriceInput.value && this._ss.CheckMinPrice !== 1 && !this.shouldOverrideAgentProductQuantities) {
			this.MinAlertChangePrice = true;
			if (document.getElementById('ChangePrice' + ProductId) !== null) {
				document.getElementById('ChangePrice' + ProductId).style.borderColor = 'red';
			}
			return;
		}

		this.MinAlertChangePrice = this.MinAlertChangeDiscount = false;

		if (document.getElementById('ChangePrice' + ProductId) !== null) {
			document.getElementById('ChangePrice' + ProductId).style.borderColor = '#38D88B';
		}
		if (document.getElementById('ChangeDiscount' + ProductId) !== null) {
			document.getElementById('ChangeDiscount' + ProductId).style.borderColor = '#38D88B';
		}

		if (MinPrice > changeBasePriceInput.value && (BM === 2 || BM === 4)) {
			this.MinAlertChangePrice = true;
			if (document.getElementById('ChangePrice' + ProductId) !== null) {
				document.getElementById('ChangePrice' + ProductId).style.borderColor = 'red';
			}
		}

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		let order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		// if (this._ss.CustomerInformation.BlockIncreasePrice === '1' && product.ShowPrice && product.ShowPrice < changeBasePriceInput.value) {
		// 	changeBasePriceInput.setValue(product.ShowPrice);
		// }

		// if (Price !== 0) {
		// 	this.dis = 1 - changeBasePriceInput.value / ShowPrice;
		// 	this.ShowDisAhuz = this.dis * 100;
		// 	this.dis = this.dis * 100;
		// } else {
		// 	this.dis = 0;
		// }

		if (!order) {
			const newProd: Product2 = { ...product, state: new Set(['base']) };

			// basePrice?: number;
			// basePriceInputted?: number;
			// netPrice?: number;
			// netPriceInputted?: number;
			// baseDiscount?: number;
			// baseDiscountInputted?: number;
			// state: Set<Base> | Set<Stateful>;

			if ((BS === 1 || BS === 6 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0)) && !this.shouldOverrideAgentProductQuantities) {
				this.StockAlert = true;
			} else {
				order = {
					Stock,
					ProductId,
					Product_Name,
					ItemBarcode,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					Price: changeBasePriceInput.value,
					basePrice: ShowPrice,
					basePriceInputted: changeBasePriceInput.value,
					baseDiscount: discount,
					PermPrice: ShowPrice,
					ItemPack: ItemPack,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',
					ChangePrice: changeBasePriceInput.value,
					ChangeDiscount: this.dis,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: String(this.isDuplicateOrder),
					IfChangePriceOrDisc: 1,
					PriceInInput: changeBasePriceInput.value,
					StatusInsertItem: this.Mode ? 'ONLINE' : 'OFFLINE',
					state: new Set(['price']),
				};

				this.AllOrder.push(order);

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				if (this._ss.CustomerInformation.CustChange1 === '1' || this._ss.CustomerInformation.DiscountLogic === '2' || this._ss.CustomerInformation.DiscountLogic === '3') {
					order.ChangeDiscount = this.dis;
				} else {
					order.ChangeDiscount = 0;
				}
				// order.PriceInInput = changeBasePriceInput.value;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			// if (changeBasePriceInput.value !== null) {
			// 	if (changeBasePriceInput.value.length === 0 || changeBasePriceInput.value === 0 || changeBasePriceInput.value === '' || changeBasePriceInput.value === undefined || changeBasePriceInput.value === '') {
			// 		order.IfChangePriceOrDisc = 0;
			// 		order.ChangePrice = Price;
			// 		order.ChangeDiscount = 0;
			// 		order.Price = order.PriceInInput = product.Price = ShowPrice;
			// 	} else {
			// 		order.IfChangePriceOrDisc = 1;
			// 		order.ChangePrice = changeBasePriceInput.value;
			// 		if (this._ss.CustomerInformation.CustChange1 === '1' || this._ss.CustomerInformation.DiscountLogic === '2' || this._ss.CustomerInformation.DiscountLogic === '3') {
			// 			order.ChangeDiscount = this.dis;
			// 		} else {
			// 			order.ChangeDiscount = 0;
			// 		}
			// 		order.Price = changeBasePriceInput.value;
			// 		product.Price = changeBasePriceInput.value;
			// 		order.PriceInInput = changeBasePriceInput.value;
			// 	}
			// 	localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			// }
		}

		setTimeout(() => {
			// if (changeBasePriceInput.value === null) {
			// 	order.IfChangePriceOrDisc = 0;
			// 	order.ChangePrice = 0;
			// 	order.ChangeDiscount = 0;
			// 	order.Price = order.PriceInInput = product.Price = ShowPrice;
			// 	localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			// }
		}, 100);

		// setTimeout(() => {
		// 	order.ArizotPrice = order.TeudaPackQuantity * ItemPack * order.Price;

		// 	order.YehidotPrice = order.TeudaQuantity * order.Price;
		// 	localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
		// 	this.GeneralFunction();
		// }, 200);

		// product.regularPrice ??= +product.ShowPrice;

		// if (product.ChangeDiscount) {
		// }

		// if (product.ChangePrice) {
		// }
	}

	MinAlertChangeDiscount = false;
	ChangeDiscountFunction(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS, ItemExtra5) {
		this.form.controls['ChangePrice'].reset();
		if (this.form.controls['ChangeDiscount'].value > 100) {
			this.form.controls['ChangeDiscount'].setValue(100);
		}
		this.PriceAhoz = Price * this.form.controls['ChangeDiscount'].value;
		this.PriceAhoz /= 100;
		this.dis = this.HelpCantChange = Price - this.PriceAhoz;

		if (MinPrice > this.HelpCantChange && this._ss.CheckMinPrice !== 1 && !this.shouldOverrideAgentProductQuantities) {
			if (BM === 1) {
				this.MinAlertChangeDiscount = true;
				if (document.getElementById('ChangeDiscount' + ProductId) !== null) {
					document.getElementById('ChangeDiscount' + ProductId).style.borderColor = 'red';
				}
				return;
			}

			if (BM === 3) {
				this.MinAlertChangePrice = true;
				if (document.getElementById('ChangePrice' + ProductId) !== null) {
					document.getElementById('ChangePrice' + ProductId).style.borderColor = 'red';
				}
				return;
			}
		}

		this.MinAlertChangeDiscount = false;
		this.MinAlertChangePrice = false;

		if (document.getElementById('ChangeDiscount' + ProductId) !== null) {
			document.getElementById('ChangeDiscount' + ProductId).style.borderColor = '#38D88B';
		}
		if (document.getElementById('ChangePrice' + ProductId) !== null) {
			document.getElementById('ChangePrice' + ProductId).style.borderColor = '#38D88B';
		}

		if (MinPrice > this.HelpCantChange && (BM === 2 || BM === 4)) {
			this.MinAlertChangePrice = true;
			if (document.getElementById('ChangePrice' + ProductId) !== null) {
				document.getElementById('ChangePrice' + ProductId).style.borderColor = 'red';
			}
		}

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const isRallyanceWithDoctype88 = this._ss.DocType === 88 && this._ss.CustomerInformation.SpecificCompanyVersion === '1';

		if (!order) {
			if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true) || BS === 6) && (Stock <= 0 || (isRallyanceWithDoctype88 && ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && ItemExtra5 <= 0)) && !this.shouldOverrideAgentProductQuantities) {
				this.StockAlert = true;
			} else {
				// const product = this.AllProducts.find(ob => ob.ProductId === ProductId)

				// if (product) {
				//   product.ChangeDiscount = product.discount = this.form.controls['ChangeDiscount'].value
				//   product.NetPrice = Price - this.PriceAhoz

				//   product.Price = Price - this.PriceAhoz
				// }

				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					ItemPack,
					ItemBarcode,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					ItemPicName,
					Price: Price - this.PriceAhoz,
					PermPrice: Price,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					ChangePrice: Price - this.PriceAhoz,
					ChangeDiscount: this.form.controls['ChangeDiscount'].value,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					IfChangePriceOrDisc: 2,
					PriceInInput: Price,
				});

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				const order = this.AllOrder[this.AllOrder.length - 1];

				order.PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD;
				order.CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP;

				order.StatusInsertItem = this.Mode ? 'ONLINE' : 'OFFLINE';

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (this.form.controls['ChangeDiscount'].value !== null) {
				if (
					this.form.controls['ChangeDiscount'].value.length === 0 ||
					this.form.controls['ChangeDiscount'].value === 0 ||
					this.form.controls['ChangeDiscount'].value === '' ||
					this.form.controls['ChangeDiscount'].value === undefined ||
					this.form.controls['ChangeDiscount'].value === ' '
				) {
					order.IfChangePriceOrDisc = order.IfChangePriceOrDisc === 3 ? 1 : 0;

					order.ChangePrice = Price;
					order.ChangeDiscount = 0;
					order.Price = Price;
					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				} else {
					if (order.IfChangePriceOrDisc === 1) {
						order.IfChangePriceOrDisc = 3;
					} else {
						if (order.IfChangePriceOrDisc === 0) {
							order.IfChangePriceOrDisc = 2;
						}
					}

					order.ChangePrice = Price - this.PriceAhoz;
					order.ChangeDiscount = this.form.controls['ChangeDiscount'].value;
					order.Price = Price - this.PriceAhoz;
					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			}
		}

		setTimeout(() => {
			if (this.form.controls['ChangeDiscount'].value === null || this.form.controls['ChangeDiscount'].value === 0) {
				if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc === 3) {
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1;
				} else {
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0;
				}
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0;
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price;
				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}, 100);

		setTimeout(() => {
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack;

			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice *
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price;

			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity *
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price;

			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

			this.GeneralFunction();
		}, 200);
	}

	ChangePriceClickLastPriceFunction(product, val: 'price' | 'discount') {
		const isDiscount = val === 'discount';

		const { Stock, ProductId, Product_Name, Price, ItemPack, ShowPrice, ItemBarcode, MinPrice, DocNetPrice, ItemPicName, BD, BP, BM, qt, BS, DocDiscount, PKD, CPP } = product;

		this.FormReset();

		if (
			(BD === 1 && BP === 1) ||
			(MinPrice > DocNetPrice && BM !== 0 && this._ss.CheckMinPrice !== 1) ||
			this._ss.CustomerInformation.BlockCopyCustPrice === '2' ||
			(this._ss.CustomerInformation.ProductExtraInfo === '3' && this.Admin === 'true' && isDiscount) ||
			this.shouldDisablePriceAndDiscountInput ||
			this.shouldDisableChangingInputs ||
			this.shouldDisableChangingClickingFunctions
		)
			return;

		let order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const isRallyanceWithDoctype88 = this._ss.DocType === 88 && this._ss.CustomerInformation.SpecificCompanyVersion === '1';

		if (!order) {
			if ((BS === 1 || BS === 6 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			} else {
				const obj = {
					Stock,
					ProductId,
					Product_Name,
					ItemPack,
					ItemBarcode,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					Price: DocNetPrice,
					PermPrice: Price,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: '',
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					ChangePrice: DocNetPrice,
					ChangeDiscount: 0,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					IfChangePriceOrDisc: 1,
					PriceInInput: Price,
				};

				this.AllOrder.push(obj);

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				order = obj;

				product.Price = DocNetPrice;
				order.ChangeDiscount = 0;
				order.PriceInInput = DocNetPrice;

				if (isDiscount && (this._ss.CustomerInformation.DiscountLogic === '1' || this._ss.CustomerInformation.DiscountLogic === '3')) {
					order.Price = order.ChangePrice = Price - (Price * DocDiscount) / 100;
					order.ChangeDiscount = DocDiscount;
					order.IfChangePriceOrDisc = 2;

					order.PriceInInput = product.Price = Price;
				}

				order.StatusInsertItem = this.Mode === false ? 'OFFLINE' : 'ONLINE';

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (DocNetPrice !== null) {
				if (isDiscount && (this._ss.CustomerInformation.DiscountLogic === '1' || this._ss.CustomerInformation.DiscountLogic === '3')) {
					order.Price = order.ChangePrice = order.PriceInInput - (order.PriceInInput * DocDiscount) / 100;
					order.ChangeDiscount = DocDiscount;
					order.IfChangePriceOrDisc = 2;
				} else {
					// const product = this.AllProducts.find(ob => ob.ProductId === ProductId);

					if (DocNetPrice === 0 || DocNetPrice === '' || DocNetPrice === undefined) {
						order.IfChangePriceOrDisc = 0;

						order.ChangePrice = order.Price = Price;

						order.Price = order.PriceInInput = product.Price = ShowPrice;
					} else {
						order.IfChangePriceOrDisc = 1;

						order.ChangeDiscount = 0;

						order.ChangePrice = order.Price = product.Price = order.PriceInInput = DocNetPrice;
					}
				}
				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}

		setTimeout(() => {
			if (DocNetPrice === null || DocNetPrice === undefined) {
				order.IfChangePriceOrDisc = 0;
				order.ChangePrice = 0;

				order.Price = order.PriceInInput = product.Price = product.ShowPrice;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}, 200);

		setTimeout(() => {
			order.ArizotPrice = order.TeudaPackQuantity * ItemPack * order.Price;

			order.YehidotPrice = order.TeudaQuantity * order.Price;

			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

			this.GeneralFunction();
		}, 250);
	}

	HearaProduct(product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, PKD, CPP, dontTouchPriceOrDiscount } = product;

		const existingOrder = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const isRallyanceWithDoctype88 = this._ss.DocType === 88 && this._ss.CustomerInformation.SpecificCompanyVersion === '1';

		if (!existingOrder) {
			if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true) || BS === 6) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					Price,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					ItemPack,
					ItemBarcode,
					PKD,
					CPP,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					TeudaItemRemark: this.form.controls['HearaForProduct'].value,
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					ChangePrice: 0,
					ChangeDiscount: 0,
					Ptve: this._ss.VersionNumber,
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					IfChangePriceOrDisc: 0,
					PermPrice: Price,
					PriceInInput: Price,
					StatusInsertItem: this.Mode === false ? 'OFFLINE' : 'ONLINE',
				});

				const order = this.AllOrder[this.AllOrder.length - 1];

				if (dontTouchPriceOrDiscount) {
					order.dontTouchPriceOrDiscount = true;
				}

				this.handleTeudaNum();
				this.handleTeudaCreateDate();
			}
		} else {
			existingOrder.TeudaItemRemark = this.form.controls['HearaForProduct'].value ? this.form.controls['HearaForProduct'].value : 'אין הערה';
		}

		localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

		setTimeout(() => {
			this.GeneralFunction();
		}, 200);
	}

	Bonus(product: Product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, PKD, CPP, dontTouchPriceOrDiscount } = product;

		const data = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const isRallyanceWithDoctype88 = this._ss.DocType === 88 && this._ss.CustomerInformation.SpecificCompanyVersion === '1';

		if (data === undefined) {
			if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true) || BS === 6) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0)) && !this.shouldOverrideAgentProductQuantities) {
				this.StockAlert = true;
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					Price,
					ItemPack,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					ItemBarcode,
					PKD,
					CPP,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusPackQuantity: 0,
					YehidotPrice: 0,
					ArizotPrice: 0,
					ChangePrice: 0,
					ChangeDiscount: 0,
					IfChangePriceOrDisc: 0,
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					Duplicate: 'false',
					TeudaItemRemark: '',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					TeudaBonusQuantity: this.form.controls['Bonus'].value,
					Ptve: this._ss.VersionNumber,
					PermPrice: Price,
					PriceInInput: Price,
				});

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				const order = this.AllOrder[this.AllOrder.length - 1];

				if (dontTouchPriceOrDiscount) {
					order.dontTouchPriceOrDiscount = true;
				}

				if (typeof this.Mode === 'boolean') {
					order.StatusInsertItem = this.Mode ? 'ONLINE' : 'OFFLINE';
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			if (this.form.controls['Bonus'].value !== null) {
				if (this.form.controls['Bonus'].value.length === 0) {
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0;
					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				} else {
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = this.form.controls['Bonus'].value;
					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			}
		}

		if (this.form.controls['Bonus'].value === null) {
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
		}

		setTimeout(() => {
			this.GeneralFunction();
		}, 100);
	}

	YehidotPlus(product: Product) {
		const {
			Stock,
			ProductId,
			Product_Name,
			Price,
			ItemPack,
			ItemBarcode,
			MinPrice,
			ItemPicName,
			BD,
			BP,
			BM,
			qt,
			BS,
			ChangeDiscount,
			ChangePrice,
			passedCustGroup,
			PKD,
			CPP,
			SpecialID,
			dontTouchPriceOrDiscount,
			PermPrice,
		} = product;

		if (((qt === 1 || qt === 2) && !this.shouldOverrideAgentProductQuantities) || SpecialID) return;

		const arizotInput = this.form.controls['Arizot'];
		const yehidotInput = this.form.controls['Yehidot'];

		yehidotInput.reset();
		arizotInput.reset();

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		if (!order) {
			// TODO does this logic need to be separated from other one?
			if ((BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true) || BS === 6) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0))) {
				this.StockAlert = true;
			}

			if ((BS === 1 || BS === 2 || BS === 4) && (Stock <= 0 || (isRallyanceWithDoctype88 && +product.ItemExtra5 <= 0)) && !this.shouldOverrideAgentProductQuantities) {
				this.StockAlert = true;
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					Price,
					ItemBarcode,
					ItemPack,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					ArizotPrice: 0,
					ChangePrice: ChangePrice || 0,
					TeudaQuantity: BS === 1 ? 0 : 1,
					ChangeDiscount: ChangeDiscount || 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					IfChangePriceOrDisc: 0,
					TeudaBonusPackQuantity: 0,
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					Duplicate: 'false',
					TeudaItemRemark: '',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

					Ptve: this._ss.VersionNumber,
					YehidotPrice: Price,
					PriceInInput: Price,
					PermPrice: PermPrice || Price,
					StatusInsertItem: this.Mode ? 'ONLINE' : 'OFFLINE',
				});

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				const order = this.AllOrder[this.AllOrder.length - 1];

				if (dontTouchPriceOrDiscount) {
					order.dontTouchPriceOrDiscount = true;
				}

				console.log({ dontTouchPriceOrDiscount });

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			const check = order.TeudaPackQuantity * ItemPack + order.TeudaQuantity;

			if (BS === 1 && (Stock === check || (isRallyanceWithDoctype88 && +product.ItemExtra5 === check))) {
				this.StockAlert = true;
				yehidotInput.reset();
				arizotInput.reset();
			} else {
				order.TeudaQuantity += 1;
				order.YehidotPrice = order.TeudaQuantity * order.Price;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}

		this.GeneralFunction();
	}

	YehidotMinus(product: Product) {
		const { ProductId, qt, BD } = product;

		console.log(product);

		if ((qt === 1 || qt === 2) && !this.shouldOverrideAgentProductQuantities) {
		} else {
			this.form.controls['Yehidot'].reset();
			this.form.controls['Arizot'].reset();

			let productInExistingOrder = this.AllOrder.find(ob => ob.ProductId === ProductId);

			if (productInExistingOrder?.TeudaQuantity > 0) {
				productInExistingOrder.TeudaQuantity -= 1;
				productInExistingOrder.YehidotPrice = productInExistingOrder.TeudaQuantity * productInExistingOrder.Price;

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

				if (productInExistingOrder.TeudaQuantity === 0 && productInExistingOrder.TeudaPackQuantity === 0) {
					if (this._ss.CustomerInformation.CustChange6 == '1' && productInExistingOrder.TeudaBonusQuantity > 0) {
					} else {
						const productInAllProducts = this.AllProducts.find(ob => ob.ProductId === ProductId);

						if (productInAllProducts) {
							const product = productInAllProducts;

							product.TeudaTotalRow = 0;
							product.TeudaQuantity = 0;
							product.TeudaPackQuantity = 0;
							product.TeudaBonusQuantity = 0;
							product.ChangePrice = product.NetPrice;
							product.ChangeDiscount = product.discount;
							// product.NetPrice = product.Price
						}

						const productInPopup = this.testpop.find(ob => ob.ProductId === ProductId);

						if (productInPopup) {
							const product = productInPopup;

							product.TeudaTotalRow = 0;
							product.TeudaQuantity = 0;
							product.TeudaPackQuantity = 0;
							product.TeudaBonusQuantity = 0;
							product.ChangePrice = product.NetPrice;
							product.ChangeDiscount = product.discount;
							// product.NetPrice = product.Price
						}

						this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);
					}
				}

				setTimeout(() => {
					this.GeneralFunction();
				}, 100);
			}
		}
	}

	ArizotPlus(product: Product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, ChangeDiscount, ChangePrice, PKD, CPP, SpecialID, dontTouchPriceOrDiscount } =
			product;

		const arizotInput = this.form.controls['Arizot'];
		const yehidotInput = this.form.controls['Yehidot'];

		if (((qt === 1 || qt === 3) && !this.shouldOverrideAgentProductQuantities) || SpecialID) {
		} else {
			yehidotInput.reset();
			arizotInput.reset();

			const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

			const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

			if (!order) {
				if (
					(BS === 2 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) &&
					(Stock < ItemPack || (isRallyanceWithDoctype88 && +product.ItemExtra5 < ItemPack)) &&
					!this.shouldOverrideAgentProductQuantities
				) {
					this.StockAlert = true;
					yehidotInput.reset();
					arizotInput.reset();
				}

				if ((BS === 1 || BS === 4) && (Stock < ItemPack || (isRallyanceWithDoctype88 && +product.ItemExtra5 < ItemPack)) && !this.shouldOverrideAgentProductQuantities) {
					this.StockAlert = true;
					yehidotInput.reset();
					arizotInput.reset();
				} else {
					this.AllOrder.push({
						Stock,
						ProductId,
						Product_Name,
						Price,
						ItemBarcode,
						ItemPack,
						ItemPicName,
						BD,
						BP,
						BM,
						MinPrice,
						qt,
						BS,
						PKD,
						CPP,
						TeudaQuantity: 0,
						TeudaPackQuantity: 1,
						TeudaBonusQuantity: 0,
						TeudaBonusPackQuantity: 0,
						YehidotPrice: 0,
						ChangePrice: 0,
						ChangeDiscount: 0,
						IfChangePriceOrDisc: 0,
						ArizotPrice: Price * ItemPack,
						TeudaItemRemark: '',
						TeudaRemark: this.duplicateOrderTeudaRemark || '',

						Ptve: this._ss.VersionNumber,
						Duplicate: 'false',
						DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',

						PermPrice: Price,
						PriceInInput: Price,
						StatusInsertItem: this.Mode ? 'ONLINE' : 'OFFLINE',
					});

					this.handleTeudaNum();
					this.handleTeudaCreateDate();

					const order = this.AllOrder[this.AllOrder.length - 1];

					if (dontTouchPriceOrDiscount) {
						order.dontTouchPriceOrDiscount = true;
					}

					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			} else {
				const check = order.TeudaPackQuantity * ItemPack + order.TeudaQuantity + ItemPack;

				if (BS === 1 && (Stock < check || (isRallyanceWithDoctype88 && +product.ItemExtra5 < check)) && !this.shouldOverrideAgentProductQuantities) {
					this.StockAlert = true;
					yehidotInput.reset();
					arizotInput.reset();
				} else {
					order.TeudaPackQuantity += 1;
					order.ArizotPrice = order.TeudaPackQuantity * ItemPack * order.Price;

					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			}

			this.GeneralFunction();
		}
	}

	ArizotMinus(product: Product) {
		const { ProductId, ItemPack, qt, BD } = product;

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		if (((qt === 1 || qt === 3) && !this.shouldOverrideAgentProductQuantities) || !order) return;

		this.form.controls['Yehidot'].reset();
		this.form.controls['Arizot'].reset();

		if (order.TeudaPackQuantity <= 0) {
			order.TeudaPackQuantity = 0;
			return;
		}

		order.TeudaPackQuantity -= 1;
		order.ArizotPrice = order.TeudaPackQuantity * ItemPack * order.Price;

		localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

		if (order.TeudaQuantity === 0 && order.TeudaPackQuantity === 0) {
			const product = this.AllProducts.find(ob => ob.ProductId === ProductId);
			if (product) {
				product.TeudaTotalRow = 0;
				product.TeudaQuantity = 0;
				product.TeudaPackQuantity = 0;

				product.TeudaBonusQuantity = 0;
				product.ChangePrice = product.NetPrice;
				product.ChangeDiscount = product.discount;
				// product.NetPrice = product.Price
			}

			const productInPopup = this.testpop.find(ob => ob.ProductId === ProductId);

			if (productInPopup) {
				const product = productInPopup;
				product.TeudaTotalRow = 0;
				product.TeudaQuantity = 0;
				product.TeudaPackQuantity = 0;

				product.TeudaBonusQuantity = 0;
				product.ChangePrice = product.NetPrice;
				product.ChangeDiscount = product.discount;
				// product.NetPrice = product.Price
			}

			this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);

			const lsIdentifier = '' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company;

			localStorage.setItem('AllOrder' + lsIdentifier, JSON.stringify(this.AllOrder));

			if (this.AllOrder.length === 0) {
				localStorage.removeItem('AllOrder' + lsIdentifier);

				const localStorageArrToCheck = ['HearaNewOrder', 'HearaNewOrder1', 'HearaNewOrder2', 'HearaNewOrder3', 'HearaNewOrder4', 'SupplyDateTeuda'];

				for (const string of localStorageArrToCheck) {
					if (localStorage.getItem(string + lsIdentifier) !== null) {
						localStorage.removeItem(string + lsIdentifier);
					}
				}

				this.TotalSumOAllOrder = 0;
			}
		}

		setTimeout(() => {
			this.GeneralFunction();
		}, 100);
	}

	YehidotInput(product: Product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, ChangeDiscount, ChangePrice, PKD, CPP, dontTouchPriceOrDiscount } = product;

		if ((qt === 1 || qt === 2) && !this.shouldOverrideAgentProductQuantities) {
		} else {
			const yehidotInput = this.form.controls['Yehidot'];
			const arizotInput = this.form.controls['Arizot'];

			if (isNaN(yehidotInput.value) || yehidotInput.value < 0) {
				yehidotInput.reset(0);
				return;
			}

			const str = yehidotInput.value + '';

			if (str && str.split('.')[1] !== undefined && str.split('.')[1].length > 3) {
				yehidotInput.reset(Number(str.split('.')[0] + '.' + str.split('.')[1].slice(0, 3)));
				return;
			}

			const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

			const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

			if (!order) {
				if (
					(BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true) || BS === 6) &&
					(Stock < yehidotInput.value || (isRallyanceWithDoctype88 && +product.ItemExtra5 < yehidotInput.value)) &&
					!this.shouldOverrideAgentProductQuantities
				) {
					this.StockAlert = true;
					yehidotInput.reset();
					arizotInput.reset();
				}

				if ((BS === 2 || BS === 4) && (Stock < yehidotInput.value || (isRallyanceWithDoctype88 && +product.ItemExtra5 < yehidotInput.value)) && !this.shouldOverrideAgentProductQuantities) {
					console.log({ BS, Stock });

					this.StockAlert = true;
					yehidotInput.reset();
					arizotInput.reset();
				} else {
					this.AllOrder.push({
						Stock,
						ProductId,
						Product_Name,
						Price,
						ItemBarcode,
						ItemPicName,
						BD,
						BP,
						BM,
						MinPrice,
						qt,
						BS,
						ItemPack,
						PKD,
						CPP,
						PermPrice: Price,
						PriceInInput: Price,
						ArizotPrice: 0,
						ChangePrice: ChangePrice || 0,
						ChangeDiscount: ChangeDiscount || 0,
						TeudaPackQuantity: 0,
						TeudaBonusQuantity: 0,
						IfChangePriceOrDisc: 0,
						TeudaBonusPackQuantity: 0,
						TeudaRemark: this.duplicateOrderTeudaRemark || '',

						TeudaItemRemark: '',
						Duplicate: 'false',
						DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',
						Ptve: this._ss.VersionNumber,
						TeudaQuantity: yehidotInput.value,
						YehidotPrice: Price * yehidotInput.value,
						StatusInsertItem: this.Mode ? 'ONLINE' : 'OFFLINE',
					});

					const order = this.AllOrder[this.AllOrder.length - 1];

					if (dontTouchPriceOrDiscount) {
						order.dontTouchPriceOrDiscount = true;
					}

					this.handleTeudaNum();
					this.handleTeudaCreateDate();

					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			} else {
				const quantitiesCheck = yehidotInput.value + order.TeudaPackQuantity * ItemPack;

				if (BS === 1 && (Stock < quantitiesCheck || (isRallyanceWithDoctype88 && +product.ItemExtra5 < quantitiesCheck)) && !this.shouldOverrideAgentProductQuantities) {
					this.StockAlert = true;
					yehidotInput.reset();
					arizotInput.reset();
				} else {
					order.TeudaQuantity = yehidotInput.value;
					order.YehidotPrice = yehidotInput.value * order.Price;
					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			}

			if (yehidotInput.value === null) {
				//TODO wut?
				if (yehidotInput.value === null) {
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0;
					this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice =
						this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity *
						this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price;
					localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
				}
			}

			if (
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 &&
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0
			) {
				// this.FormReset()

				setTimeout(() => {
					if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))] !== undefined) {
						if (
							this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 &&
							this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0
						) {
							this.FormReset();
						}
					}
				}, 2000);

				//
				const product = this.AllProducts.find(ob => ob.ProductId === ProductId);
				const productInPopup = this.testpop.find(ob => ob.ProductId === ProductId);
				if (product) {
					product.TeudaTotalRow = 0;
					product.TeudaQuantity = 0;
					product.TeudaPackQuantity = 0;
					product.TeudaBonusQuantity = 0;
					product.ChangePrice = product.NetPrice;
					product.ChangeDiscount = product.discount;
					// if (BD === 0) {
					//   this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price
					// }
				}
				if (productInPopup) {
					productInPopup.TeudaTotalRow = 0;
					productInPopup.TeudaQuantity = 0;
					productInPopup.TeudaPackQuantity = 0;
					productInPopup.TeudaBonusQuantity = 0;
					productInPopup.ChangePrice = productInPopup.NetPrice;
					productInPopup.ChangeDiscount = productInPopup.discount;
					// if (BD === 0) {
					//   this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].Price
					// }
				}
				//

				this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);
			}

			this.GeneralFunction();
		}
	}

	ArizotInput(product) {
		const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, ChangeDiscount, ChangePrice, PKD, CPP, dontTouchPriceOrDiscount } = product;

		this.HelpPriceArizot = ItemPack * (product.NetPrice || product.Price);

		const order = this.AllOrder.find(ob => ob.ProductId === ProductId);

		const ArizotInput = this.form.controls['Arizot'];
		const YehidotInput = this.form.controls['Yehidot'];

		if (isNaN(ArizotInput.value) || ArizotInput.value < 0) {
			ArizotInput.reset(0);
			return;
		}

		const str = ArizotInput.value + '';

		if (str && str.split('.')[1] !== undefined && str.split('.')[1].length > 3) {
			ArizotInput.reset(Number(str.split('.')[0] + '.' + str.split('.')[1].slice(0, 3)));
			return;
		}

		const isRallyanceWithDoctype88 = this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this._ss.DocType === 88;

		if (!order) {
			if (
				(BS === 2 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) &&
				(Stock < ArizotInput.value * ItemPack || (isRallyanceWithDoctype88 && +product.ItemExtra5 < ArizotInput.value * ItemPack))
			) {
				this.StockAlert = true;
				YehidotInput.reset();
				ArizotInput.reset();
			}

			if ((BS === 1 || BS === 4) && (Stock < ArizotInput.value * ItemPack || (isRallyanceWithDoctype88 && +product.ItemExtra5 < ArizotInput.value * ItemPack))) {
				this.StockAlert = true;
				YehidotInput.reset();
				ArizotInput.reset();
			} else {
				this.AllOrder.push({
					Stock,
					ProductId,
					Product_Name,
					Price,
					ItemPack,
					ItemBarcode,
					ItemPicName,
					BD,
					BP,
					BM,
					MinPrice,
					qt,
					BS,
					PKD,
					CPP,
					ChangePrice: 0,
					YehidotPrice: 0,
					TeudaQuantity: 0,
					ChangeDiscount: 0,
					TeudaBonusQuantity: 0,
					IfChangePriceOrDisc: 0,
					TeudaBonusPackQuantity: 0,
					TeudaRemark: this.duplicateOrderTeudaRemark || '',

					TeudaItemRemark: '',
					Duplicate: 'false',
					DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',
					PermPrice: Price,
					PriceInInput: Price,
					Ptve: this._ss.VersionNumber,
					TeudaPackQuantity: ArizotInput.value,
					ArizotPrice: this.HelpPriceArizot * ArizotInput.value,
				});

				const order = this.AllOrder[this.AllOrder.length - 1];

				if (dontTouchPriceOrDiscount) {
					order.dontTouchPriceOrDiscount = true;
				}

				this.handleTeudaNum();
				this.handleTeudaCreateDate();

				// might be ok to remove typeof check
				if (typeof this.Mode === 'boolean') {
					order.StatusInsertItem = this.Mode ? 'OFFLINE' : 'ONLINE';
				}

				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		} else {
			const calculatedQuantities = ArizotInput.value * ItemPack + order.TeudaQuantity;

			if (BS === 1 && (Stock < calculatedQuantities || (isRallyanceWithDoctype88 && +product.ItemExtra5 < calculatedQuantities))) {
				this.StockAlert = true;
				YehidotInput.reset();
				ArizotInput.reset();
			} else {
				order.TeudaPackQuantity = ArizotInput.value;
				order.ArizotPrice = order.TeudaPackQuantity * ItemPack;
				order.ArizotPrice = order.ArizotPrice * order.Price;
				localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
			}
		}

		if (ArizotInput.value === null || ArizotInput.value === 0) {
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0;
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack;
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice =
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice *
				this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price;
			localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));
		}

		if (
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 &&
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0 &&
			this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity === 0
		) {
			//
			let data = this.AllProducts.find(ob => ob.ProductId === ProductId);
			let data2 = this.testpop.find(ob => ob.ProductId === ProductId);
			if (data !== undefined) {
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaTotalRow = 0;
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0;
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0;
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0;
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ChangePrice =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice;
				this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ChangeDiscount =
					this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].discount;
				// if (BD === 0) {
				//   this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price
				// }
			}
			if (data2 !== undefined) {
				this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaTotalRow = 0;
				this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0;
				this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0;
				this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0;
				this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].ChangePrice =
					this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice;
				this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].ChangeDiscount =
					this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].discount;
				// if (BD === 0) {
				//   this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].Price
				// }
			}
			//

			this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);
		}

		this.GeneralFunction();
	}

	CommentsProductChoose;
	NewHearotParitWithClientId;

	MoveToProductCard(ProductId, number) {
		if (this.isB2BLeasing) return;

		if (this.isCatalogAgent) number = null;

		this.showHideProductDetailPopup(true);

		this.MinAlertChangePrice = false;
		this.MinAlertChangeDiscount = false;

		this.showMoreDetails = false;

		this.FormReset();

		this.ProductCard = true;

		this.ShowHelpLine = false;
		this.testpop = [this.AllProducts.find(prd => prd.ProductId === ProductId)];

		console.log(this.testpop);

		if (this._ss.CustNum === '10134' || this._ss.CustNum === '10264' || this._ss.CustomerInformation.CustChangeCss1 === '1') {
			setTimeout(() => {
				if (number === 0) {
					if (this.testpop[0].qt === 0 || this.testpop[0].qt === 2) {
						document.getElementById('Arizot' + ProductId).focus();
					} else {
						document.getElementById('Yehidot' + ProductId).focus();
					}
				}

				if (number === 1) {
					document.getElementById('Yehidot' + ProductId).focus();
				}

				if (number === 2) {
					document.getElementById('Arizot' + ProductId).focus();
				}

				this.GeneralFunction();
			}, 50);
		} else {
			setTimeout(() => {
				if (number === 0) {
					if (this.testpop[0].qt === 0 || this.testpop[0].qt === 3) {
						document.getElementById('Yehidot' + ProductId).focus();
					} else {
						document.getElementById('Arizot' + ProductId).focus();
					}
				}

				if (number === 1) {
					document.getElementById('Yehidot' + ProductId).focus();
				}

				if (number === 2) {
					document.getElementById('Arizot' + ProductId).focus();
				}

				this.GeneralFunction();
			}, 50);
		}

		if (this._ss.CustomerInformation.IsPackDefault === '1') {
			setTimeout(() => {
				document.getElementById('Arizot' + ProductId).focus();
			}, 100);
		}

		//PRODUCT IS IN LOWER CASE !!!!!!!!!
		setTimeout(() => {
			this._ss.GetHearotPerProduct(ProductId).subscribe(res => {
				this.CommentsProduct = res;
				this.CommentsProduct = this.CommentsProduct.recordset;

				for (let x = 0; x < this.CommentsProduct.length; x++) {
					let str = this.CommentsProduct[x].HeadLineStr;
					this.CommentsProduct[x].HeadLineStr = str.toString().toLowerCase();
				}

				const profit = this.CommentsProduct.find(item => item.HeadLineStr === ' מחיר מכירה ');

				if (profit) {
					console.log('found profit');
					this.profitNumber = profit.DataLineStr;
				}

				if (this._ss.CustomerInformation.CustChangeCss2 === '1') {
					this._ss.GetHearotPerProductClick(ProductId).subscribe(res => {
						this.CommentsProductChoose = res;
						this.CommentsProductChoose = this.CommentsProductChoose.recordset;
					});
				}
			});
		}, 100);
	}

	BackToProductsAll() {
		this.FormReset();
		this.OneProductPop = false;
		this.ProductCard = false;

		var elmnt = document.getElementById('Product' + this.ProductIdForBack);
		elmnt.scrollIntoView({ block: 'center' });

		setTimeout(() => {
			this.GeneralFunction();
		}, 20);
	}

	AreYouSureDeletePop = false;

	OpenAreYouSureDeletePop() {
		this.AreYouSureDeletePop = true;
	}

	CloseAreYouSureDeletePop() {
		this.AreYouSureDeletePop = false;
	}

	//Search start of word if >= 2 chars, otherwise search anywhere in the word
	SearchProducts() {
		this.virtualScroll.scrollToIndex(0);

		if (this.form.controls['ProductSearch'].value === null) return;

		this.ProductCard = false;
		this.FormReset();

		this.handleSearchFunctionality();

		this.SearchErrorPop = !this.AllProducts.length;

		this.GeneralFunction();
	}

	handleSearchFunctionality() {
		const arrayToSearch = this.SearchProductInAllProducts === true ? this.SaveSectionSearch : this.AllProductsSearch;

		this.AllProducts = [];

		const productSearchValue: string = this.form.controls['ProductSearch'].value.toLowerCase();
		const productSearchValueLength = productSearchValue.length;

		const rankSearchResults = this._ss.CustomerInformation.SearchLogic === '1';

		if (!productSearchValue) {
			this.AllProducts = arrayToSearch;

			return;
		}

		let val, val2;

		switch (this.form.controls['SearchOptions'].value) {
			case 'Name':
				val = 'Product_Name';
				val2 = 'Product_NameFilterd';
				break;
			case 'Code':
				val = 'ProductId';
				val2 = 'ProductIdFilterd';
				break;
			case 'Barcode':
				val = 'ItemBarcode';
				break;

			default:
				break;
		}

		if (val) {
			if (productSearchValueLength <= 2) {
				for (let i = 0; i < arrayToSearch.length; i++) {
					if (arrayToSearch[i][val].toString().slice(0, productSearchValueLength).toLowerCase() === productSearchValue) {
						this.AllProducts.push(arrayToSearch[i]);
					}
				}
			}

			if (productSearchValueLength > 2) {
				const splitValue = productSearchValue.split(' ');

				for (let i = 0; i < arrayToSearch.length; i++) {
					let counter = 0,
						otherVal = '';

					const prodWithoutSpaces = (arrayToSearch[i][val] || '').replace(/\s/g, '').toLowerCase();

					if (val2) {
						otherVal = (arrayToSearch[i][val2] || '').replace(/\s/g, '').toLowerCase();
					}

					// V8 optimizes this if statement
					if (typeof otherVal === 'string' && typeof prodWithoutSpaces === 'string') {
						for (let j = 0; j < splitValue.length; j++) {
							if ((prodWithoutSpaces && prodWithoutSpaces.indexOf(splitValue[j]) > -1) || (otherVal && otherVal.indexOf(splitValue[j]) > -1)) {
								counter++;
							}
						}
					}

					if (counter === splitValue.length) {
						this.AllProducts.push(arrayToSearch[i]);
					}
				}
			}

			return;
		}

		// search in 'all' option
		if (productSearchValueLength <= 2) {
			const len = productSearchValueLength;
			for (let x = 0; x < arrayToSearch.length; x++) {
				if (
					(arrayToSearch[x].Product_Name || '').toString().slice(0, len).toLowerCase() === productSearchValue ||
					(arrayToSearch[x].ProductId || '').toString().slice(0, len).toLowerCase() === productSearchValue ||
					(arrayToSearch[x].ItemExtra1 || '').toString().slice(0, len).toLowerCase() === productSearchValue
				) {
					this.AllProducts.push(arrayToSearch[x]);
				}
			}
		}

		if (productSearchValueLength > 2) {
			const splitValue = productSearchValue.split(' ');

			const tempArr = [];

			for (let i = 0; i < arrayToSearch.length; i++) {
				let counter = 0;

				const { Product_Name, Product_NameFilterd, ProductId, ProductIdFilterd, ItemBarcode, ItemExtra1 } = arrayToSearch[i];

				const prodNameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
					filteredProdNameWithoutSpaces = (Product_NameFilterd || '').replace(/\s/g, '').toLowerCase(),
					productIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
					filteredProductIdWithoutSpaces = (ProductIdFilterd || '').replace(/\s/g, '').toLowerCase(),
					itemBarcodeWithoutSpaces = (ItemBarcode || '').replace(/\s/g, '').toLowerCase(),
					itemExtra1WithoutSpaces = (ItemExtra1 || '').replace(/\s/g, '').toLowerCase(),
					allStrings =
						typeof prodNameWithoutSpaces === 'string' &&
						typeof filteredProdNameWithoutSpaces === 'string' &&
						typeof filteredProductIdWithoutSpaces === 'string' &&
						typeof itemBarcodeWithoutSpaces === 'string' &&
						typeof itemExtra1WithoutSpaces === 'string' &&
						typeof productIdWithoutSpaces === 'string';

				// V8 optimizes this if statement, maybe
				if (allStrings) {
					for (let j = 0; j < splitValue.length; j++) {
						if (
							(prodNameWithoutSpaces && prodNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(filteredProdNameWithoutSpaces && filteredProdNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(productIdWithoutSpaces && productIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(filteredProductIdWithoutSpaces && filteredProductIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(itemBarcodeWithoutSpaces && itemBarcodeWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(itemExtra1WithoutSpaces && itemExtra1WithoutSpaces.indexOf(splitValue[j]) > -1)
						) {
							counter++;
						}
					}

					if (counter >= splitValue.length) {
						// rank exact matches higher in search
						if (rankSearchResults && Product_Name && Product_Name.indexOf(productSearchValue) > -1) {
							tempArr.push(arrayToSearch[i]);
						} else {
							this.AllProducts.push(arrayToSearch[i]);
						}
					}
				}
			}

			// rank exact matches higher in search
			if (tempArr.length) {
				this.AllProducts = [...tempArr, ...this.AllProducts];
			}
		}
	}

	SectionSearchClear() {
		this.Groups = this.GroupsSearch;
		this.form.controls['SectionSearch'].reset();
	}

	//TODO refactor this mess of a function

	SearchSection() {
		window.scrollTo(0, 0);

		this.Groups = [];

		if (this.form.controls['SectionSearch'].value === '' || this.form.controls['SectionSearch'].value.length === 0) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				this.Groups.push(this.GroupsSearch[x]);
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 1) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 1) === this.form.controls['SectionSearch'].value.toString().slice(0, 1) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 1) === this.form.controls['SectionSearch'].value.toString().slice(0, 1)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 2) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 2) === this.form.controls['SectionSearch'].value.toString().slice(0, 2) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 2) === this.form.controls['SectionSearch'].value.toString().slice(0, 2)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 3) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 3) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(1, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(2, 5) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(3, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(4, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(5, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(6, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(7, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(8, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(9, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(10, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(11, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(12, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(13, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(14, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(15, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(16, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupName.toString().slice(17, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 3) === this.form.controls['SectionSearch'].value.toString().slice(0, 3)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 4) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(1, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(2, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(3, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(4, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(5, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(6, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(7, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(8, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(9, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(10, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(11, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(12, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(13, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(14, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(15, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupName.toString().slice(16, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 4)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 5) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 5) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(1, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(2, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(3, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(4, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(5, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(6, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(7, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(8, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(9, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(10, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(11, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(12, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(13, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(14, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupName.toString().slice(15, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 5) === this.form.controls['SectionSearch'].value.toString().slice(0, 5)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 6) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(1, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(2, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(3, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(4, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(5, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(6, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(7, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(8, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(9, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(10, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(11, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(12, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(13, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupName.toString().slice(14, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 6)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 7) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(1, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(2, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(3, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(4, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(5, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(6, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(7, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(8, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(9, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(10, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(11, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(12, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupName.toString().slice(13, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 7)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 8) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(1, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(2, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(3, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(4, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(5, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(6, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(7, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(8, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(9, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(10, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(11, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupName.toString().slice(12, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 8)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 9) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 9) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 9)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}
		if (this.form.controls['SectionSearch'].value.length === 10) {
			for (let x = 0; x < this.GroupsSearch.length; x++) {
				if (
					this.GroupsSearch[x].GroupName.toString().slice(0, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 10) ||
					this.GroupsSearch[x].GroupId.toString().slice(0, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 10)
				) {
					this.Groups.push(this.GroupsSearch[x]);
					if (this.Groups.length === 30) {
						break;
					}
				}
			}
		}

		//-------------------->
	}

	handleGroupDiscountsClientAndCompanyFilter() {
		this.allGroupDiscounts = this.allGroupDiscounts.filter(grp => grp.cl == this._ss.OneClientInfo.ClientId && grp.cm == (this._ss.OneClientInfo.company || 1));
	}

	//SEARCH SECTION // DOWN
	viewTypes = {
		Big: 'big',
		Small: 'small',
		Medium: 'medium',
		Inline: 'inline',
	};
	scrollTypes = {
		Up: 'up',
		Down: 'down',
	};
	productType: string = this.viewTypes.Inline;
	filterSortActive = false;
	filterSortBlock = false;
	presentBlock = false;
	showDepartmentsPopup = false;
	showDepartmentsList = false;
	showProductPopup = false;
	showProductDetailPopup = false;
	showSortPopup = false;
	showSortList = false;
	windowScroll = false;
	HelpSwitchStyleAllProducts = [];
	inlineProducts = [
		{
			title: 'test1',
			packaging: 4,
			present: {
				icon: true,
				showContent: false,
			},
		},
		{
			title: 'test2',
			packaging: 5,
			present: {
				icon: true,
				showContent: false,
			},
		},
		{
			title: 'test3',
			packaging: 6,
			present: {
				icon: true,
				showContent: false,
			},
		},
	];
	addComment = false;
	windowWidth: number;
	productsPerRowMedium = 2;
	scrollType = '';

	showLogoutPopup = false;
	showAddPopup = false;

	defaultPositionY = 0;
	offsetTop = null;

	// @HostListener('window:scroll', ['$event']) onScrollEvent(): void {
	// const currentPositionY = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
	// const deltaY = this.defaultPositionY - currentPositionY;

	// this.offsetTop = null;
	// this.windowScroll = window.pageYOffset !== 0;
	// this.scrollType = deltaY > 0 ? this.scrollTypes.Up : this.scrollTypes.Down ;
	// this.defaultPositionY = currentPositionY;

	// if (window.pageYOffset === 0) {
	//   this.scrollType = this.scrollTypes.Up;
	// }
	// }

	mouseWheelFunc(event): string {
		const delta = Math.max(-1, Math.min(1, event.wheelDelta || -event.detail));

		return delta > 0 ? this.scrollTypes.Up : delta < 0 ? this.scrollTypes.Down : '';
	}

	setProductSmallView(): string {
		return this.windowWidth >= 768 ? this.viewTypes.Medium : this.viewTypes.Small;
	}

	setProductMediumView(): string {
		return this.windowWidth >= 768 ? this.viewTypes.Small : this.viewTypes.Medium;
	}

	chooseViewType(type: string): void {
		for (let i = 0; i < this.AllProducts.length; i++) {
			const element = this.AllProducts[i];
			element.present.showContent = false;
		}
		this.productType = type;
		this.ProductCard = false;
		window.scrollTo(0, 0);
		this.virtualScroll.scrollToIndex(0);

		localStorage.setItem('view', type);

		setTimeout(() => {
			this.handleAdjustVirtualViewportHeight();
			this.GeneralFunction();
		}, 50);
		this.FormReset();
	}

	showHideSortAndDepartments(bool: boolean) {
		this.showHideSortBlock(bool);
		this.showHideDepartmentsPopup(bool);
	}

	showHideSortBlock(value: boolean): void {
		this.filterSortActive = value;
		this.filterSortBlock = value;
	}

	showHideDepartmentsPopup(value: boolean): void {
		this.addRemoveBodyClass(value);

		this.showDepartmentsPopup = value;

		if (this.HasMainGroup === '1') {
			// this.HasMahlakotMain = 1
			// this.Groups = this._ss.SaveMainGroups
			// this.GroupsSearch = this._ss.SaveMainGroups
		}
	}

	changeDepartmentSort(ev: { source: MatRadioButton; value: string }): void {
		if (ev.value === '1') {
			this.Groups.sort((a, b) => a.GroupId.localeCompare(b.GroupId));
		}

		if (ev.value === '2') {
			this.Groups.sort((a, b) => a.GroupName.localeCompare(b.GroupName));
		}
	}

	ResetGroups() {
		if (this.HasMainGroup === '1') {
			this.HasMahlakotMain = 1;
			this.Groups = this._ss.SaveMainGroups;
			this.GroupsSearch = this._ss.SaveMainGroups;
		}
	}

	showHideSortPopup(value: boolean, key: string): void {
		this.addRemoveBodyClass(value);

		this.showSortPopup = value;

		//TODO Needs to be rewritten as unclosured dependency to affect
		// ? What's the point of this part ? What was the intention ?
		if (key == 'forget') {
			document.querySelectorAll('ItemExtra1').forEach((el: HTMLDivElement) => {
				el.style.backgroundColor = 'white';
			});
		}
	}

	showHideSortList(): void {
		this.showSortList = !this.showSortList;
	}

	addRemoveBodyClass(value: boolean): void {
		if (value) {
			document.body.classList.add('no-scroll');
		} else {
			document.body.classList.remove('no-scroll');
		}
	}

	showPresentContent(index): void {
		this.AllProducts.forEach((product, i) => {
			product.present.showContent = index === i && !product.present.showContent;
		});

		setTimeout(() => {
			this.FormReset();
			this.GeneralFunction();
		}, 100);
	}

	showHideProductPopup(value: boolean): void {
		this.addRemoveBodyClass(value);

		this.showProductPopup = value;
	}

	picname = '';

	showHideProductDetailPopup(value: boolean): void {
		this.profitNumber = 0;
		this.addRemoveBodyClass(value);

		this.showProductDetailPopup = value;

		if (this._ss.CustomerInformation.ShowFileDownload === '1' && value && this.picname) {
			this.doesImageExistInFolder(this.picname);
		}

		this.GeneralFunction();
		this.HistoryaParitVar = null;
	}

	showHideMenu(value: boolean): void {
		this._ss.openMenuAndAnimateButton(document.querySelector('.hamburger-button'));
	}

	scrollTo(id: string, position?): void {
		const item = document.getElementById(id);
		const itemOffsetTop = item.offsetTop;

		if (itemOffsetTop !== this.offsetTop) {
			item.scrollIntoView({ behavior: 'smooth', block: position ? position : 'start' });

			this.offsetTop = itemOffsetTop;
		}
	}

	showHideLogoutPopup(value: boolean): void {
		this.showLogoutPopup = value;
	}

	showHideAddPopup(value: boolean): void {
		this.addRemoveBodyClass(value);
		this.showHideProductDetailPopup(!value);
		this.MinAlertChangePrice = false;
		this.MinAlertChangeDiscount = false;

		this.showAddPopup = value;
	}

	DohotParitPop = false;
	HistoryaParitPop = false;

	DohotParit(ProductId) {
		if (this.DohotParitPop === false) {
			if (this.HistoryaParitVar === null) {
				this._ss.GetAllHistoryaParitClientService(ProductId).subscribe({
					next: res => {
						this.HistoryaParitVar = res;
						this.HistoryaParitVar = this.HistoryaParitVar.recordset;

						this.loadingHistoryaParit = false;

						this.teudaLength = this.HistoryaParitVar?.[0]?.DocDocNum?.length;

						this.HistoryaParitVar.sort((a, b) => new Date(b.DocCreateDate).getTime() - new Date(a.DocCreateDate).getTime());
					},
					error: err => {
						this.loadingHistoryaParit = false;
					},
				});
			}
			this.loadingHistoryaParit = false;
			this.DohotParitPop = true;
		} else {
			this.loadingHistoryaParit = false;
			this.DohotParitPop = false;
		}
	}

	@ViewChild('historyaTableStart') rightSideOfTableHistoriyaOrDohot: ElementRef<HTMLTableCellElement>;
	@ViewChild('historyaTableStart1') rightSideOfTableHistoriyaOrDohotPopupTable: ElementRef<HTMLTableCellElement>;
	loadingHistoryaParit = false;
	teudaLength;
	HistoryaParitVar = null;
	HistoryaParit(ProductId) {
		this.loadingHistoryaParit = true;

		if (this.HistoryaParitPop === false) {
			if (this.HistoryaParitVar === null) {
				this._ss.GetAllHistoryaParitClientService(ProductId).subscribe({
					next: res => {
						this.HistoryaParitVar = res;
						this.HistoryaParitVar = this.HistoryaParitVar.recordset;
						this.loadingHistoryaParit = false;

						this.teudaLength = this.HistoryaParitVar?.[0]?.DocDocNum?.length;

						this.HistoryaParitVar.sort((a, b) => new Date(b.DocCreateDate).getTime() - new Date(a.DocCreateDate).getTime());

						setTimeout(() => {
							this.rightSideOfTableHistoriyaOrDohot.nativeElement.scrollIntoView();
						}, 10);
					},
					error: err => {
						this.HistoryaParitVar = null;
						this.loadingHistoryaParit = false;
					},
				});
			} else {
				this.loadingHistoryaParit = false;

				setTimeout(() => {
					this.rightSideOfTableHistoriyaOrDohot.nativeElement.scrollIntoView();
				}, 10);
			}

			this.HistoryaParitPop = true;
			this.loadingHistoryaParit = false;
		} else {
			this.HistoryaParitPop = false;
			this.loadingHistoryaParit = false;
		}
	}

	//   CalculaterPop = false
	//   CalculaterPopClose() {
	// 	 this.CalculaterPop = false
	//   }

	//   CalculaterPopOpen() {
	// 	 this.CalculaterPop = true
	//   }
	//   currentNumber = '0';
	//   firstOperand = null;
	//   operator = null;
	//   waitForSecondNumber = false;
	//   getNumber(v: string) {

	// 	 if (this.waitForSecondNumber) {
	// 		this.currentNumber = v;
	// 		this.waitForSecondNumber = false;
	// 	 } else {
	// 		this.currentNumber === '0' ? this.currentNumber = v : this.currentNumber += v;

	// 	 }
	//   }
	//   getDecimal() {
	// 	 if (!this.currentNumber.includes('.')) {
	// 		this.currentNumber += '.';
	// 	 }
	//   }
	//   private doCalculation(op, secondOp) {
	// 	 switch (op) {
	// 		case '+':
	// 		  return this.firstOperand += secondOp;
	// 		case '-':
	// 		  return this.firstOperand -= secondOp;
	// 		case '*':
	// 		  return this.firstOperand *= secondOp;
	// 		case '/':
	// 		  return this.firstOperand /= secondOp;
	// 		case '=':
	// 		  return secondOp;
	// 	 }
	//   }
	//   getOperation(op: string) {

	// 	 if (this.firstOperand === null) {
	// 		this.firstOperand = Number(this.currentNumber);

	// 	 } else if (this.operator) {
	// 		const result = this.doCalculation(this.operator, Number(this.currentNumber))
	// 		this.currentNumber = String(result);
	// 		this.firstOperand = result;
	// 	 }
	// 	 this.operator = op;
	// 	 this.waitForSecondNumber = true;

	//   }
	//   clear() {
	// 	 this.currentNumber = '0';
	// 	 this.firstOperand = null;
	// 	 this.operator = null;
	// 	 this.waitForSecondNumber = false;
	//   }

	handleTeudaNum() {
		//TODO refactor after 613.3
		const isTeudaNumAlreadyExisting = this.AllOrder.find(ord => ord?.TeudaNum);

		let TeudaNum = new Date().getTime() + '000' + this._ss.AgentIdConnected;

		// Reclamation can only have up to 16 digits
		if (this._ss.DocType === 555) {
			TeudaNum = '' + new Date().getTime();
		}

		if (isTeudaNumAlreadyExisting) {
			this.AllOrder[this.AllOrder.length - 1].TeudaNum = isTeudaNumAlreadyExisting.TeudaNum;
		} else {
			this.AllOrder.forEach(ord => {
				ord.TeudaNum = TeudaNum;
			});
		}
	}

	handleTeudaCreateDate() {
		//TODO refactor after 613.3
		const isCreateDateAlreadyExisting = this.AllOrder.find(ord => ord?.TeudaCreateDate);

		if (isCreateDateAlreadyExisting) {
			this.AllOrder[this.AllOrder.length - 1].TeudaCreateDate = isCreateDateAlreadyExisting.TeudaCreateDate;
		} else {
			const TeudaCreateDate = new Date().toISOString();
			this.AllOrder.forEach(ord => {
				ord.TeudaCreateDate = TeudaCreateDate;
			});
		}
	}

	preventContextAndDownload(e: PointerEvent | MouseEvent) {
		// alert('triggers context event')
		if (!('share' in navigator)) {
			const a = document.createElement('a');
			a.href = (e.srcElement as HTMLImageElement).currentSrc;
			a.download = '';
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
		}
	}

	handleGetDataURLForImageDownload(src: string, filename: string, e: Event) {
		if (e) e.preventDefault();

		const image = new Image();
		image.crossOrigin = 'Anonymous';

		image.onload = function () {
			const canvas = document.createElement('canvas'),
				context = canvas.getContext('2d');

			canvas.height = this['naturalHeight'];
			canvas.width = this['naturalWidth'];
			context.drawImage(this as HTMLImageElement, 0, 0);

			const dataURL = canvas.toDataURL('image/jpeg'),
				a = document.createElement('a');

			a.href = dataURL;
			a.download = filename + '.jpg';
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
		};

		image.src = src;
	}

	triggerDownloadWithContextMenu(e: Event) {
		console.log(e);
	}

	openExtraInfoModal(e: MouseEvent) {
		console.log(e.clientX, e.clientY);
	}

	async openDialog(product) {
		if (this.isCatalogAgent) return;
		this.MinAlertChangePrice = false;
		this.MinAlertChangeDiscount = false;

		this.showMoreDetails = false;

		this.FormReset();

		this.CommentsProduct = [];

		this.ShowHelpLine = false;
		this.testpop = [product];

		console.log(this.testpop);

		this.GeneralFunction();

		//PRODUCT IS IN LOWER CASE !!!!!!!!!
		setTimeout(() => {
			this._ss.GetHearotPerProduct(product.ProductId).subscribe({
				next: res => {
					this.CommentsProduct = res;
					this.CommentsProduct = this.CommentsProduct.recordset;

					for (let x = 0; x < this.CommentsProduct.length; x++) {
						let str = this.CommentsProduct[x].HeadLineStr;
						this.CommentsProduct[x].HeadLineStr = str.toString().toLowerCase();
					}

					this.dialog.openDialogs[0].componentInstance.data.CommentsProduct = this.CommentsProduct;

					if (this._ss.CustomerInformation.CustChangeCss2 === '1') {
						this._ss.GetHearotPerProductClick(product.ProductId).subscribe(res => {
							this.CommentsProductChoose = res;
							this.CommentsProductChoose = this.CommentsProductChoose.recordset;
						});
					}
				},
				complete: () => {
					this.dialog.openDialogs[0].componentInstance.data.loadingComments = false;
				},
			});
		}, 100);

		this.dialog.open(ProductInfoDialogComponent, {
			data: { ap: this.testpop[0], CommentsProduct: this.CommentsProduct, ShowProfit: this.ShowProfit, loadingComments: true },
			maxHeight: '80vh',
		});

		if (!this.showProductDetailPopup) {
			const sub = this.dialog.afterAllClosed.subscribe(() => {
				this.testpop = null;
				sub.unsubscribe();
			});
		}
	}

	doesImageExist = '';

	doesImageExistInFolder(picname) {
		this._ss.checkIfImageExistInServer(picname).subscribe({
			next: (res: { file: string }) => {
				this.doesImageExist = res.file;
				console.log({ res });
			},
			error: err => {
				console.log(err);
			},
		});
	}

	handleUnBlockQty() {
		if (this._ss.CustomerInformation.UnBlockQty && this._ss.CustomerInformation.UnBlockQty !== '0') {
			const { UnBlockQty } = this._ss.CustomerInformation,
				{ DocType } = this._ss;

			if (DocType === 74) {
				if (UnBlockQty === '1' || UnBlockQty === '3') {
					this.shouldOverrideAgentProductQuantities = true;
				}
				return;
			}

			if (DocType === 7) {
				if (UnBlockQty === '2' || UnBlockQty === '3') {
					this.shouldOverrideAgentProductQuantities = true;
				}
				return;
			}
		}
	}

	handleBlockInputs() {
		if (this._ss.CustomerInformation.BlockChangingPriceBonusDiscountOrQuantities && this._ss.CustomerInformation.BlockChangingPriceBonusDiscountOrQuantities !== '0') {
			const { BlockChangingPriceBonusDiscountOrQuantities: block } = this._ss.CustomerInformation;

			if (block === '1') {
				this.shouldDisableChangingInputs = true;
			}
			if (block === '2') {
				this.shouldDisablePriceAndDiscountInput = true;
			}
			if (block === '3') {
				this.shouldDisableChangingClickingFunctions = true;
			}
		}
	}

	async postOnInitFunctions() {
		this.handleAdjustVirtualViewportHeight();

		this.FilterProductName();
		this.handleSortProducts();
		this.handleSpecialDoctype();
		this.handleOnlyInPriceListParameter();
		this.handleSortWhenEnter();

		if (this._ss.CustomerInformation.HasSpecials === '1') {
			await this.handleGetSpecials();
			this.markProductsAsPartOfSpecial();
		}

		this.GeneralFunction();
	}

	markProductsWithClearerProperties() {
		for (const product of this.AllProductsSearch) {
			product.basePrice = product.NetPrice;
		}
	}

	handleAdjustVirtualViewportHeight() {
		if (this.virtualScroll) {
			const element = this.virtualScroll.elementRef.nativeElement;
			const { y } = element.getBoundingClientRect();
			element.style.height = `calc( 100vh - ${y}px)`;
		}
	}
	handleSortWhenEnter() {
		if (this._ss.BackToProductsFromTeuda) {
			// Might be duplicate of  if (this._ss.SpecPriceSs !== null) in ngoninit
			this.ChoosenSection = this._ss.BackToProductsFromTeudaSectionName;
			return;
		}

		if (!this._ss.CustomerInformation.SortWhenEnter || this._ss.CustomerInformation.SortWhenEnter === '0') return;

		if (['1', '2', '3'].includes(this._ss.CustomerInformation.SortWhenEnter)) {
			this.Shchichim(+this._ss.CustomerInformation.SortWhenEnter);
			return;
		}

		//4 or 5. typescript doesn't calculate numbers
		//@ts-ignore
		this.handleLastBoughtOnFilter((+this._ss.CustomerInformation.SortWhenEnter - 3) * 30);
	}

	handleSpecialDoctype() {
		const ls = localStorage.getItem('DocSpecialProducts');

		const specialDocProductIDs = ls ? JSON.parse(decompress(ls)) : ls;

		console.log({ specialDocProductIDs });

		if (!specialDocProductIDs) return;

		const filteredWithDoctype = specialDocProductIDs.filter(special => special.DocType === this._ss.DocType);

		if (!filteredWithDoctype.length) return;

		// const set = new Set(filteredWithDoctype.map(spc => spc.ProductID));

		const filteredWithDoctypeHash = filteredWithDoctype.reduce((prev, curr) => {
			prev[curr.ProductID] = curr;
			return prev;
		}, {});

		this.AllProductsSearch = this.AllProductsSearch.filter(prd => filteredWithDoctypeHash[prd.ProductId]).map(prd => {
			const { price, discount, extra5, stock, Stock } = filteredWithDoctypeHash[prd.ProductId];

			if (extra5 === '1') {
				prd.PermPrice = prd.ShowPrice = prd.Price;
				prd.PriceInInput = prd.ChangePrice = price;

				prd.ChangeDiscount = prd.discount = discount;

				prd.BD = prd.BP = prd.BB = 1;

				// I dont remember if the name of the column is capitalized
				prd.Stock = stock ?? Stock;

				prd.Price = prd.NetPrice = price * (1 - discount / 100);
				prd.dontTouchPriceOrDiscount = true;
			}
			return prd;
		});
		this.AllProducts = this.AllProducts.filter(prd => filteredWithDoctypeHash[prd.ProductId]);
		// .map(prd => {
		// 	const {price,discount,extra5} = filteredWithDoctypeHash[prd.ProductId]

		// 	if (extra5 === '1'){
		// 		prd.PermPrice = prd.Price
		// 		prd.PriceInInput = prd.ChangePrice = price

		// 		prd.ChangeDiscount = prd.discount = discount

		// 		prd.Price = prd.NetPrice = price * (1 - (discount / 100))
		// 		prd.dontTouchPriceOrDiscount = true
		// 	}
		// 	return prd
		// })

		const byDate = this.SaveSectionSearchOnlySpecPricessOrderByDate;

		if (byDate && byDate.length) {
			this.SaveSectionSearchOnlySpecPricessOrderByDate = byDate
				.filter(prd => filteredWithDoctypeHash[prd.ProductId])
				.map(prd => {
					const { price, discount, extra5 } = filteredWithDoctypeHash[prd.ProductId];

					if (extra5 === '1') {
						prd.PermPrice = prd.Price;
						prd.PriceInInput = prd.ChangePrice = price;

						prd.ChangeDiscount = prd.discount = discount;

						prd.Price = prd.NetPrice = price * (1 - discount / 100);
						prd.dontTouchPriceOrDiscount = true;
					}
					return prd;
				});
		}
	}

	handleOnlyInPriceListParameter() {
		if (this._ss.CustomerInformation.OnlyInClientPriceList !== '1' || this._ss.DocType === 74 || this._ss.BackToProductsFromTeuda) return;

		const priceListSet = new Set(this.FilterMehironim.map(mehiron => mehiron.it));

		this.AllProductsSearch = this.AllProductsSearch.filter(prd => priceListSet.has(prd.ProductId));
		this.AllProducts = this.AllProducts.filter(prd => priceListSet.has(prd.ProductId));

		const byDate = this.SaveSectionSearchOnlySpecPricessOrderByDate;

		if (byDate && byDate.length) {
			this.SaveSectionSearchOnlySpecPricessOrderByDate = byDate.filter(prd => priceListSet.has(prd.ProductId));
		}
	}

	async handleGetSpecials() {
		this.updatingSpecials = true;

		await new Promise<void>(resolve => {
			this._ss
				.getAllSpecials()
				.pipe(catchError(() => throwError(() => resolve())))
				.subscribe({
					next: res => {
						if (res === 'ConnectionError' || res === 'RequestError') {
							if (this._ss.allSpecials.length) {
								this.allSpecials = this._ss.allSpecials;

								return resolve();
							}

							const ls = localStorage.getItem('allSpecials');
							if (ls) {
								this._ss.allSpecials = this.allSpecials = JSON.parse(decompress(ls));
							}
							return resolve();
						}

						this._ss.allSpecials = this.allSpecials = res.recordset;

						localStorage.setItem('allSpecials', JSON.stringify(this._ss.allSpecials));

						resolve();
					},
				});
		});

		if (this.allSpecials.length) {
			const today = new ChangedDate().getChangedTime().getTime();

			this._ss.allSpecials = this.allSpecials = this.allSpecials.filter(
				sp => sp.SpecialStatus !== 1 && ((new Date(sp.StartDate).getTime() <= today && new Date(sp.EndDate).getTime() >= today) || sp.SpecialStatus === 2),
			);

			for (const ord of this.AllOrder) {
				if (typeof ord.SpecialID === 'number') {
					this.specialsInCart[ord.SpecialID] = { special: this.allSpecials.filter(sp => sp.SpecialID === ord.SpecialID), quantity: ord.quantity };
				}
			}
			this.isSpecialsPopupOpen = true;
		}

		this.updatingSpecials = false;

		console.log({ specials: this.allSpecials, display: this.allSpecials$.value });

		return;
	}

	markProductsAsPartOfSpecial() {
		const hash = this.allSpecials.reduce((prev, curr) => {
			if (!prev[curr.ProductID]) {
				prev[curr.ProductID] = [curr.SpecialID];
			} else {
				prev[curr.ProductID].push(curr.SpecialID);
			}

			return prev;
		}, {});

		this.AllProductsSearch = this.AllProductsSearch.map(prd => {
			if (hash[prd.ProductId]) {
				prd.inSpecial = [...hash[prd.ProductId]];
			}
			return prd;
		});
	}

	openSpecialsPopupFiltered(specialIDs: number[]) {
		this.showOnlyTheseSpecials = specialIDs;
		this.refreshSpecials();
		this.isSpecialsPopupOpen = true;
	}

	handleCloseSpecialsPopup() {
		this.showOnlyTheseSpecials = null;
		this.isSpecialsPopupOpen = false;
	}

	refreshSpecials() {
		const hash: SpecialObjectHash<Special> = this.allSpecials.reduce((acc: SpecialObjectHash<Special>, item) => {
			if (!acc[item.SpecialID]) {
				acc[item.SpecialID] = { ...item, length: 1 };

				return acc;
			}

			acc[item.SpecialID].length++;
			return acc;
		}, {});

		let specialsArr = Object.values(hash).map(spc => ({ ...spc, quantity: this.specialsInCart[spc.SpecialID]?.quantity || 0 }));

		if (this.showOnlyTheseSpecials?.length) {
			specialsArr = specialsArr.filter(spc => this.showOnlyTheseSpecials.includes(spc.SpecialID));
		}

		this.allSpecials$.next(specialsArr);

		// this.AllProducts = specialsArr.concat(this.AllProducts.filter(prd => typeof prd.SpecialID !== 'number'));
	}

	// showSpecialsInCart(){
	// 	this.AllProducts = this.AllOrder.filter(ord => ord.specialID).map(ord => ({...this.productsHash[ord.Duplicate],...ord,present:{icon: true,showContent:false}}))
	// }

	handlePopulateProductHash() {
		if (!Object.getOwnPropertyNames(this.productsHash).length) {
			this.productsHash = this.AllProductsSearch.reduce((prev, curr) => {
				prev[curr.ProductId] = curr;
				return prev;
			}, {});
		}
	}

	handleChangeSpecialInCart(specialObj: Special, action: 'increment' | 'decrement', quantity: number) {
		const { SpecialID: specialID } = specialObj;

		if (!quantity) return;

		this.handlePopulateProductHash();

		const special = this.allSpecials.filter(sp => sp.SpecialID === specialID);

		const specialInCart = this.specialsInCart[specialID];

		if (action === 'increment') {
			this.handleIncrementSpecialInCart(special, specialInCart, quantity);
		}

		if (action === 'decrement') {
			this.handleDecrementSpecialInCart(special, specialInCart, quantity);
		}
	}

	handleIncrementSpecialInCart(special: Special[], specialInCart: SpecialInCart, quantity: number) {
		const { SpecialID: specialID, MaxInCart } = special[0];
		if (specialInCart && MaxInCart && MaxInCart <= specialInCart.quantity) {
			alert('אין אפשרות להוסיף מבצע זה מכיוון שהוא הגיע למכסה');

			// If somehow goes over maxincart
			specialInCart.quantity = MaxInCart;
			return;
		}

		if (!specialInCart) {
			const addToAllOrder = this.returnSpecialObject(special[0], quantity);

			for (const sp of special) {
				const { ProductID, TeudaItemNetPrice, TeudaPackQuantity, TeudaQuantity } = sp;

				const { ItemPack } = this.productsHash[ProductID];

				addToAllOrder.IDs.push(sp.ID);

				addToAllOrder.TeudaItemNetPrice += (TeudaQuantity + TeudaPackQuantity * ItemPack) * TeudaItemNetPrice;
			}
			this.AllOrder.push(addToAllOrder);

			this.specialsInCart[specialID] = specialInCart;

			this.handleTeudaNum();
			this.handleTeudaCreateDate();
			this.GeneralFunction();
			return;
		}

		const order = this.AllOrder.find(ord => ord.SpecialID === specialID);
		order.quantity += quantity;
		this.GeneralFunction();
	}

	handleDecrementSpecialInCart(special: Special[], specialInCart: SpecialInCart, quantity: number) {
		if (!specialInCart || !specialInCart.quantity) return;

		const { SpecialID: specialID } = special[0];

		const order = this.AllOrder.find(ord => ord.SpecialID === specialID);

		if (specialInCart.quantity < quantity) {
			console.log('illegal quantity for special');
			return;
		}

		order.quantity = specialInCart.quantity -= quantity;

		if (!order.quantity) {
			delete this.specialsInCart[specialID];
			this.AllOrder = this.AllOrder.filter(ord => ord.SpecialID !== specialID);
		}

		this.GeneralFunction();
	}

	handleOpenSpecialDialog(specialID: number) {
		this.handlePopulateProductHash();

		const special = this.allSpecials.filter(spc => spc.SpecialID === specialID).map(spc => ({ ...this.productsHash[spc.ProductID], ...spc }));

		this.dialog.open(SpecialInfoDialog, {
			data: { special },
			maxHeight: '80vh',
		});
	}

	handleSortProducts() {
		const { SortProductsBy } = this._ss.CustomerInformation,
			opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		if (SortProductsBy && SortProductsBy !== '0') {
			let sortValue: string | string[] = '';

			switch (SortProductsBy) {
				case '1':
					sortValue = 'ProductId';
					break;
				case '2':
					sortValue = 'Product_Name';
					break;
				case '3':
					sortValue = ['IGC', 'Product_Name'];
					break;
				case '4':
					sortValue = ['IGC', 'ProductId'];

					break;
				case '5':
					sortValue = 'DefaultOrderBY';
					break;
				case '6':
					sortValue = 'ItemExtra5';
					break;

				default:
					break;
			}

			const isArray = Array.isArray(sortValue);

			if (this.AllProducts)
				this.AllProducts.sort((a, b) => {
					if (isArray) {
						const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
						// if not 0 - same sort, try to be more specific
						return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
					}

					// typescript doesn't understand the logic here for some reason (4.9.4)
					//@ts-ignore
					return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
				});

			console.log('AllProducts', this.AllProducts);

			if (this.AllProductsSearch)
				this.AllProductsSearch.sort((a, b) => {
					if (isArray) {
						const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
						return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
					}

					// typescript doesn't understand the logic here for some reason (4.9.4)
					//@ts-ignore
					return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
				});

			if (this._ss.SpecPriceSs) {
				this._ss.SpecPriceSs.sort((a, b) => {
					if (isArray) {
						const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
						return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
					}

					// typescript doesn't understand the logic here for some reason (4.9.4)
					//@ts-ignore
					return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
				});
			}

			if (this.SaveSectionSearch) {
				this.SaveSectionSearch.sort((a, b) => {
					if (isArray) {
						const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
						return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
					}

					// typescript doesn't understand the logic here for some reason (4.9.4)
					//@ts-ignore
					return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
				});
			}

			if (this.SaveSectionSearchOnlySpecPricessOrderByDate) {
				this.SaveSectionSearchOnlySpecPricessOrderByDate.sort((a, b) => {
					if (isArray) {
						const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
						return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
					}

					// typescript doesn't understand the logic here for some reason (4.9.4)
					//@ts-ignore
					return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
				});
			}
		}
	}

	returnSpecialObject(special: Special, quantity: number) {
		return {
			IDs: [],
			SpecialID: special.SpecialID,
			TeudaItemNetPrice: 0,
			Color: special.Color,
			StatusInsertItem: this.Mode ? 'ONLINE' : 'OFFLINE',
			Ptve: this._ss.VersionNumber,
			DuplicateOrder: this.isDuplicateOrder ? 'true' : 'false',
			TeudaRemark: this.duplicateOrderTeudaRemark || '',
			TeudaItemRemark: special.Name,
			quantity: quantity ? quantity : special.MaxInCart || 1,
		};
	}
}

@Component({
	selector: 'app-product-info-dialog',
	templateUrl: 'product-info-dialog.component.html',
	styleUrls: ['./products.component.scss'],
})
export class ProductInfoDialogComponent {
	constructor(public dialogRef: MatDialogRef<ProductInfoDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any, public _ss: StoreService) {
		setTimeout(() => {
			this.data.loadingComments = false;
		}, 2000);
	}

	onNoClick(): void {
		this.dialogRef.close();
	}
}
