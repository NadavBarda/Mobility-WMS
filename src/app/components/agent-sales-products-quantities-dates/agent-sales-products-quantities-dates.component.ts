import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, distinctUntilChanged, takeUntil } from 'rxjs';
import { SQLError } from 'src/app/Interfaces/sqlerror';
import { ResponseFromExpress, StoreService } from 'src/app/services/store.service';

type Bizoim = {
	ProductId: string;
	Product_Name: string;
	totqty: number;
	totsum: number;
	AgentId?: string;
};

@Component({
	selector: 'app-agent-sales-products-quantities-dates',
	templateUrl: './agent-sales-products-quantities-dates.component.html',
	styleUrls: ['./agent-sales-products-quantities-dates.component.scss'],
})
export class AgentSalesProductsQuantitiesDatesComponent implements OnInit {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder,private _date: DateAdapter<any, 'he-IL'>) {}



	dates = {
		min: (() => {
			const d = new Date();
			d.setFullYear(d.getFullYear() - 3);
			return d;
		})(),
		max: new Date(),
	};

	form = this._fb.group({
		// Company: ['', Validators.required],
		Search: [''],
		from: [new Date(), Validators.required],
		to: [new Date(), Validators.required],
		Agent:[null]
	});

	mustPickDatePopup = true;

	AllProducts;
	AllProductsSearch;
	Bizoim: Bizoim[] = [];
	Bizoim$ = new BehaviorSubject<Bizoim[]>(this.Bizoim);

	BizoimCompany;

	toogleInputNew = false;
	ShowCompanys = null;
	HasMultipleCompanys;
	reportSearch = null;
	history = history;

	destroy$ = new Subject<void>();

	bizoimTotal$ = new BehaviorSubject<number>(0);
	bizoimAverage$ = new BehaviorSubject<number>(0);

	loadingMainQuery = false;

	windowWidth: number;

	isAdmin = location.pathname.includes('admin');

	AgentArray = [];

	loadingAgents = false;


	ngOnInit(): void {

		this._date.setLocale('he-IL');

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		this.windowWidth = window.innerWidth;


		if (this.HasMultipleCompanys === '2') {
			if (localStorage.getItem('ShowCompanys') !== null) {
				this.ShowCompanys = localStorage.getItem('ShowCompanys');
				this.ShowCompanys = JSON.parse(this.ShowCompanys);
			} else {
				this._ss.GetComppanys().subscribe(res => {
					this.ShowCompanys = res;
					this.ShowCompanys = this.ShowCompanys.recordset;
					localStorage.setItem('ShowCompanys', JSON.stringify(this.ShowCompanys));
				});
			}
		}

		if (this.isAdmin) {
			this.loadingAgents = true;

			this._ss.GetAllAgents().subscribe({next:res => {

				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
					history.back();
					return
				}

				this.AgentArray = res.recordset;
				this.loadingAgents = false;



			},error:err => {
				alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
				history.back();
			}});
		}

		window.scrollTo(0, 0);

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			this.router.navigate(['login']);
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.form.controls['Search'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {

			if (val) {
				const splitValue = val.split(' ');
				const arr = []

				for (let i = 0; i < this.Bizoim.length; i++) {
					let counter = 0;


					const { ProductId,Product_Name } = this.Bizoim[i];

					const ProductIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
						Product_NameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
						allStrings =
							typeof ProductIdWithoutSpaces === 'string' &&
							typeof Product_NameWithoutSpaces === 'string';

					// V8 optimizes this if statement, maybe
					if (allStrings) {
						for (let j = 0; j < splitValue.length; j++) {
							if (
								(ProductIdWithoutSpaces && ProductIdWithoutSpaces.indexOf(splitValue[j]) > -1) ||
								(Product_NameWithoutSpaces && Product_NameWithoutSpaces.indexOf(splitValue[j]) > -1)
							) {
								counter++;
							}
						}
					}

					if (counter === splitValue.length) {
						arr.push(this.Bizoim[i]);
					}
				}

				// const

				this.Bizoim$.next(arr);
				this.refreshSubjects();
				return;
			}

			this.Bizoim$.next(this.Bizoim);
			this.refreshSubjects();
		})
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	public AH = false;
	public TYA = false;
	public lYA = false;

	handleClosePopup() {
		this.mustPickDatePopup = false;
	}

	handleFormSubmit() {
		this.loadingMainQuery = true;

		const { from, to,Agent } = this.form.value;

		let toAdd = [this._ss.AgentIdConnected]

		if (this.isAdmin && Agent) {
			toAdd = [Agent,true]
		}


		this._ss.getAgentSalesProductsQuantitiesDates(from, to, ...toAdd).subscribe({
			next: (res: ResponseFromExpress<Bizoim> | SQLError) => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					this.handleError();
					return;
				}

				this.Bizoim = res.recordset;

				this.Bizoim$.next(this.Bizoim);

				this.mustPickDatePopup = false;

				this.refreshSubjects();

				this.loadingMainQuery = false;

				this.form.controls.Search.setValue(this.form.controls.Search.value);
			},
			error: err => {
				this.handleError();
			},
		});
	}

	handleError() {
		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		this.history.back();
		return;
	}

	changeDateValue(val: 'month' | 'year') {
		const { from, to } = this.form.value;

		if (val === 'month') {
			from.setMonth(from.getMonth() - 1);
			// to.setMonth(to.getMonth() - 1);
		} else {
			from.setFullYear(from.getFullYear() - 1);
			// to.setFullYear(to.getFullYear() - 1);
		}

		this.form.patchValue({ from, to });

		// this.handleFormSubmit();
	}

	SearchClear() {
		if (this.form.controls['Search'].value) {
			this.form.controls['Search'].reset();

		}

		this.clearEverything();
	}

	//TODO refactor into two different methods

	clearEverything() {
		this.Bizoim$.next(this.Bizoim);

		this.refreshSubjects();
	}

	public ChangeCompany() {
		this.Bizoim = [];

		for (let x = 0; x < this.BizoimCompany.length; x++) {
			if (this.BizoimCompany[x].COMPANY === JSON.parse(this.form.controls['Company'].value)) {
				this.Bizoim.push(this.BizoimCompany[x]);
			}
		}
	}

	refreshSubjects() {
		const biz = this.Bizoim;

		this.bizoimTotal$.next(biz.length ? biz.reduce((p, c) => p + c.totqty, 0) : 0);
		this.bizoimAverage$.next(biz.length ? biz.reduce((p, c) => p + c.totqty, 0) / this.Bizoim.length : 0);
	}

	sortArr = [false, false, false, false];

	sort(valueToSortBy: string, arrayToSort: string) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		let bool: boolean, i: number;

		let arrOverride: Bizoim[]

		if (this.form.controls.Search.value) arrOverride = this.Bizoim$.getValue()

		switch (valueToSortBy) {
			case 'ProductId':
				i = 0;
				break;
			case 'Product_Name':
				i = 1;
				break;
			case 'totqty':
				i = 2;
				break;
			case 'totsum':
				i = 3;
				break;

			default:
				console.log('I should never return');
				return;
		}
		bool = this.sortArr[i];
		this.sortArr = this.sortArr.map(_ => false);

		this.sortArr[0] = bool;

		const finalArr = arrOverride || this.Bizoim;

			if (bool) {
				finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(b[String(valueToSortBy)], a[String(valueToSortBy)]));
			} else {
				finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(a[String(valueToSortBy)], b[String(valueToSortBy)]));
			}


		this.sortArr[i] = !bool;
	}
}
