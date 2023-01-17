import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { decompress } from 'lz-string';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, map, Observable, startWith, Subject, takeUntil } from 'rxjs';
import { DateAdapter } from '@angular/material/core';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { AllProducts } from 'src/app/Interfaces/all-products';
import { Users } from 'src/app/Interfaces/users';
import { specialMock } from './specialMock';
import { allocationMock } from './allocationMock';

interface Product extends AllProducts {}

export type Special = {
	id: number;
	specialID: number;
	name: string;
	startDate: Date;
	endDate: Date;
	status: boolean;
	productID: string;
	stock: number;
	company: number;
	packs: number;
	units: number;
	price: number;
};

export type Allocation = {
	id: number;
	company: number;
	agent: string;
	productID: string;
	units: number;
	total: number;
	startDate: Date;
	endDate: Date;
	status: '0' | '1' | '2';
};

type ObjectHash<T> = {
	[ID: number | string]: T;
};

type numberOrNull = number | null;

@Component({
	selector: 'app-specials',
	templateUrl: './specials.component.html',
	styleUrls: ['./specials.component.scss'],
})
export class SpecialsComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) {}

	allSpecials = specialMock;
	allSpecials$ = new BehaviorSubject<Special[]>([]);

	allAllocations = allocationMock;
	allAllocations$ = new BehaviorSubject<Allocation[]>([]);

	// allClients = [];
	allProducts: Product[] = [];
	allProductsSearch$ = new Observable<Product[]>();

	// Doc = new Set();
	// DocArr = [];

	// AgentSet = new Set();
	// AgentArray = [];
	// FilterLoading = false;

	// LoadingBack = false;

	Math = window.Math;

	// numOfItemsPerPage = 50;
	// currentPage = 1;

	// monthInMS = 1000 * 60 * 60 * 24 * 30;

	// dateSortArr = [true, false, false, false, false];

	year = 31_104_000_000;

	dates = { min: new Date(), max: new Date(new Date().getTime() + this.year * 10) }; // 10 years max

	agents: Users[] = [];

	destroy$: Subject<void> = new Subject();

	// clients = new FormControl<string[]>([],Validators.required);
	products = new FormControl<Product | string>('');

	selectedProducts = new FormControl<Product[]>([], [ValidateArrayLength]);

	isEdittingSpecial = false;

	isProductsPopupOpen = false;

	allowedCompanies = [1, 2];

	num: numberOrNull = null;

	form = this._fb.nonNullable.group({
		name: ['', Validators.required],
		startDate: [this.dates.min, Validators.required],
		endDate: [this.dates.min, Validators.required],

		status: [true, Validators.required],
		company: [this.num, [Validators.required, isCompanyValid(this.allowedCompanies)]],
		// clients: this.clients,
		selectedProducts: this.selectedProducts,
	});

	addProductPressed = false;

	shouldShowNoProductsError = false;

	currentlyEdittedSpecial: Special[] | null = null;

	isAllocationPage = location.pathname.includes('allocation');
	allocationPopupOpen = false;
	selectedAllocationProduct = new FormControl<Product | string>('');

	allocationForm = this._fb.nonNullable.group({
		agent: ['', [Validators.required]],
		units: [this.num, [Validators.required, Validators.min(0)]],
		status: [true, [Validators.required, Validators.min(0)]],
		startDate: [this.getDate('min'), Validators.required],
		endDate: [this.getDate('max'), Validators.required],
		products: this.products,
	});

	ngOnInit(): void {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		const clients = localStorage.getItem('AllClients'),
			products = localStorage.getItem('AllProducts');

		if (!clients || !products) {
			alert('אנא עדכן נתונים');
			this.router.navigate(['home']);
		}

		// this.allClients = JSON.parse(decompress(clients));
		this.allProducts = JSON.parse(decompress(products));

		this.allProducts = this.allProducts.filter(product => product.company === this._ss.AdminCompanyChosen);

		console.log({ products: this.allProducts });

		this.allProductsSearch$ = this.products.valueChanges.pipe(
			startWith(''),
			map(value => {
				const name = typeof value === 'string' ? value : value?.Product_Name;
				return name ? this._filter(name as string) : this.allProducts.filter(product => product.company === this.form.controls.company.value).slice(0, 50);
			}),
		);

		this._ss.GetAllAgents().subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
					history.back();
					return;
				}

				this.agents = res.recordset;
			},
			error: err => {
				alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
				history.back();
			},
		});

		this.form.controls.company.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			this.selectedProducts.setValue([]);
		});

		if (this.isAllocationPage) {
			this.allAllocations$.next(this.allAllocations);
		}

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

		// if (this._ss.CustomerInformation.Submanagers == '1') {

		//   if (!this._ss.agentsOfSubmanager.length) {

		//     this._ss.getAdminAgents().subscribe({
		//       next: res => {

		//         if (typeof res == 'string') {
		//           alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית')
		//           return
		//         }

		//         this.agentsToGet = res.recordset.map(obj => obj.Agent)
		//         this.agentsToGet.push(this._ss.AgentIdConnected)

		//         this.getAllTeudot()

		//       },
		//       error: (err) => {
		//         alert("שגיאת שרת")
		//       },
		//     })

		//   } else {
		//     this.agentsToGet = this._ss.agentsOfSubmanager
		//     this.getAllTeudot()
		//   }

		// } else {

		//   this.getAllTeudot()
		// }
	}

	private _filter(name: string): any[] {
		const filterValue = name.toLowerCase();

		return this.allProducts.filter(product => product.Product_Name.toLowerCase().includes(filterValue));
	}

	displayFn(product: any): string {
		return product && product.Product_Name && product.ProductId ? `${product.ProductId} - ${product.Product_Name}` : '';
	}

	handleProductSelect(event: MatAutocompleteSelectedEvent): void {
		this.selectedProducts.setValue([...this.selectedProducts.value, event.option.value]);
		this.products.reset();
		this.addProductPressed = false;
	}

	getAllSpecials() {
		// if (this._ss.SaveTeudotDohot === null) {
		// 	this._ss.GetAllTeudotAdmin(this._ss.AdminCompanyChosen, this.agentsToGet).subscribe(res => {
		// 		console.log(res);
		// 		this.Loading = false;
		// 		this.allSpecialsSearch = res;
		// 		this.allSpecialsSearch = this.allSpecialsSearch.recordset;
		// 		this._ss.SaveTeudotDohot = this.allSpecialsSearch;
		// 		for (let x = 0; x < this.allSpecialsSearch.length; x++) {
		// 			this.allSpecialsSearch[x].ClientId = this.allSpecialsSearch[x].DocCustCode;
		// 			this.Doc.add(this.allSpecialsSearch[x].DocTypeName);
		// 			this.AgentSet.add(this.allSpecialsSearch[x].AgentId);
		// 		}
		// 		for (const val of this.Doc.values()) {
		// 			this.DocArr.push(val);
		// 		}
		// 		for (const val of this.AgentSet.values()) {
		// 			this.AgentArray.push(val);
		// 		}
		// 		this.AgentArray.sort((a, b) => a - b);
		// 		this._ss.adminBizoaSearchArrays = {
		// 			DocArr: this.DocArr,
		// 			AgentArray: this.AgentArray,
		// 		};
		// 		this.allSpecials = this.allSpecialsSearch;
		// 	});
		// } else {
		// 	this.Loading = false;
		// 	this.LoadingBack = true;
		// 	this.allSpecials = this.allSpecialsSearch = this._ss.SaveTeudotDohot;
		// 	if (this._ss.adminBizoaSearchArrays?.DocArr.length && this._ss.adminBizoaSearchArrays?.AgentArray.length) {
		// 		this.AgentArray = this._ss.adminBizoaSearchArrays.AgentArray;
		// 		this.DocArr = this._ss.adminBizoaSearchArrays.DocArr;
		// 	} else {
		// 		for (const client of this.allSpecials) {
		// 			this.AgentSet.add(client.AgentId);
		// 			this.Doc.add(client.DocTypeName);
		// 		}
		// 		for (const val of this.Doc.values()) {
		// 			this.DocArr.push(val);
		// 		}
		// 		for (const val of this.AgentSet.values()) {
		// 			this.AgentArray.push(val);
		// 		}
		// 	}
		// 	this.LoadingBack = false;
		// }
	}

	handleEditExistingSpecial(id: Special['specialID']) {
		const special = this.allSpecials.filter(item => item.specialID === id);

		this.currentlyEdittedSpecial = special;

		this.form.controls.name.setValue(special[0].name);
		this.form.controls.startDate.setValue(new Date(special[0].startDate));
		this.form.controls.endDate.setValue(new Date(special[0].endDate));
		this.form.controls.company.setValue(special[0].company);
		this.form.controls.selectedProducts.setValue(
			special.map(item => ({ ...this.allProducts.find(product => product.ProductId === item.productID), NetPrice: item.price, units: item.units, packs: item.packs })),
		);
		this.isEdittingSpecial = true;
		this.showHideFilterPopup(true);
	}

	handleDateChange(val: 'month' | 'year') {
		const start = new Date(this.form.controls.startDate.value);

		if (val === 'month') {
			start.setMonth(start.getMonth() + 1);
		}

		const date = val === 'month' ? start : new Date(new Date(this.form.controls.startDate.value).getTime() + 1000 * 60 * 60 * 24 * 365);
		this.form.controls.endDate.setValue(date);
	}

	removeItem(i: number) {
		this.selectedProducts.value.splice(i, 1);
		this.selectedProducts.setValue(this.selectedProducts.value);
	}

	handleProductSubmit() {
		this.isProductsPopupOpen = false;
	}

	activateSpecial(id: number) {
		this.allSpecials = specialMock.map(item => {
			if (item.specialID == id) {
				item.status = !item.status;
			}
			return item;
		});
	}

	refreshSpecials() {
		const hash: ObjectHash<Special> = this.allSpecials.reduce((acc, item) => {
			acc[item.specialID] = item;
			return acc;
		}, {});

		this.allSpecials$.next(Object.values(hash));
	}

	resetClientSelection() {
		// this.form.controls.clients.setValue([]);
	}

	handleProductPopupOpen() {
		this.shouldShowNoProductsError = false;
		if (this.form.controls.company.invalid) {
			this.form.controls.company.setErrors({ needsValueForProductPopup: true });
			this.form.controls.company.markAsTouched();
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

	handleFormSubmit() {
		this.form.markAllAsTouched();
		console.log(this.form);
		if (!this.selectedProducts.value.length) {
			this.shouldShowNoProductsError = true;
			return;
		}

		alert('Form submitted successfully');

		// const newSpecial: Special[] = this.selectedProducts.value.map(item => ({
		// 	specialID: this.isEdittingSpecial ? this.currentlyEdittedSpecial[0].specialID : this.allSpecials[this.allSpecials.length - 1].specialID + 1,
		// 	name: this.form.controls.name.value,
		// 	startDate: this.form.controls.startDate.value,
		// 	endDate: this.form.controls.endDate.value,
		// 	company: this.form.controls.company.value,
		// 	productID: item.ProductId,
		// 	price: item.NetPrice,
		// 	units: item.ItemPack,
		// 	packs: item.packs,
		// 	status: true,
		// 	stock:50,

		// }));
	}

	handleAllocationFormSubmit() {
		alert('Form submitted successfully');
		console.log(this.allocationForm.value);
	}

	handleAdvancedSearch() {
		// this.allSpecials = [];
		// this.FilterLoading = true;
		// this.currentPage = 1;
		// const dateFilter = this.dateSortArr.findIndex(d => d);
		// let searcher;
		// const startOfMonth = new Date();
		// startOfMonth.setDate(0);
		// const pastMonth = new Date();
		// pastMonth.setDate(1);
		// pastMonth.setMonth(new Date().getMonth() - 1 > -1 ? new Date().getMonth() - 1 : 11);
		// const today = new Date();
		// switch (dateFilter) {
		// 	case 0:
		// 		searcher = this.allSpecialsSearch;
		// 		break;
		// 	case 1:
		// 		searcher = this.allSpecialsSearch.slice(0, 20);
		// 		break;
		// 	case 2:
		// 		searcher = this.allSpecialsSearch.filter(client => new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() >= startOfMonth.getTime());
		// 		break;
		// 	case 3:
		// 		searcher = this.allSpecialsSearch.filter(
		// 			client =>
		// 				new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() >= pastMonth.getTime() &&
		// 				new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() < startOfMonth.getTime(),
		// 		);
		// 		break;
		// 	case 4:
		// 		searcher = this.allSpecialsSearch.filter(client => new Date(client.dtorder).getTime() > today.getTime() - this.monthInMS && new Date(client.dtorder).getTime() < today.getTime());
		// 		break;
		// 	case -1:
		// 		searcher = this.allSpecialsSearch.filter(
		// 			client =>
		// 				new Date(client.dtorder).getTime() >= new Date(this.form.controls['FromDate'].value).getTime() &&
		// 				new Date(client.dtorder).getTime() <= new Date(this.form.controls['ToDate'].value).getTime(),
		// 		);
		// 		break;
		// 	default:
		// 		break;
		// }
		// if (agentArr.length && docArr.length) {
		// 	for (let i = 0; i < searcher.length; i++) {
		// 		if (agentArr.includes(searcher[i].AgentId) && docArr.includes(searcher[i].DocTypeName)) {
		// 			this.allSpecials.push(searcher[i]);
		// 		}
		// 	}
		// 	console.log({ searcher, clients: this.allSpecials });
		// } else {
		// 	for (let i = 0; i < searcher.length; i++) {
		// 		if (!agentArr.length && !docArr.length) {
		// 			this.allSpecials.push(searcher[i]);
		// 		} else {
		// 			if (agentArr.includes(searcher[i].AgentId) || docArr.includes(searcher[i].DocTypeName)) {
		// 				this.allSpecials.push(searcher[i]);
		// 			}
		// 		}
		// 	}
		// 	// this.allSpecials = this.allSpecialsSearch
		// }
		// this.FilterLoading = false;
		// this.showFilterPopup = false;
	}

	// HelpAllClients = [];
	// AgentFilter = [];

	// FromDateVarMonth = 0;
	// FromDateVarDay = 0;

	// ToDateVarMonth = 0;
	// ToDateVarDay = 0;

	// PickMonth = 0;
	// PickDay = 0;

	// TeudaClicked(DocDocNum, Company, AgentId) {
	// 	this.Loading = true;

	// 	this.HelpAllClients = [];
	// 	this._ss.GetOneTeudaAgentNew(DocDocNum, Company, AgentId).subscribe(res => {
	// 		this._ss.TeudotDetailsEach = res;
	// 		this._ss.TeudotDetailsEach = this._ss.TeudotDetailsEach.recordset;

	// 		this.router.navigate(['dohot-teudot-each']);
	// 	});
	// }
	BackToDohot() {
		history.back();
	}

	// SearchClear() {
	// 	window.scrollTo(0, 0);

	// 	const numOfItems = this.form.controls['Page'].value;

	// 	this.form.reset();
	// 	this.form.controls['Page'].setValue(numOfItems);
	// 	this.form.controls.Agent.setValue([]);
	// 	this.form.controls.DocType.setValue([]);
	// 	this.currentPage = 1;

	// 	this.HelpAllClients = [];
	// 	this.allSpecials = [];

	// 	this.dateSortArr = this.dateSortArr.map((bool, i) => i < 1);

	// 	let maxLoop = this.allSpecialsSearch.length;
	// 	for (let x = 0; x < maxLoop; x++) {
	// 		this.allSpecials.push(this.allSpecialsSearch[x]);
	// 	}
	// }
	// SearchClient() {
	// 	window.scrollTo(0, 0);

	// 	this.HelpAllClients = this.allSpecials = [];

	// 	this.currentPage = 1;

	// 	const value = this.form.controls['ClientSearch'].value?.toLowerCase?.();

	// 	if (!value) {
	// 		this.allSpecials = this.allSpecialsSearch;
	// 	} else {
	// 		const pattern = new RegExp(value.replace(/[\/*\+\-\?,]/g, ''), 'i');

	// 		this.allSpecials = this.allSpecialsSearch.filter(
	// 			client => pattern.test(client.Client_Name || '') || pattern.test(client.ClientId || ''),
	// 		);
	// 	}

	// 	this.currentPage =
	// 		Math.ceil(this.allSpecials.length / this.numOfItemsPerPage) < this.currentPage
	// 			? Math.ceil(this.allSpecials.length / this.numOfItemsPerPage)
	// 			: this.allSpecials.length && !this.currentPage
	// 			? 1
	// 			: this.currentPage;
	// }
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
