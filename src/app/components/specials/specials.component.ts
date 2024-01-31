import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { decompress } from 'lz-string';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, map, Observable, startWith, Subject, takeUntil } from 'rxjs';
import { DateAdapter } from '@angular/material/core';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
// import { Users } from 'src/app/Interfaces/users';
import { specialMock } from './specialMock';
// import { allocationMock } from './allocationMock';
import { specialPostBody, specialPatchBodyEdit, Special, SpecialObjectHash } from './../../Interfaces/special';
import { AllProducts, MustIncludeProductsParsed } from './../../Interfaces/SQL-morning-responses';
import { MatButtonToggleChange } from '@angular/material/button-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TextService } from 'src/app/services/text.service';

interface Product extends AllProducts {
	TeudaQuantity: number;
	TeudaPackQuantity: number;
	TeudaBonusQuantity: number;
	TeudaItemNetPrice: number;
}

// export type Allocation = {
// 	id: number;
// 	company: number;
// 	agent: string;
// 	productID: string;
// 	units: number;
// 	total: number;
// 	startDate: Date;
// 	endDate: Date;
// 	status: '0' | '1' | '2';
// };

// type numberOrNull = number | null;

@Component({
	selector: 'app-specials',
	templateUrl: './specials.component.html',
	styleUrls: ['./specials.component.scss'],
})
export class SpecialsComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, private router: Router, private _fb: FormBuilder, public _date: DateAdapter<any, 'he-il'>, private _snackBar: MatSnackBar, public _text: TextService) {}

	allSpecials: Special[] = [];
	allSpecials$ = new BehaviorSubject<Special[]>([]);

	allProducts: Product[] = [];
	allProductsSearch$ = new Observable<Product[]>();

	allMustIncludeProducts$ = new BehaviorSubject<MustIncludeProductsParsed[]>([]);

	loading = true;

	specialSuccess = false;

	year = 31_104_000_000;

	dates = { min: new Date(), max: new Date(new Date().getTime() + this.year * 10) }; // 10 years max

	// agents: Users[] = [];

	destroy$: Subject<void> = new Subject();

	// clients = new FormControl<string[]>([],Validators.required);
	products = new FormControl<Product | string>('');

	selectedProducts = new FormControl<Product[]>([], { nonNullable: true, validators: ValidateArrayLength });
	specialStatusControl = new FormControl<0 | 1 | 2>(0, { nonNullable: true, validators: Validators.required });

	isEdittingSpecial = false;

	isProductsPopupOpen = false;

	allowedCompanies = [1, 2];

	companyNum: number = 1;

	multiCompany = false;

	form = this._fb.nonNullable.group({
		Name: ['', Validators.required],
		SpecialDescription: ['', Validators.required],
		StartDate: [this.dates.min, Validators.required],
		EndDate: [this.dates.min, Validators.required],
		Status: this.specialStatusControl,
		Company: [this.companyNum, [Validators.required, isCompanyValid(this.allowedCompanies)]],
		MaxInCart: [0, Validators.min(0)],
		selectedProducts: this.selectedProducts,
	});

	mustIncludeForm = this._fb.nonNullable.group({
		clients: [<string[]>[]],
		agents: [<string[]>[]],
		doctypes: [<number[]>[]],
		operator: ['gt', Validators.required],
		productsA: [<string[]>[]],
		productsB: [<string[]>[]],
		quantity: [0, Validators.required],
		
	});

	addProductPressed = false;

	shouldShowNoProductsError = false;

	currentlyEdittedSpecial: Special[] | null = null;

	isLoadingProgressBarShowing = false;

	// isAllocationPage = location.pathname.includes('allocation');
	// allocationPopupOpen = false;
	// selectedAllocationProduct = new FormControl<Product | string>('');

	// allocationForm = this._fb.nonNullable.group({
	// 	agent: ['', [Validators.required]],
	// 	units: [null, [Validators.required, Validators.min(0)]],
	// 	status: [true, [Validators.required, Validators.min(0)]],
	// 	startDate: [this.getDate('min'), Validators.required],
	// 	endDate: [this.getDate('max'), Validators.required],
	// 	products: this.products,
	// });

	ngOnInit(): void {
		this._date.setLocale('he-il');
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation')) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			} else {
				this.router.navigate(['login']);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (this._ss.CustomerInformation.HasMultipleCompanies === '1') {
			this.multiCompany = true;
			this.companyNum = 0;
		}

		const clients = localStorage.getItem('AllClients'),
			products = localStorage.getItem('AllProducts');

		if (!clients || !products) {
			alert('אנא עדכן נתונים');
			this.router.navigate(['home']);
		}

		this.allProducts = JSON.parse(decompress(products));

		this.allProducts = this.allProducts.filter(product => product.company === this._ss.AdminCompanyChosen);

		console.log({ products: this.allProducts });

		this.allProductsSearch$ = this.products.valueChanges.pipe(
			startWith(''),
			map(value => {
				const name = typeof value === 'string' ? value : value?.Product_Name;
				return name ? this._filter(name as string) : this.allProducts.filter(product => product.company === this.form.controls.Company.value).slice(0, 50);
			}),
		);

		this.form.controls.Status.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
			next: val => {
				if (val === 2) {
					this.form.controls.StartDate.reset();
					this.form.controls.StartDate.disable();
					this.form.controls.EndDate.reset();
					this.form.controls.EndDate.disable();
					return;
				}

				this.form.controls.StartDate.enable();
				this.form.controls.EndDate.enable();
			},
		});

		// this._ss.GetAllAgents().subscribe({
		// 	next: res => {
		// 		if (res === 'ConnectionError' || res === 'RequestError') {
		// 			alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		// 			history.back();
		// 			return;
		// 		}

		// 		this.agents = res.recordset;
		// 	},
		// 	error: err => {
		// 		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		// 		history.back();
		// 	},
		// });

		this.getAllSpecials();

		this.form.controls.Company.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			this.selectedProducts.setValue([]);
		});

		// if (this.isAllocationPage) {
		// 	this.allAllocations$.next(this.allAllocations);
		// }

		this._ss.CompanyNumForDuplicate = null;

		window.scrollTo(0, 0);

		this._ss.Betipul = 0;
		this._ss.TeudotDetailsEach = [];
		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}

		this.refreshSpecials();
	}

	private _filter(name: string): Product[] {
		const filterValue = name.toLowerCase();

		const returnArray = [];
		const cutoff = 100;

		for (let i = 0; i < this.allProducts.length; i++) {
			if (returnArray.length > cutoff) break;
			const product = this.allProducts[i];
			if (product.Product_Name.toLowerCase().includes(filterValue) || product.ProductId.toLowerCase().includes(filterValue)) {
				returnArray.push(product);
			}
		}

		return returnArray;
	}

	displayFn(product: any): string {
		return product && product.Product_Name && product.ProductId ? `${product.ProductId} - ${product.Product_Name}` : '';
	}

	handleProductSelect(event: MatAutocompleteSelectedEvent): void {
		this.selectedProducts.setValue([
			...this.selectedProducts.value,
			{ ...event.option.value, TeudaBonusQuantity: 0, TeudaPackQuantity: 0, TeudaQuantity: 0, TeudaItemNetPrice: event.option.value.Price },
		]);
		this.products.reset();
		this.addProductPressed = false;
	}

	// productsForm = new FormGroup({})

	productInputsChanged(origin: 'TeudaQuantity' | 'TeudaPackQuantity' | 'TeudaBonusQuantity' | 'TeudaItemNetPrice', event: KeyboardEvent, i) {
		const isNum = /\d/.test(event.key);
		console.log(isNum);
		if (!isNum && event.key !== '.') {
			if (event.target instanceof HTMLInputElement) {
				event.target.value = null;
				this.selectedProducts.updateValueAndValidity({ onlySelf: true, emitEvent: false });
			}
			return;
		}

		this.selectedProducts.value[i][origin] = +(event.target as HTMLInputElement).value;

		this.selectedProducts.updateValueAndValidity({ onlySelf: true, emitEvent: false });
	}

	getAllSpecials() {
		this.loading = true;

		this._ss.getAllSpecials().subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('ישנה תקלת תקשורת');
					return;
				}

				this.allSpecials = res.recordset;
				console.log(res);
				this.refreshSpecials();
			},
		});
	}

	// handleEditExistingSpecial(id: Special['SpecialID']) {
	// 	const special = this.allSpecials.filter(item => item.SpecialID === id);

	// 	this.currentlyEdittedSpecial = special;

	// 	this.form.controls.Name.setValue(special[0].Name);
	// 	this.form.controls.StartDate.setValue(new Date(special[0].StartDate));
	// 	this.form.controls.StartDate.disable();
	// 	this.form.controls.EndDate.setValue(new Date(special[0].EndDate));
	// 	this.form.controls.EndDate.disable();
	// 	this.form.controls.Company.setValue(special[0].Company);
	// 	this.form.controls.Status.setValue(special[0].SpecialStatus);
	// 	this.form.controls.selectedProducts.setValue(
	// 		special.map(item => ({
	// 			...this.allProducts.find(product => product.ProductId === item.ProductID),
	// 			TeudaItemNetPrice: item.TeudaItemNetPrice,
	// 			TeudaQuantity: item.TeudaQuantity,
	// 			TeudaPackQuantity: item.TeudaPackQuantity,
	// 			TeudaBonusQuantity: item.TeudaBonusQuantity,
	// 			ID: item.ID,
	// 		})),
	// 	);
	// 	this.isEdittingSpecial = true;
	// 	this.showHideFilterPopup(true);
	// }

	handleDateChange(val: 'month' | 'year') {
		const start = new Date(this.form.controls.StartDate.value);

		if (val === 'month') {
			start.setMonth(start.getMonth() + 1);
		}

		const date = val === 'month' ? start : new Date(new Date(this.form.controls.StartDate.value).getTime() + 1000 * 60 * 60 * 24 * 365);
		this.form.controls.EndDate.setValue(date);
	}

	removeItem(i: number) {
		this.selectedProducts.value.splice(i, 1);
		this.selectedProducts.setValue(this.selectedProducts.value);
	}

	// removeItemFromDB(product:any){
	// 	this.loading = true;

	// 	this._ss.deleteItemFromSpecial(product.ID).subscribe({next:res=>{},error:err=>{}})
	// }

	handleProductSubmit() {
		this.isProductsPopupOpen = false;
	}

	closeDrawer() {
		this.isEdittingSpecial = false;
		this.form.reset();
		this.selectedProducts.reset();
		this.specialSuccess = false;
		this.form.enable();
		this.showHideFilterPopup(false);
	}

	activateSpecial(id: number) {
		this.allSpecials = specialMock.map(item => {
			if (item.SpecialID == id) {
				item.SpecialStatus = !item.SpecialStatus;
			}
			return item;
		});
	}

	refreshSpecials() {
		this.loading = true;
		const hash: SpecialObjectHash<Special> = this.allSpecials.reduce((acc, item) => {
			acc[item.SpecialID] = item;
			return acc;
		}, {});

		this.allSpecials$.next(Object.values(hash));

		this.loading = false;
	}

	handleCloseProductsPopup() {
		console.log(this.selectedProducts.value);
		if (this.selectedProducts.value?.length) {
			const allZero = this.selectedProducts.value.filter(prd => prd.TeudaBonusQuantity <= 0 && prd.TeudaPackQuantity <= 0 && prd.TeudaQuantity <= 0);
			let msg = 'אחד או יותר מהפריטים  ';
			let originMsg = msg;

			if (allZero.length) {
				msg += 'בכמות 0. ';
			}
			const illegalQuantity = this.selectedProducts.value.filter(prd => prd.TeudaBonusQuantity < 0 || prd.TeudaPackQuantity < 0 || prd.TeudaQuantity < 0);

			if (illegalQuantity.length) {
				msg += 'בכמות שלילית. ';
			}

			const illegalNumber = this.selectedProducts.value.filter(prd => isNaN(+prd.TeudaBonusQuantity) || isNaN(+prd.TeudaItemNetPrice) || isNaN(+prd.TeudaPackQuantity) || isNaN(+prd.TeudaQuantity));

			if (illegalNumber.length) {
				msg += 'בעייתי';
				console.log(illegalNumber);
			}

			if (msg !== originMsg) {
				alert(msg + 'אנא הכניסו כמות או הורידו את הפריט');
				return;
			}
		}
		this.isProductsPopupOpen = false;
	}

	handleProductPopupOpen() {
		this.shouldShowNoProductsError = false;
		if (this.form.controls.Company.invalid) {
			this.form.controls.Company.setErrors({ needsValueForProductPopup: true });
			this.form.controls.Company.markAsTouched();
			return;
		}
		this.isProductsPopupOpen = true;
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	showFilterPopup = false;

	showHideFilterPopup(value): void {
		this.showFilterPopup = value;
	}

	getDate(val: 'min' | 'max') {
		if (val === 'min') {
			return new Date(this.dates.min);
		}
		return new Date(this.dates.max);
	}

	async handleFormSubmit() {
		this.form.markAllAsTouched();
		if (!this.selectedProducts.value.length) {
			this.shouldShowNoProductsError = true;
			return;
		}
		if (this.form.invalid) return;

		this.loading = true;

		// if (this.isEdittingSpecial) {
		// 	await this.handlePostEditSpecial();
		// 	return;
		// }

		let lastID;

		if (!this.isEdittingSpecial) {
			lastID = await this.getLastID();
		}

		const { Name, Company, EndDate, StartDate, Status, selectedProducts, MaxInCart, SpecialDescription } = this.form.value;

		const body: specialPostBody[] = selectedProducts.map(prd => ({
			Name,
			Company,
			SpecialDescription,
			EndDate: EndDate || new Date(),
			StartDate: StartDate || new Date(),
			MaxInCart: isNaN(+MaxInCart) ? 0 : MaxInCart,
			SpecialID: (+lastID || 0) + 1,
			SpecialStatus: +Status,
			ProductID: prd.ProductId,
			TeudaItemNetPrice: prd.TeudaItemNetPrice,
			TeudaQuantity: prd.TeudaQuantity,
			TeudaBonusQuantity: prd.TeudaBonusQuantity,
			TeudaPackQuantity: prd.TeudaPackQuantity,
			Stock: 0,
			Client_Id: '0',
		}));
		// const body = {Name,Company} = this.form.value

		this._ss.postNewSpecial(body).subscribe({
			next: res => {
				this.loading = false;

				if (res === 'ConnectionError' || res === 'RequestError') {
					console.log(res);
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					this.specialSuccess = false;
					return;
				}

				this.specialSuccess = true;

				this.allSpecials = res.recordset;
				this.form.reset();
				this.refreshSpecials();
			},
			error: err => {
				console.log(err);
				alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
				this.specialSuccess = this.loading = false;
			},
		});
	}
	// handleAllocationFormSubmit() {
	// 	alert('Form submitted successfully');
	// 	console.log(this.allocationForm.value);
	// }

	// handleAdvancedSearch() {}

	handlePostEditSpecial(specialID: number, newStatus: number) {
		return new Promise<void>((resolve, reject) => {
			const body: specialPatchBodyEdit = {
				SpecialID: specialID,
				SpecialStatus: newStatus,
			};
			this._ss.patchEditSpecial(body).subscribe({
				next: res => {
					this.loading = false;

					if (res === 'ConnectionError' || res === 'RequestError') {
						console.log(res);
						alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
						return reject();
					}

					this.specialSuccess = true;

					this.allSpecials = res.recordset;
					this.refreshSpecials();
					resolve();
				},
				error: err => {
					console.log(err);
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					// this.specialSuccess = this.loading = false;
					reject();
				},
			});
		});
	}

	async handleChangeSpecialStatus(e: MatButtonToggleChange, specialID: number, status: number) {
		const newStatus = e.value;
		// e.source.checked = false;
		e.source.buttonToggleGroup.value = status;

		if (this.isLoadingProgressBarShowing) return;

		this.isLoadingProgressBarShowing = true;

		try {
			await this.handlePostEditSpecial(specialID, newStatus);
			this.isLoadingProgressBarShowing = false;
			e.source.buttonToggleGroup.value = newStatus;

			this._snackBar.open('סטטוס מבצע הוחלף בהצלחה', undefined, {
				duration: 3000,
				direction: 'rtl',
				panelClass: ['snack-bar'],
			});
		} catch (error) {
			return;
		}
	}

	BackToDohot() {
		history.back();
	}

	async getLastID() {
		return await new Promise<void | number>(resolve => {
			this._ss.getLastSpecial().subscribe({
				next: (res: any) => {
					console.log(res);
					return resolve(res.recordset[0].SpecialID);
				},
				error: err => {
					console.log(err);
					return resolve();
				},
			});
		});
	}
}

function ValidateArrayLength(control: AbstractControl<any[]>) {
	if (!control.value.length) {
		return { invalidArray: true };
	}
	return null;
}

function isCompanyValid(allowedCompanies: number[]) {
	return (control: AbstractControl<number | null>) => {
		// No 0 company should exist
		if (!control.value) {
			return null;
		}

		if (!allowedCompanies.includes(control.value)) {
			return { companyNotInAllowedValues: true };
		}

		return null;
	};
}
