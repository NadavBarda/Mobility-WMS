import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators, FormControl } from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatRadioButton } from '@angular/material/radio';
import { Router } from '@angular/router';
import { decompress, compress } from 'lz-string';
import { Observable, Subscription, Subject, BehaviorSubject, fromEvent, takeUntil, catchError, throwError } from 'rxjs';
import ChangedDate from 'src/app/Helpers/changedDate';
import { MsgType } from 'src/app/Interfaces/alerts';
import { OrderState, Product2, AllOrderOverwrites, Product, AllOrder } from 'src/app/Interfaces/all-products';
import { AllGroupDiscounts } from 'src/app/Interfaces/allgroupdiscounts';
import { LikutFromSql } from 'src/app/Interfaces/likut';
import { Special, SpecialInCartObj, SpecialObjectHash, SpecialInCart } from 'src/app/Interfaces/special';
import { AllProducts } from 'src/app/Interfaces/SQL-morning-responses';
import { AdminTypes } from 'src/app/Interfaces/users';
import { ToNormalNumberPipe } from 'src/app/Pipes/to-normal-number.pipe';
import { AlertService } from 'src/app/services/alert.service';
import { LikutService } from 'src/app/services/likut.service';
import { StoreService } from 'src/app/services/store.service';
import { UtilService, Password } from 'src/app/services/util.service';
import { ProductInfoDialogComponent } from '../products/products.component';

type ProductDisplay = { product: AllProducts; likut: LikutFromSql };

@Component({
	selector: 'app-likut-task',
	templateUrl: './likut-task.component.html',
	styleUrls: ['./likut-task.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikutTaskComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		private _router: Router,
		private _fb: FormBuilder,
		private dialog: MatDialog,
		private _util: UtilService,
		private _alert: AlertService,
		public _likut: LikutService,
	) {}

	form = this._fb.nonNullable.group({
		ProductSearch: [''],
		ordered: [<number>0],
		collected: [<number>0],
	});
	allProducts: Record<string, AllProducts> = {};
	AllOrder = [];
	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	checkboxState: { [product: string]: boolean } = {};

	clientName: string;

	productDisplay$ = new BehaviorSubject<ProductDisplay[]>([]);

	windowVisibilityObservable$: Observable<Event>;
	windowVisibilitySubscription$: Subscription;

	destory$ = new Subject<void>();

	testpop: any[] = [];
	isB2BAgent: any = false;
	isCatalogAgent: any = false;

	timeoutID: number;
	prices$: Subscription;

	productsHash: { [key: string]: any } = {};

	toNormalNumber = new ToNormalNumberPipe();

	windowWidth = innerWidth;

	isBarcodePopupOpen = false;
	supportsVideo = true;
	@ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;
	video: HTMLVideoElement;
	mediaStream: MediaStream;
	detectedCode = '';
	intervalID;

	isEditQuantityPopupShown$ = new BehaviorSubject(false);
	currentlyEdittedTask: ProductDisplay;

	// Template Variables
	inlineItemSize = this.windowWidth > 767 && this.windowWidth < 1099 ? 134 * 1.2 : 134; // is tablet zoom css on, or pc putting 2 inline in 1 row.
	isMobile = this.windowWidth < 768;
	hideSingles = this._ss.CustomerInformation.CustSeeArizot === '2' || (this._ss.CustomerInformation.CustSeeArizot === '3' && this._ss.DocType !== 74 && this._ss.DocType !== 174);
	hidePacks = this._ss.CustomerInformation.CustSeeArizot === '1';
	showItemPack = this._ss.CustomerInformation.LikutType === '0';

	// StoreService Locals
	CustImageDomain: string = this._ss.CustomerInformation?.CustImageDomain;

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;
	async ngOnInit() {
		const products = localStorage.getItem('AllProducts');

		if (!products) {
			localStorage.setItem('Updating', 'true');

			localStorage.removeItem('refresh');
			alert('לא נמצאו פריטים, יש צורך בעדכון נתונים');
			this._router.navigate(['home'], { replaceUrl: true });
		}

		this.windowVisibilityObservable$ = fromEvent(window, 'visibilitychange');
		this.windowVisibilitySubscription$ = this.windowVisibilityObservable$.pipe(takeUntil(this.destory$)).subscribe(() => {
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

		if (this.windowWidth > 768) {
		}

		window.scrollTo(0, 0);

		if (!this._likut.likutOpened?.length) {
			return history.back();
		}

		console.log(this._likut.likutOpened);

		this.checkboxState = this._likut.likutOpened.reduce((p, c) => {
			p[c.ProductId] = c.LikutQty === c.TeudaQuantity + c.TeudaPackQuantity * c.ItemPack;
			return p;
		}, {});

		this.clientName = this._likut.likutOpened[0].Client_Name;
		this.allProducts = (JSON.parse(decompress(products)) as AllProducts[]).reduce((p, c) => {
			p[c.ProductId] = c;
			return p;
		}, {});

		this.refreshSubjects('allProductsDisplay');

		this.form.controls.ProductSearch.valueChanges.pipe(takeUntil(this.destory$)).subscribe(() => {
			this.refreshSubjects('allProductsDisplay');
		});
	}

	ngOnDestroy() {
		this._ss.performance = [];

		this.destory$.next();
		this.destory$.complete();

		this.cleanupOrFilterOrder();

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
	}

	cleanupOrFilterOrder() {}

	refreshSubjects(type: 'allProductsDisplay') {
		const productSearchValue: string = this.form.controls.ProductSearch.value.toLowerCase();
		const len = productSearchValue.length;
		let allLikut = this._likut.likutOpened.map(likut => ({ product: this.allProducts[likut.ProductId], likut }));

		if (len) {
			const splitValue = productSearchValue.split(' ');

			allLikut = allLikut.filter(likut => {
				let counter = 0;

				const {
					Product_Name,
					// Product_NameFilterd,
					ProductId,
					//   ProductIdFilterd,
					ItemBarcode,
					ItemExtra1,
				} = likut.product;

				const prodNameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
					// filteredProdNameWithoutSpaces = (Product_NameFilterd || '').replace(/\s/g, '').toLowerCase(),
					productIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
					// filteredProductIdWithoutSpaces = (ProductIdFilterd || '').replace(/\s/g, '').toLowerCase(),
					itemBarcodeWithoutSpaces = (ItemBarcode || '').replace(/\s/g, '').toLowerCase(),
					itemExtra1WithoutSpaces = (ItemExtra1 || '').replace(/\s/g, '').toLowerCase(),
					allStrings =
						typeof prodNameWithoutSpaces === 'string' &&
						// typeof filteredProdNameWithoutSpaces === 'string' &&
						// typeof filteredProductIdWithoutSpaces === 'string' &&
						typeof itemBarcodeWithoutSpaces === 'string' &&
						typeof itemExtra1WithoutSpaces === 'string' &&
						typeof productIdWithoutSpaces === 'string';

				// V8 optimizes this if statement, maybe
				if (allStrings) {
					for (let j = 0; j < splitValue.length; j++) {
						if (
							(prodNameWithoutSpaces && prodNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							// (filteredProdNameWithoutSpaces && filteredProdNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(productIdWithoutSpaces && productIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							// (filteredProductIdWithoutSpaces && filteredProductIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(itemBarcodeWithoutSpaces && itemBarcodeWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							(itemExtra1WithoutSpaces && itemExtra1WithoutSpaces.indexOf(splitValue[j]) > -1)
						) {
							counter++;
						}
					}

					if (counter >= splitValue.length) {
						return true;
					}
				}
				return false;
			});
		}

		if (type === 'allProductsDisplay') {
			this.productDisplay$.next(allLikut);
		}
	}

	FilterProductName() {
		// TODO Check if can be replaced
		// for (let i = 0; i < this.AllProductsSearch.length; i++) {
		//   product.Product_NameFilterd = product.Product_Name.replace(/[\/r]/gi,"")
		// }
		// if (this._ss.BackToProductsFromTeuda) return;
		// const shouldSkipCharacter = (str: string): boolean => ['/', 'r', 'x', '+', '-', '*', '.'].includes(str);
		// for (let x = 0; x < this.AllProducts.length; x++) {
		// 	const product = this.AllProducts[x];
		// 	if (product.Product_Name) {
		// 		product.Product_Name = String(product.Product_Name).normalize('NFKD');
		// 		product.Product_NameFilterd = (product.Product_Name as string).toLowerCase();
		// 	} else {
		// 		console.log({ productWithoutName: product });
		// 		product.Product_Name = product.ProductId || '';
		// 	}
		// 	if (product.ProductId) {
		// 		product.ProductId = String(product.ProductId).normalize('NFKD');
		// 		product.ProductIdFilterd = product.ProductId.toLowerCase();
		// 	} else {
		// 		console.log({ productWithoutID: product });
		// 		product.ProductId = product.Product_Name || '';
		// 	}
		// 	for (let y = 0; y < product.Product_NameFilterd?.length; y++) {
		// 		if (shouldSkipCharacter(product.Product_NameFilterd.slice(y, y + 1))) {
		// 			product.Product_NameFilterd = product.Product_NameFilterd.slice(0, y) + product.Product_NameFilterd.slice(y + 1);
		// 		}
		// 	}
		// 	for (let y = 0; y < product.ProductIdFilterd?.length; y++) {
		// 		if (shouldSkipCharacter(product.ProductIdFilterd.slice(y, y + 1))) {
		// 			product.ProductIdFilterd = product.ProductIdFilterd.slice(0, y) + product.ProductIdFilterd.slice(y + 1);
		// 		}
		// 	}
		// }
		// this._ss.performance.push({ name: 'filter finish', time: performance.now() });
	}

	handlePopupOpen(likut: ProductDisplay) {
		this.currentlyEdittedTask = likut;

		this.showHideProductDetailPopup(true);
	}

	handlePopupClose() {
		this.currentlyEdittedTask = null;

		this.showHideProductDetailPopup(false);
	}

	CloseKeybord(i) {
		this.showPresentContent(i);
	}

	handleCheckboxPress(change: MouseEvent, line: ProductDisplay) {
		const state = this.checkboxState[line.likut.ProductId];
		const likutProduct = this._likut.likutOpened.find(likut => likut.ProductId === line.product.ProductId && likut.TeudaNum === line.likut.TeudaNum);

		if (likutProduct) {
			likutProduct.LikutQty = state ? 0 : line.likut.TeudaQuantity + line.likut.TeudaPackQuantity * line.likut.ItemPack;
		} else {
			console.log('i should never show');
		}

		// this.refreshSubjects('allProductsDisplay');
	}

	// TODO refactor all search functions into one modular function. No need for 300 lines of the same thing

	MoveToDohot() {}

	MoveToDailyReport() {
		this._router.navigate(['daily-report']);
	}

	BackToHome() {
		this._router.navigate(['home'], { replaceUrl: true });
	}

	NoAmount = [];

	MoveToTeuda() {
		console.log(this.AllOrder);

		this.NoAmount = this.AllOrder.filter(order => order.TeudaPackQuantity > 0 || order.TeudaQuantity > 0 || order.TeudaBonusQuantity > 0 || order.SpecialID);

		if (!this.NoAmount.length) {
			// this.ShowMainTeudaIcon = true;
			alert('חייב להזין כמות או בונוס');
			return;
		}

		this.AllOrder = this.NoAmount;

		localStorage.setItem('AllOrder' + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder));

		this._alert.handleAlertLogic(MsgType.moveToTeudaScreen.msgType);
		this._alert.handleAlertLogic(MsgType.moveToTeudaScreenFromHour.msgType);

		this._router.navigate(['teuda']);
	}

	BackToClients() {
		this._router.navigate(['clients']);
	}

	SearchClear() {
		this.form.controls.ProductSearch.reset();
	}

	ScrollUp() {
		window.scrollTo(0, 0);
	}

	prevent(e) {
		e.preventDefault();
	}

	FormReset() {}

	ExtraMlayClient = false;
	RefreshMlay() {}

	MlayMinusPlus() {}

	InOrderProducts() {}

	preventPropagation(e: Event) {
		e.stopPropagation();
	}

	InMivzaProducts() {}

	ItemExtraClicked(ItemExtra1) {}

	selectedGroup = { GroupId: '', GroupName: '' };

	show: { [key: number]: boolean } = {};

	indexClose = null;

	CloseopenSelect(index: number) {
		this.form.controls['ChangeDiscount'].reset();
		this.form.controls['ChangePrice'].reset();
		this.form.controls['Bonus'].reset();
		this.form.controls['HearaForProduct'].reset();

		this.show[index] = false;
	}

	stopKeyupEventIfKey(e: Event) {
		if (e instanceof InputEvent && e.data === '.') {
			// prevent YehidotInput/ArizotInput from going off, to allow decimal quantities
			this.preventPropagation(e);
		}
	}

	logThisEvent(e: Event) {
		console.log(e);
	}

	AreYouSureDeletePop = false;

	OpenAreYouSureDeletePop() {
		this.AreYouSureDeletePop = true;
	}

	CloseAreYouSureDeletePop() {
		this.AreYouSureDeletePop = false;
	}

	//Search start of word if <= 2 chars, otherwise search anywhere in the word
	SearchProducts() {}

	handleSearchFunctionality() {}

	SectionSearchClear() {}

	//TODO refactor this mess of a function

	SearchSection() {}

	handleGroupDiscountsClientAndCompanyFilter() {}

	filterSortActive = false;
	filterSortBlock = false;
	showDepartmentsPopup = false;
	showDepartmentsList = false;
	showProductDetailPopup = false;
	showSortPopup = false;
	addComment = false;
	productsPerRowMedium = 2;

	showAddPopup = false;

	offsetTop = null;

	showHideSortAndDepartments(bool: boolean) {
		this.showHideSortBlock(bool);
		this.showHideDepartmentsPopup(bool);
	}

	showHideSortBlock(value: boolean): void {}

	showHideDepartmentsPopup(value: boolean): void {}

	changeDepartmentSort(ev: { source: MatRadioButton; value: string }) {}

	ResetGroups() {}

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

	addRemoveBodyClass(value: boolean): void {
		if (value) {
			document.body.classList.add('no-scroll');
		} else {
			document.body.classList.remove('no-scroll');
		}
	}

	showPresentContent(index): void {}
	picname = '';

	showHideProductDetailPopup(value: boolean): void {
		this.isEditQuantityPopupShown$.next(value);
	}

	checkFaultyProduct() {}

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

	showHideAddPopup(value: boolean): void {}

	DohotParitPop = false;
	HistoryaParitPop = false;

	DohotParit(ProductId) {}

	@ViewChild('historyaTableStart') rightSideOfTableHistoriyaOrDohot: ElementRef<HTMLTableCellElement>;
	@ViewChild('historyaTableStart1') rightSideOfTableHistoriyaOrDohotPopupTable: ElementRef<HTMLTableCellElement>;
	loadingHistoryaParit = false;
	teudaLength;
	HistoryaParitVar = null;
	HistoryaParit(ProductId) {}

	handleTeudaNum() {}

	handleTeudaCreateDate() {}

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
		// 	if (this.isCatalogAgent) return;
		// 	this.MinAlertChangePrice = false;
		// 	this.MinAlertChangeDiscount = false;
		// 	this.showMoreDetails = false;
		// 	this.FormReset();
		// 	this.CommentsProduct = [];
		// 	this.testpop = [product];
		// 	console.log(this.testpop);
		// 	this.GeneralFunction();
		// 	//PRODUCT IS IN LOWER CASE !!!!!!!!!
		// 	setTimeout(() => {
		// 		this._ss.GetHearotPerProduct(product.ProductId).subscribe({
		// 			next: res => {
		// 				this.CommentsProduct = res;
		// 				this.CommentsProduct = this.CommentsProduct.recordset;
		// 				for (let x = 0; x < this.CommentsProduct.length; x++) {
		// 					let str = this.CommentsProduct[x].HeadLineStr;
		// 					this.CommentsProduct[x].HeadLineStr = str.toString().toLowerCase();
		// 				}
		// 				this.dialog.openDialogs[0].componentInstance.data.CommentsProduct = this.CommentsProduct;
		// 				if (this._ss.CustomerInformation.CustChangeCss2 === '1') {
		// 					this._ss.GetHearotPerProductClick(product.ProductId).subscribe(res => {
		// 						this.CommentsProductChoose = res;
		// 						this.CommentsProductChoose = this.CommentsProductChoose.recordset;
		// 					});
		// 				}
		// 			},
		// 			complete: () => {
		// 				this.dialog.openDialogs[0].componentInstance.data.loadingComments = false;
		// 			},
		// 		});
		// 	}, 100);
		// 	this.dialog.open(ProductInfoDialogComponent, {
		// 		data: { ap: this.testpop[0], CommentsProduct: this.CommentsProduct, ShowProfit: this.ShowProfit, loadingComments: true },
		// 		maxHeight: '80vh',
		// 	});
		// 	if (!this.showProductDetailPopup) {
		// 		const sub = this.dialog.afterAllClosed.subscribe(() => {
		// 			this.testpop = null;
		// 			sub.unsubscribe();
		// 		});
		// 	}
	}

	doesImageExist = '';

	doesImageExistInFolder(picname) {}

	handleUnBlockQty() {}

	handleBlockInputs() {}

	async postOnInitFunctions() {
		this.handleAdjustVirtualViewportHeight();

		this.FilterProductName();
		this.handleSortProducts();
		this.handleSpecialDoctype();
		// this.handleOnlyInPriceListParameter();
		this.handleSortWhenEnter();

		if (this._ss.CustomerInformation.HasSpecials === '1') {
			// await this.handleGetSpecials();
			// this.markProductsAsPartOfSpecial();
		}

		// this.GeneralFunction();
	}

	markProductsWithClearerProperties() {}

	handleAdjustVirtualViewportHeight() {
		if (this.virtualScroll) {
			const element = this.virtualScroll.elementRef.nativeElement;
			const { y } = element.getBoundingClientRect();
			element.style.height = `calc( 100vh - ${y}px)`;
		}
	}
	handleSortWhenEnter() {}

	handleSpecialDoctype() {}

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

			// if (this.AllProducts)
			// 	this.AllProducts.sort((a, b) => {
			// 		if (isArray) {
			// 			const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
			// 			// if not 0 - same sort, try to be more specific
			// 			return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
			// 		}

			// 		// typescript doesn't understand the logic here for some reason (4.9.4)
			// 		//@ts-ignore
			// 		return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
			// 	});

			// console.log('AllProducts', this.AllProducts);

			// if (this._ss.SpecPriceSs) {
			// 	this._ss.SpecPriceSs.sort((a, b) => {
			// 		if (isArray) {
			// 			const result = Intl.Collator('he-il', opt).compare(a[sortValue[0]], b[sortValue[0]]);
			// 			return result ? result : Intl.Collator('he-il', opt).compare(a[sortValue[0]] + a[sortValue[1]], b[sortValue[0]] + b[sortValue[1]]);
			// 		}

			// 		// typescript doesn't understand the logic here for some reason (4.9.4)
			// 		//@ts-ignore
			// 		return Intl.Collator('he-il', opt).compare(a[sortValue], b[sortValue]);
			// 	});
			// }
		}
	}

	returnSpecialObject(special: Special, quantity: number) {}

	handleBarcodePopupOpen() {
		this.isBarcodePopupOpen = true;

		setTimeout(() => {
			try {
				if (this.videoElement && this.videoElement.nativeElement) {
					this.video = this.videoElement.nativeElement;
				} else {
					alert('no video element');
					throw new Error();
				}

				if (!('BarcodeDetector' in window)) {
					alert('קורא ברקוד אינו נתמך במכשיר זה');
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
				.then(async stream => {
					this.video.srcObject = stream;
					this.video.play();

					this.mediaStream = stream;

					//@ts-ignore
					const barcodeFormatsDetect = new window.BarcodeDetector({ formats: ['code_39', 'codabar', 'ean_13'] });

					if (!barcodeFormatsDetect) {
						alert('קורא ברקוד אינו נתמך במכשיר זה');
						return;
					}
					// Save all formats to formats var
					let formats = ['code_39', 'codabar', 'ean_13'];

					// Create new barcode detector with all supported formats
					//@ts-ignore
					const barcodeDetector = new window.BarcodeDetector({ formats });

					// Detect code function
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
								this.form.controls['ProductSearch'].setValue(barcode.rawValue);
								this.detectedCode = barcode.rawValue;
							}
							this.SearchProducts();
						} catch (error) {
							console.error(error);
						}

						this.handleBarcodePopupClose();
					};

					this.intervalID = setInterval(detectCode, 200);
					console.log('interval set');
				})
				.catch(err => {
					this.supportsVideo = false;
					alert('יש לאפשר גישה למצלמה כדי להפעיל סורק ברקוד');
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

		this.isBarcodePopupOpen = false;
	}

	handleFilterButton(str = '') {}
	handleLastBoughtOnFilter(num = 0) {}
	Shchichim(stuff: any = '') {}
	KolHamozarim() {}
	ShowChosenMahlaka(str?: any, str2?: any) {}
	clearSanen() {}
	CloseSanen() {}
	SearchItemExtra() {}
}
