import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, ViewChild, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { FormBuilder, FormControl, NonNullableFormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Observable, Subscription, Subject, BehaviorSubject, fromEvent, takeUntil, mergeMap } from 'rxjs';
import { LikutMainSQL, LikutStatus, LikutSubSQL } from 'src/app/Interfaces/likut';
import { AllProducts } from 'src/app/Interfaces/SQL-morning-responses';
import { TruckDistributionSubOpened } from 'src/app/Interfaces/truck-distribution';
import { TruckLoadingSubOpened, TruckLoadingSubSQL } from 'src/app/Interfaces/truck-loading';
import { AdminTypes } from 'src/app/Interfaces/users';
import { ToNormalNumberPipe } from 'src/app/Pipes/to-normal-number.pipe';
import { AlertService } from 'src/app/services/alert.service';
import { LikutService } from 'src/app/services/likut.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { UtilService } from 'src/app/services/util.service';
import { environment } from 'src/environments/environment';

type Opened = { opened?: boolean };

type ProductDisplayBase = { product?: AllProducts; matchesSearch?: boolean };
type ProductDisplayMode = { truckTask: (TruckLoadingSubOpened | TruckDistributionSubOpened) & Opened };

type ProductDisplay = ProductDisplayBase & ProductDisplayMode;

type LikutProductDisplayNewRoute = ProductDisplayBase & { likut: LikutSubSQL; opened?: boolean; mismatchedQuantitiesToShowChecker?: boolean };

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
		public _likut: LikutService,
		private _alert: AlertService,
		private _snackbar: MatSnackBar,
		private _change: ChangeDetectorRef,
		public _text: TextService,
		public _truckLoading: TruckLoadingService,
		public _truckDistribution: TruckDistributionService,
		private _util: UtilService,
	) {}

	productSearch = new FormControl('', { nonNullable: true });

	form = this._fb.group({
		collected: [<number>null],
		collectedPacks: [<number>null],
	});
	allProducts: Record<string, AllProducts> = {};
	AllOrder = [];
	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	checkboxState: { [productAndTeudaNum: string]: boolean } = {};
	validQuantitiesState: { [productAndTeudaNum: string]: boolean } = {};

	clientName: string;

	productDisplay$ = new BehaviorSubject<ProductDisplay[]>([]);
	isCheckerReturnPopupOpen$ = new BehaviorSubject(false);
	isMelaketReleasePopupOpen$ = new BehaviorSubject(false);

	likutProductDisplayNewRoutes$ = new BehaviorSubject<LikutProductDisplayNewRoute[]>([]);

	totalShown$ = new BehaviorSubject(0);

	windowVisibilityObservable$: Observable<Event>;
	windowVisibilitySubscription$: Subscription;

	destroy$ = new Subject<void>();

	windowWidth = innerWidth;

	isBarcodePopupOpen$ = new BehaviorSubject(false);
	supportsVideo = true;
	@ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;
	video: HTMLVideoElement;
	mediaStream: MediaStream;
	detectedCode = '';
	intervalID;

	isEditQuantityPopupShown$ = new BehaviorSubject(false);
	currentlyEdittedTask: LikutProductDisplayNewRoute;

	isLocal = !environment.production;

	isLikut = this._likut.isLikutAppActive$.value;
	isTruckLoading = this._truckLoading.isTruckLoadingAppActive$.value;

	// Template Variables
	inlineItemSize = this.windowWidth > 767 && this.windowWidth < 1099 ? 134 * 1.2 : 134; // is tablet zoom css on, or pc putting 2 inline in 1 row.
	isMobile = this.windowWidth < 768;
	worksInBothSinglesAndPackQuantity = this._ss.CustomerInformation.LikutType === '0';
	worksInSinglesQuantity = this._ss.CustomerInformation.LikutType === '1';
	worksInPackQuantity = this._ss.CustomerInformation.LikutType === '2';
	showLikutExtra1InParenthesis = this._ss.CustomerInformation.LikutRemarkExtra1 === '1';

	// StoreService Locals
	CustImageDomain: string = this._ss.CustomerInformation?.CustImageDomain;
	LikutType: string = this._ss.CustomerInformation?.LikutType;

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;
	@ViewChild('collected') collectedInput: ElementRef<HTMLInputElement>;
	@ViewChild('collectedPacks') collectedPacksInput: ElementRef<HTMLInputElement>;
	async ngOnInit() {
		const products = localStorage.getItem('AllProducts');

		if (!products || !this.Admin) {
			localStorage.setItem('Updating', 'true');

			localStorage.removeItem('refresh');
			alert(this._text.store.missingStoredData);
			this._router.navigate(['home'], { replaceUrl: true });
		}

		this.windowVisibilityObservable$ = fromEvent(window, 'visibilitychange');
		this.windowVisibilitySubscription$ = this.windowVisibilityObservable$.pipe(takeUntil(this.destroy$)).subscribe(() => {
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

		window.scrollTo(0, 0);

		// if ((this.isLikut && !this._likut.likutOpened?.length) || ()) {
		// 	return history.back();
		// }

		if (this.isLikut) {
			this._likut.refreshAllAdminTypes();
		}

		if (this.isTruckLoading) {
			this._truckLoading.refreshAllAdminTypes();
		}

		this.populateCheckboxState('likutNewRoutes');
		this.populateValidQuantitiesState();

		this.handleSettingUpClientName();

		this.allProducts = (JSON.parse(decompress(products)) as AllProducts[]).reduce((p, c) => {
			p[c.ProductId] = c;
			return p;
		}, {});

		this.handleUsingRefresh();

		this.setupFormInteractivity();

		this.totalShown$.next(this.productDisplay$.value.length || this.likutProductDisplayNewRoutes$.value.length);
	}

	ngOnDestroy() {
		this._ss.performance = [];

		this.destroy$.next();
		this.destroy$.complete();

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

	handleSettingUpClientName() {
		if (this.isLikut) {
			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
				this.clientName = this._likut.likutOpenedNewRoutesState.task.clientName;
				console.log(this._likut.likutOpenedNewRoutesState);
				return;
			}
		}

		if (this.isTruckLoading) {
			console.log(this._truckLoading.truckLoadOpened);
			this.clientName = this._truckLoading.truckLoadOpened.task.clientName;
		}
	}

	handleUsingRefresh() {
		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.refreshLikutNewRouteSubjects('allProductsDisplay');

			return;
		}
		this.refreshSubjects('allProductsDisplay', 'truckLoading');
	}

	refreshLikutNewRouteSubjects(type: 'allProductsDisplay') {
		const productSearchValue: string = this.productSearch.value.toLowerCase();
		const len = productSearchValue.length;

		let allProducts: LikutProductDisplayNewRoute[] = this._likut.likutOpenedNewRoutesState.sub.map(likut => ({ product: this.allProducts[likut.ProductId], likut }));

		if (len) {
			const splitValue = productSearchValue.split(' ');

			allProducts = allProducts.map(display => {
				let counter = 0;

				if (!display.product) return display;

				const {
					Product_Name,
					// Product_NameFilterd,
					ProductId,
					//   ProductIdFilterd,
					ItemBarcode,
					ItemExtra1,
				} = display.product;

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
						return { ...display, matchesSearch: true };
					}
				}
				return display;
			});
		}

		if (type === 'allProductsDisplay') {
			// allLikut.sort((a,b)=> b.matchesSearch ? 1 : -1)

			if (this._likut.isCheckerAgent) {
				allProducts = allProducts.map(display => ({
					...display,
					mismatchedQuantitiesToShowChecker: display.likut.TeudaQuantity !== display.likut.LikutQty || display.likut.TeudaPackQuantity !== display.likut.LikutPackQty,
				}));
			}

			this.likutProductDisplayNewRoutes$.next(allProducts);
			const isAnyMatch = allProducts.filter(likut => likut.matchesSearch);
			if (isAnyMatch.length) {
				this.virtualScroll.scrollToIndex(allProducts.findIndex(display => display.product.ProductId === isAnyMatch[0].product.ProductId));
			}
		}
	}

	refreshSubjects(type: 'allProductsDisplay', mode: 'truckLoading') {
		const productSearchValue: string = this.productSearch.value.toLowerCase();
		const len = productSearchValue.length;

		let allProducts: ProductDisplay[] = this.productDisplay$.value;

		if (!allProducts.length) {
			if (mode === 'truckLoading') {
				allProducts = this._truckLoading.truckLoadOpened.sub.map(task => ({ product: this.allProducts[task.ProductID], truckTask: { ...task, collected: false } }));
			}
		}

		if (len) {
			const splitValue = productSearchValue.split(' ');

			allProducts = allProducts.map(display => {
				// if (!display.product) return display;

				let counter = 0;

				const {
					Product_Name,
					// Product_NameFilterd,
					ProductId,
					//   ProductIdFilterd,
					ItemBarcode,
					ItemExtra1,
				} = display.product || {};

				let prodNameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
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

				if (this.isTruckLoading && this.productWithTruckLoading(display)) {
					itemBarcodeWithoutSpaces = display.truckTask.Barcode.replace(/\s/g, '').toLowerCase();
					prodNameWithoutSpaces = '';
					productIdWithoutSpaces = '';
					itemExtra1WithoutSpaces = '';
				}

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
						console.log(display);
						return { ...display, matchesSearch: true };
					}
				}
				return { ...display, matchesSearch: false };
			});
		} else {
			allProducts = allProducts.map(display => ({ ...display, matchesSearch: false }));
		}

		if (type === 'allProductsDisplay') {
			// allLikut.sort((a,b)=> b.matchesSearch ? 1 : -1)

			if (this.isTruckLoading) {
				const notOpened = allProducts.filter((prod: ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened }) => !prod.truckTask.opened);
				const opened = allProducts.filter((prod: ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened }) => prod.truckTask.opened);
				this.productDisplay$.next([...notOpened, ...opened]);

				const isAnyMatch = allProducts.filter((likut: ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened }) => likut.matchesSearch);
				if (isAnyMatch.length) {
					this.virtualScroll.scrollToIndex(
						allProducts.findIndex(
							(display: ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened }) =>
								this.productWithTruckLoading(isAnyMatch[0]) && display.truckTask.Barcode === isAnyMatch[0].truckTask.Barcode,
						),
					);
				}

				return;
			}

			this.productDisplay$.next(allProducts);
			const isAnyMatch = allProducts.filter(likut => likut.matchesSearch);
			if (isAnyMatch.length) {
				this.virtualScroll.scrollToIndex(allProducts.findIndex(display => display.product.ProductId === isAnyMatch[0].product.ProductId));
			}
		}
	}

	handlePopupOpen(likut: LikutProductDisplayNewRoute) {
		if ((!this._likut.isMelaketAgent && !this._likut.isCheckerAgentAndCanEdit) || !likut.product) {
			return;
		}
		this.currentlyEdittedTask = likut;

		likut.opened = true;
		this.form.controls.collected.reset();
		this.form.controls.collectedPacks.reset();

		this.showHideProductDetailPopup(true);

		setTimeout(() => {
			this.collectedInput.nativeElement.focus();
		}, 0);
	}

	handlePopupClose() {
		this.currentlyEdittedTask = null;

		this.showHideProductDetailPopup(false);
	}

	showHideProductDetailPopup(value: boolean): void {
		this.isEditQuantityPopupShown$.next(value);
	}

	handleQuantityButtonPress(action: 'increment' | 'decrement', quantity: 'single' | 'pack' = 'single') {
		if (!('likut' in this.currentlyEdittedTask)) return;
		this.handleQuantityIncrementOrDecrement(action, quantity);

		const { TeudaQuantity, TeudaPackQuantity, LikutQty, LikutPackQty, ProductId, TeudaNum } = this.currentlyEdittedTask.likut;

		const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

		if (!this.handleChangeValidityColor({ TeudaQuantity, TeudaPackQuantity, LikutQty, LikutPackQty, totalQuantity, ProductId, TeudaNum })) {
			return;
		}

		this.checkboxState[ProductId + ' - ' + TeudaNum] = this.form.controls.collected.value === totalQuantity;
		return;
	}

	getTotalQuantityOfCurrentlyEdittedTask(): number {
		const { TeudaPackQuantity, TeudaQuantity } = this.currentlyEdittedTask.likut;
		let totalQuantity = 0;

		if (this.worksInPackQuantity || this.worksInBothSinglesAndPackQuantity) {
			totalQuantity += +TeudaPackQuantity;
		}

		if (this.worksInSinglesQuantity || this.worksInBothSinglesAndPackQuantity) {
			totalQuantity += +TeudaQuantity;
		}

		return totalQuantity;
	}

	handleChangeValidityColor(quantities: {
		TeudaQuantity: number;
		TeudaPackQuantity: number;
		LikutQty: number;
		LikutPackQty: number;
		totalQuantity: number;
		ProductId: string;
		TeudaNum: string;
	}): boolean {
		const { TeudaQuantity, TeudaPackQuantity, LikutQty, LikutPackQty, totalQuantity, ProductId, TeudaNum } = quantities;

		if (this.worksInBothSinglesAndPackQuantity) {
			this.validQuantitiesState[ProductId + ' - ' + TeudaNum] =
				(+this.form.controls.collected.value || LikutQty) === +TeudaQuantity && (+this.form.controls.collectedPacks.value || LikutPackQty) === +TeudaPackQuantity;
			if (this._likut.isCheckerAgent) {
				if ('mismatchedQuantitiesToShowChecker' in this.currentlyEdittedTask) {
					this.currentlyEdittedTask.mismatchedQuantitiesToShowChecker = !this.validQuantitiesState[ProductId + ' - ' + TeudaNum];
				}
				return false;
			}
			this.checkboxState[ProductId + ' - ' + TeudaNum] =
				(+this.form.controls.collected.value || LikutQty) === +TeudaQuantity && (+this.form.controls.collectedPacks.value || LikutPackQty) === +TeudaPackQuantity;
			return false;
		}

		this.validQuantitiesState[ProductId + ' - ' + TeudaNum] = this.form.controls.collected.value === totalQuantity;
		if (this._likut.isCheckerAgent) {
			if ('mismatchedQuantitiesToShowChecker' in this.currentlyEdittedTask) {
				this.currentlyEdittedTask.mismatchedQuantitiesToShowChecker = !this.validQuantitiesState[ProductId + ' - ' + TeudaNum];
			}
			return false;
		}

		return true;
	}

	handleQuantityIncrementOrDecrement(action: 'increment' | 'decrement', quantity: 'single' | 'pack') {
		if (!('likut' in this.currentlyEdittedTask)) return;

		const totalQuantity = quantity === 'single' ? +this.currentlyEdittedTask.likut.TeudaQuantity : +this.currentlyEdittedTask.likut.TeudaPackQuantity;

		if (quantity === 'pack') {
			if (action === 'increment') {
				if (this.currentlyEdittedTask.likut.LikutPackQty < totalQuantity || this._likut.isMelaketAgentAndCanGoOverQuantities || this._likut.isCheckerAgentAndCanEdit) {
					this.currentlyEdittedTask.likut.LikutPackQty++;
				}
				this.form.controls.collectedPacks.setValue(this.currentlyEdittedTask.likut.LikutPackQty);
			}

			if (action === 'decrement') {
				this.currentlyEdittedTask.likut.LikutPackQty = Math.max(this.currentlyEdittedTask.likut.LikutPackQty - 1, 0);
				this.form.controls.collectedPacks.setValue(this.currentlyEdittedTask.likut.LikutPackQty);
			}

			return;
		}

		if (action === 'increment') {
			if (this.currentlyEdittedTask.likut.LikutQty < totalQuantity || this._likut.isMelaketAgentAndCanGoOverQuantities || this._likut.isCheckerAgentAndCanEdit) {
				this.currentlyEdittedTask.likut.LikutQty++;
			}

			this.form.controls.collected.setValue(this.currentlyEdittedTask.likut.LikutQty);
		}

		if (action === 'decrement') {
			this.currentlyEdittedTask.likut.LikutQty = Math.max(this.currentlyEdittedTask.likut.LikutQty - 1, 0);
			this.form.controls.collected.setValue(this.currentlyEdittedTask.likut.LikutQty);
		}
	}

	handleIfBackspaceOnEmptyInput(e: Event) {
		if (e instanceof KeyboardEvent) {
			if (e.key === '.') {
				return;
			}

			if (e.target instanceof HTMLInputElement && e.key === 'Backspace') {
				if (e.target === this.collectedInput.nativeElement && this.form.controls.collected.value === null) {
					this.form.controls.collected.setValue(0);
				}
				if (e.target === this.collectedPacksInput.nativeElement && this.form.controls.collectedPacks.value === null) {
					this.form.controls.collectedPacks.setValue(0);
				}
			}
		}
	}

	handleCheckboxPress(line: ProductDisplay | LikutProductDisplayNewRoute) {
		if (this.isTruckLoading && 'truckTask' in line) {
			if (this._truckLoading.cantCheckLoadingTask) return;
			line.truckTask.opened = true;
			this.checkboxState[line.truckTask.Barcode] = !this.checkboxState[line.truckTask.Barcode];
			const notOpened = this.productDisplay$.value.filter((prod: ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened }) => !prod.truckTask.opened);
			const opened = this.productDisplay$.value.filter((prod: ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened }) => prod.truckTask.opened);
			this.productDisplay$.next([...notOpened, ...opened]);
			setTimeout(() => {
				this.virtualScroll.scrollToIndex(0, 'smooth');
				window.scrollTo({ top: 0 });
			}, 0);
			return;
		}

		if (this.isLikut && 'likut' in line) {
			line.opened = true;
			if (!('likut' in line) || !line.product) return;

			const { TeudaNum, ProductId } = line.likut;

			const state = this.checkboxState[ProductId + ' - ' + TeudaNum];
			if (this._likut.isCheckerAgent) {
				return;
			}
			const likutProduct = this._likut.likutOpenedNewRoutesState.sub.find(likut => likut.ProductId === line.product.ProductId && likut.TeudaNum === line.likut.TeudaNum);

			if (likutProduct) {
				if (this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity) {
					likutProduct.LikutQty = state ? 0 : line.likut.TeudaQuantity;
				}

				if (this.worksInBothSinglesAndPackQuantity || this.worksInPackQuantity) {
					likutProduct.LikutPackQty = state ? 0 : line.likut.TeudaPackQuantity;
				}

				this._change.detectChanges();
			} else {
				console.log('i should never show');
			}
		}
	}

	async moveToFinishTask() {
		const subPath = this.isTruckLoading ? 'truck-loading' : 'likut';

		if (!this._likut.isCheckerAgent && !this.isTruckLoading) {
			this._router.navigate([subPath, 'finish']);
			return;
		}

		const uncheckedItem = Object.entries(this.checkboxState).find(([productid, state]) => !state);

		let array: LikutSubSQL[] | TruckLoadingSubSQL[];

		if (this.isLikut) {
			array = this._likut.likutOpenedNewRoutesState.sub;
		}

		if (this.isTruckLoading) {
			array = this._truckLoading.truckLoadOpened.sub;
		}

		if (uncheckedItem || !Object.entries(this.checkboxState).length || Object.entries(this.checkboxState).length !== array.length) {
			if (this.isLikut) {
				alert(this._text.store.cantFinishAlert);
				if (uncheckedItem) {
					this.virtualScroll.scrollToIndex(this.productDisplay$.value.findIndex(prod => prod.product.ProductId === uncheckedItem[0].split(' - ')[0]));
				}
				return;
			}

			if (this.isTruckLoading) {
				const passwordInput = prompt(this._text.store.passwordPrompt);
				let neededPassword = '';

				try {
					const { Address, City, ClientID } = Object.values(this._truckLoading.truckLoadOpened.task.teudot)[0];
					neededPassword = await this._util.getPasswordPIN({ AgentID: Address + City, CompanyNumber: ClientID });
				} catch (error) {
					neededPassword = '';
				}

				if (passwordInput !== neededPassword) {
					alert(this._text.store.wrongPassword);
					return;
				}
			}
		}

		this._router.navigate([subPath, 'finish']);
	}

	checkAllProductsForTesting() {
		// if (this.isLikut && 'likut' in line) {
		// 	line.opened = true;
		// 	if (!('likut' in line) || !line.product) return;
		// 	const state = this.checkboxState[line.likut.ProductId];
		// 	if (this._likut.isCheckerAgent) {
		// 		return;
		// 	}
		// 	const likutProduct = this._likut.likutOpenedNewRoutesState.sub.find(likut => likut.ProductId === line.product.ProductId && likut.TeudaNum === line.likut.TeudaNum);
		// 	if (likutProduct) {
		// 		if (this.worksInBothSinglesAndPackQuantity || this.worksInSinglesQuantity) {
		// 			likutProduct.LikutQty = state ? 0 : line.likut.TeudaQuantity;
		// 		}
		// 		if (this.worksInBothSinglesAndPackQuantity || this.worksInPackQuantity) {
		// 			likutProduct.LikutPackQty = state ? 0 : line.likut.TeudaPackQuantity;
		// 		}
		// 		this._change.detectChanges();
		// 	} else {
		// 		console.log('i should never show');
		// 	}
		// }
	}

	backToTasks() {
		this._router.navigate(['likut', 'clients']);
	}

	SearchClear() {
		this.productSearch.reset();
	}

	handleBarcodePopupOpen() {
		this.isBarcodePopupOpen$.next(true);

		setTimeout(() => {
			try {
				if (this.videoElement && this.videoElement.nativeElement) {
					this.video = this.videoElement.nativeElement;
				} else {
					alert('no video element');
					throw new Error();
				}

				if (!('BarcodeDetector' in window)) {
					alert(this._text.store.barcodeError.unsupported);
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

					const formats = ['code_39', 'codabar', 'ean_13'];

					// needs index because window doesnt have barcodedetector
					const barcodeFormatsDetect = new window['BarcodeDetector']({ formats });

					if (!barcodeFormatsDetect) {
						alert(this._text.store.barcodeError.unsupported);
						return;
					}

					const barcodeDetector = new window['BarcodeDetector']({ formats });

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
								this.productSearch.reset();
								if (!this.detectedCode?.length) {
									this.handleScrollToProductIfExist(barcode.rawValue);
								}
								this.detectedCode = barcode.rawValue;
							}
						} catch (error) {
							console.error(error);
						}

						this.handleBarcodePopupClose();
					};

					this.intervalID = setInterval(detectCode, 200);
				})
				.catch(() => {
					this.supportsVideo = false;
					alert(this._text.store.barcodeError.needsCameraAccess);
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

		this.isBarcodePopupOpen$.next(false);
	}

	async handleSendLikutBackToMelaket() {
		try {
			this._alert.customAlert([{ Active: '0', Company: 1, CreateDate: '', Extra1: '', Extra2: '', ID: 0, JSON: {}, Msg: `${this._text.store.processSuccessful[0]}`, MsgType: '1000', Name: '' }]);
			this.isCheckerReturnPopupOpen$.next(false);
			this.handleMelaketGoBack();
		} catch (error) {
			alert(this._text.store.couldntPatch);
		}
	}

	async handleMelaketGoBack(destination: 'back' | 'home' = 'back') {
		try {
			await this.handleChangeOpenedBy();
			if (this.isTruckLoading) {
				this._truckLoading.resetTruckLoadingState();
			}
			if (this.isLikut) {
				this._likut.resetLikutState();
			}
			if (destination === 'back') {
				history.back();
				return;
			}
			if (destination === 'home') {
				this._router.navigate(['home'], { replaceUrl: true });
				return;
			}
		} catch (error) {
			alert(this._text.store.taskConnectionError);
		}
	}

	async handleChangeOpenedBy(): Promise<void> {
		if (this.isLikut) {
			return await new Promise((resolve, reject) => {
				const teudaNums = [...new Set(this._likut.likutOpenedNewRoutesState.sub.map(likut => likut.TeudaNum))];
				this._ss
					.getLikutByTeudaNumMain(teudaNums, 'freeup')
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res === 'string') {
								return reject();
							}
							resolve();
						},
						error: () => {
							reject();
						},
					});
			});
		}
		return await new Promise((resolve, reject) => {
			const DocNum = [...new Set(this._truckLoading.truckLoadOpened.sub.map(sub => sub.DocNum))];
			this._truckLoading
				.markTaskAsOpenedByAgent({ DocNum, OpenedBy: null })
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') {
							return reject();
						}
						resolve();
					},
					error: () => {
						reject();
					},
				});
		});
	}

	setupFormInteractivity() {
		this.form.controls.collected.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
			next: value => {
				if (value === null) return;

				if (+value < 0 || isNaN(+value)) {
					this.form.controls.collected.reset();
				}

				if (+value > this.currentlyEdittedTask.likut.TeudaQuantity && !this._likut.isMelaketAgentAndCanGoOverQuantities && !this._likut.isCheckerAgentAndCanEdit) {
					this.form.controls.collected.reset(this.currentlyEdittedTask.likut.TeudaQuantity);
				}

				this.currentlyEdittedTask.likut.LikutQty = +this.form.controls.collected.value;

				const { TeudaQuantity, TeudaPackQuantity, LikutQty, LikutPackQty, ProductId, TeudaNum } = this.currentlyEdittedTask.likut;
				const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

				this.handleChangeValidityColor({ LikutPackQty, LikutQty, TeudaPackQuantity, TeudaQuantity, totalQuantity, ProductId, TeudaNum });
			},
		});
		this.form.controls.collectedPacks.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
			next: value => {
				if (value === null) return;

				if (+value < 0 || isNaN(+value)) {
					this.form.controls.collected.reset();
				}

				if (+value > this.currentlyEdittedTask.likut.TeudaPackQuantity && !this._likut.isMelaketAgentAndCanGoOverQuantities && !this._likut.isCheckerAgentAndCanEdit) {
					this.form.controls.collected.reset(this.currentlyEdittedTask.likut.TeudaQuantity);
				}

				this.currentlyEdittedTask.likut.LikutPackQty = +this.form.controls.collectedPacks.value;

				const { TeudaQuantity, TeudaPackQuantity, LikutQty, LikutPackQty, TeudaNum, ProductId } = this.currentlyEdittedTask.likut;
				const totalQuantity = this.getTotalQuantityOfCurrentlyEdittedTask();

				this.handleChangeValidityColor({ LikutPackQty, LikutQty, TeudaPackQuantity, TeudaQuantity, totalQuantity, ProductId, TeudaNum });
			},
		});

		this.productSearch.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
			this.handleUsingRefresh();
		});
	}

	handleScrollToProductIfExist(productBarcode: string) {
		let productIndex = this.productDisplay$.value.findIndex(task => task.truckTask.Barcode === productBarcode);

		if (this.isLikut) {
			productIndex = this.likutProductDisplayNewRoutes$.value.findIndex(product => product.product?.ItemBarcode === productBarcode);
		}

		if (productIndex > -1) {
			this.virtualScroll.scrollToIndex(productIndex, 'smooth');

			if (this.isTruckLoading && this._truckLoading.checkAfterScanner) {
				const line = this.productDisplay$.value[productIndex];
				if (this.productWithTruckLoading(line)) {
					this.checkboxState[line.truckTask.Barcode] = true;
				}
				return;
			}

			if (this.isLikut && this._ss.CustomerInformation.LikutSearch === '1') {
				const prod = this.likutProductDisplayNewRoutes$.value[productIndex];
				if (!prod) return;

				const likut = this._likut.likutOpenedNewRoutesState.sub.find(line => line.ProductId === prod.product.ProductId);

				if (likut) {
					likut.LikutQty = likut.TeudaQuantity;
					likut.LikutPackQty = likut.TeudaPackQuantity;
					this.checkboxState[likut.ProductId + ' - ' + likut.TeudaNum] = true;
				}
			}
			return;
		}

		this._snackbar.open(`${this._text.store.barcodeNotFound[0]} ${productBarcode} ${this._text.store.barcodeNotFound[1]}`, undefined, {
			duration: 3000,
			direction: 'rtl',
			panelClass: ['snack-bar'],
		});
	}

	populateCheckboxState(mode: 'truckLoading' | 'likutNewRoutes') {
		if (this._likut.isCheckerAgent) return;

		if (mode === 'likutNewRoutes') {
			this.checkboxState = this._likut.likutOpenedNewRoutesState.sub.reduce((p, c) => {
				let isQuantityCollected = false;
				if (this.worksInBothSinglesAndPackQuantity) {
					isQuantityCollected = c.LikutQty === c.TeudaQuantity && c.LikutPackQty === c.TeudaPackQuantity;
				}
				if (this.worksInPackQuantity) {
					isQuantityCollected = c.LikutPackQty === c.TeudaPackQuantity;
				}
				if (this.worksInSinglesQuantity) {
					isQuantityCollected = c.LikutQty === c.TeudaQuantity;
				}

				p[c.ProductId + ' - ' + c.TeudaNum] = isQuantityCollected;

				return p;
			}, {});
			return;
		}
	}

	populateValidQuantitiesState() {
		// let arr = this._likut.likutOpenedNewRoutesState.sub;

		this.validQuantitiesState = this._likut.likutOpenedNewRoutesState.sub.reduce((p, c) => {
			let isQuantityCollected = false;
			if (this.worksInBothSinglesAndPackQuantity) {
				isQuantityCollected = c.LikutQty === c.TeudaQuantity && c.LikutPackQty === c.TeudaPackQuantity;
			}
			if (this.worksInPackQuantity) {
				isQuantityCollected = c.LikutPackQty === c.TeudaPackQuantity;
			}
			if (this.worksInSinglesQuantity) {
				isQuantityCollected = c.LikutQty === c.TeudaQuantity;
			}

			p[c.ProductId + ' - ' + c.TeudaNum] = isQuantityCollected;

			return p;
		}, {});
	}

	handlePressEnterOnSearch(e?: KeyboardEvent) {
		if (e.key !== 'Enter') return;

		let relevantProducts: (ProductDisplay | LikutProductDisplayNewRoute)[] = this.productDisplay$.value.filter(f => f.matchesSearch);

		if (this.isLikut && !relevantProducts.length) {
			relevantProducts = this.likutProductDisplayNewRoutes$.value.filter(f => f.matchesSearch);
		}

		if (relevantProducts.length === 1) {
			const prod = relevantProducts[0];

			if (this.isLikut && 'likut' in prod) {
				const likut = this._likut.likutOpenedNewRoutesState.sub.find(opened => opened.ProductId === prod.product?.ProductId);
				if (likut && !this._likut.isCheckerAgent && this._ss.CustomerInformation.LikutSearch === '1') {
					this.checkboxState[likut.ProductId + ' - ' + likut.TeudaNum] = true;

					prod.opened = true;

					likut.LikutQty = likut.TeudaQuantity;
					likut.LikutPackQty = likut.TeudaPackQuantity;
				}
			}

			if (this.isTruckLoading && this.productWithTruckLoading(prod)) {
				const truck = this._truckLoading.truckLoadOpened.sub.find(opened => opened.Barcode === prod.truckTask.Barcode);
				if (truck && this._truckLoading.checkAfterScanner) {
					this.checkboxState[truck.Barcode] = true;
					prod.truckTask.opened = true;
					this.productSearch.reset();
				}
			}
		}
	}

	// type completion for template
	productWithLikut(product: ProductDisplay | LikutProductDisplayNewRoute): product is LikutProductDisplayNewRoute {
		return 'likut' in product;
	}
	productWithTruckLoading(product: ProductDisplay | LikutProductDisplayNewRoute): product is ProductDisplayBase & { truckTask: TruckLoadingSubOpened & Opened } {
		return 'truckTask' in product;
	}
}
