import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, Subject } from 'rxjs';
import { BrandResponse } from 'src/app/Interfaces/brand-response';
import { StoreService } from 'src/app/services/store.service';

@Component({
	selector: 'app-group-sales-all',
	templateUrl: './group-sales-all.component.html',
	styleUrls: ['./group-sales-all.component.scss'],
})
export class GroupSalesAllComponent implements OnInit, OnDestroy {
	constructor(private _ss: StoreService, private router: Router, private _fb: FormBuilder) {}

	toogleInput = false;
	showFilterPopup = false;
	searchActive = false;

	form = this._fb.group({
		search: [''],
	});

	public AllProducts;
	public AllProductsSearch;
	groupsQuantities: any[] = [];
	groupsQuantities$ = new BehaviorSubject<any[]>(this.groupsQuantities);

	groupYearly: any[] = [];
	groupYearly$ = new BehaviorSubject<any[]>(this.groupYearly);

	productsOfGroup: any[] = [];
	productsOfGroup$ = new BehaviorSubject<any[]>(this.productsOfGroup);

	isAdmin = location.href.includes('admin');

	public BizoimCompany;

	public toogleInputNew = false;
	public ShowCompanys = null;
	public HasMultipleCompanys;
	reportSearch = null;

	loading = true;

	destroy$ = new Subject<void>();

	thisYear = new Date().getFullYear();
	chosenMonth = null;
	chosenYear = null;

	// total$: BehaviorSubject<number>;
	// average$: BehaviorSubject<number>;

	//=====================================================================================================================================================================================================================================================================>
	//=====================================================================================================================================================================================================================================================================>

	ngOnInit(): void {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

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

		window.scrollTo(0, 0);

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');

			const method = this.isAdmin ? 'handleGetAllGroupSalesAdmin' : 'handleGetAllGroupSalesPerOneAgent';

			this._ss[method]().subscribe({
				next: res => {
					this.loading = false;

					if (res.recordset && res.recordset.length) {
						this.groupsQuantities = Object.values(
							res.recordset.reduce((prev, curr) => {
								const year = curr.yy == new Date().getFullYear();
								if (!prev[curr.ItmsGrpCod]) {
									if (year) {
										prev[curr.ItmsGrpCod] = {
											ItmsGrpCod: curr.ItmsGrpCod,
											ItmsGrpNam: curr.ItmsGrpNam,
											yy1TotalQty: curr.TotalQty,
											yy2TotalQty: 0,
											yy1TotalMoney: curr.TotalMoney,
											yy2TotalMoney: 0,
										};
									} else {
										prev[curr.ItmsGrpCod] = {
											ItmsGrpCod: curr.ItmsGrpCod,
											ItmsGrpNam: curr.ItmsGrpNam,
											yy1TotalQty: 0,
											yy2TotalQty: curr.TotalQty,
											yy1TotalMoney: 0,
											yy2TotalMoney: curr.TotalMoney,
										};
									}
								} else {
									if (year) {
										prev[curr.ItmsGrpCod].yy1TotalQty += curr.TotalQty;
										prev[curr.ItmsGrpCod].yy1TotalMoney += curr.TotalMoney;
									} else {
										prev[curr.ItmsGrpCod].yy2TotalQty += curr.TotalQty;
										prev[curr.ItmsGrpCod].yy2TotalMoney += curr.TotalMoney;
									}
								}
								return prev;
							}, {}),
						);

						this.groupsQuantities$.next(this.groupsQuantities);
						// this.total$ = new BehaviorSubject<number>(this.Brands.reduce((acc, curr) => acc + curr.Brand_Total, 0));
						// this.average$ = new BehaviorSubject<number>(this.Brands.reduce((acc, curr) => acc + curr.Brand_Total, 0) / this.Brands.length);
						return;
					}

					alert('לא נמצאו נתונים לתצוגה');
					history.back();
				},
				error: err => {
					console.log(err);
					alert('ישנה תקלת תקשורת');
					history.back();
				},
			});
		} else {
			this.router.navigate(['login']);
		}

		// if (localStorage.getItem('AllProducts') !== null) {
		// 	this.AllProducts = decompress(localStorage.getItem('AllProducts'));
		// 	this.AllProducts = JSON.parse(this.AllProducts);
		// 	this.AllProductsSearch = this.AllProducts;
		// } else {
		// 	this.router.navigate(['clients']);
		// }
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	//=====================================================================================================================================================================================================================================================================>
	//=====================================================================================================================================================================================================================================================================>
	public AH = false;
	public TYA = false;
	public lYA = false;

	groupIDChosen = null;

	handleGetSecondPage(groupID) {
		this.loading = true;
		this.form.controls.search.setValue('');
		this.groupIDChosen = groupID;
		const method = this.isAdmin ? 'handleGetYearlyGroupSalesAdmin' : 'handleGetYearlyGroupSalesPerOneAgent';
		this._ss[method](groupID).subscribe({
			next: (res: any) => {
				if (res.recordset && res.recordset.length) {
					this.groupYearly = Object.values(
						res.recordset.reduce((prev, curr) => {
							const year = curr.yy == new Date().getFullYear();
							if (!prev[curr.mm - 1]) {
								if (year) {
									prev[curr.mm - 1] = {
										ItmsGrpCod: curr.ItmsGrpCod,
										ItmsGrpNam: curr.ItmsGrpNam,
										yy: curr.yy,
										yy1TotalQty: curr.TotalQty,
										yy2TotalQty: 0,
										yy1TotalMoney: curr.TotalMoney,
										yy2TotalMoney: 0,
									};
								} else {
									prev[curr.mm - 1] = {
										ItmsGrpCod: curr.ItmsGrpCod,
										ItmsGrpNam: curr.ItmsGrpNam,
										yy: curr.yy,
										yy1TotalQty: 0,
										yy2TotalQty: curr.TotalQty,
										yy1TotalMoney: 0,
										yy2TotalMoney: curr.TotalMoney,
									};
								}
							} else {
								if (year) {
									prev[curr.mm - 1].yy1TotalQty += curr.TotalQty;
									prev[curr.mm - 1].yy1TotalMoney += curr.TotalMoney;
								} else {
									prev[curr.mm - 1].yy2TotalQty += curr.TotalQty;
									prev[curr.mm - 1].yy2TotaMoney += curr.TotaMoney;
								}
							}
							return prev;
						}, new Array(12)),
					);

					this.groupYearly$.next(this.groupYearly);

					this.Second = true;
					this.First = this.loading = false;
					return;
				}

				this.groupIDChosen = null;
				this.loading = false;
				alert('לא נמצאו נתונים לתצוגה');
			},
			error: err => {
				console.log(err);
				alert('ישנה תקלת תקשורת');
				history.back();
			},
		});
	}

	handleGetThirdPage(month, year) {
		this.form.controls.search.setValue('');
		const method = this.isAdmin ? 'handleGetAllGroupSalesWithProductsAdmin' : 'handleGetAllGroupSalesWithProducts';

		this.loading = true;

		this._ss[method](this.groupIDChosen, month, year).subscribe({
			next: (res: any) => {
				if (res.recordset && res.recordset.length) {
					this.chosenMonth = month - 1 + '';
					this.chosenYear = year;
					this.productsOfGroup = res.recordset;
					this.productsOfGroup$.next(this.productsOfGroup);
					this.Third = true;
					this.Second = this.loading = false;
					return;
				}

				alert('לא נמצאו נתונים לתצוגה');
				this.loading = false;
			},
			error: err => {
				console.log(err);
				alert('ישנה תקלת תקשורת');
				history.back();
			},
		});
	}

	search() {
		if (this.First) {
			this.handleActualSearch('groupsQuantities', 'ItmsGrpNam');
		}

		if (this.Third) {
			this.handleActualSearch('productsOfGroup', 'ProductName', 'ProductID');
		}
	}

	handleActualSearch(arr: 'productsOfGroup' | 'groupsQuantities', val: string, val2?: string) {
		const inputValue = this.form.controls.search.value;

		if (inputValue) {
			const splitValue = inputValue.split(' ');
			const arrayToSearch = this[arr];
			const filteredArray = [];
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
					filteredArray.push(arrayToSearch[i]);
				}
			}

			this[arr + '$'].next(filteredArray);
			return;
		}
		this[arr + '$'].next(this[arr]);
	}

	searchClear() {
		this.form.controls.search.setValue('');

		if (this.First) {
			this.groupsQuantities$.next(this.groupsQuantities);
		}

		if (this.Third) {
			this.productsOfGroup$.next(this.productsOfGroup);
		}
	}

	// public ChangeCompany() {

	//   this.Bizoim = []

	//   for (let x = 0; x < this.BizoimCompany.length; x++) {
	//     if (this.BizoimCompany[x].cm === JSON.parse(this.form.controls['Company'].value)) {
	//       this.Bizoim.push(this.BizoimCompany[x])
	//     }
	//   }
	//   // this.refreshSubjects('bizoim')

	// }

	First = true;
	Second = false;
	Third = false;

	// monthPicked(mm, YY, cm) {

	//   this.First = false
	//   this.Second = true

	//   this.loading = true

	//   this._ss.AdminAgentsSalesFourth(mm, YY, this._ss.AgentIdConnected, cm).subscribe(
	//     (res:any) => {

	//       this.monthly = res.recordset

	//       for (let x = 0; x < this.monthly.length; x++) {
	//         this.monthly[x].Client_Name = this.monthly[x].cn
	//         this.monthly[x].ClientId = this.monthly[x].Cl
	//       }
	//       this.monthly$.next(this.monthly)

	//       this.refreshSubjects('month')

	//       this.loading = false

	//     }, err => {
	//       alert("ישנה תקלה בשרת")
	//       history.back()
	//     }
	//   )

	// }

	// refreshSubjects(val:'month'|'bizoim'){

	//   if (val === 'month'){
	//     this.total$.next(this.monthly.reduce((p, c) => p + c.tot, 0))
	//     this.average$.next(this.monthly.reduce((p, c) => p + c.tot, 0) / this.monthly.length)

	//   }

	//   if (val === 'bizoim'){
	//   const biz = this.Bizoim.slice(0, new Date().getMonth()+1)

	//   this.total$.next(biz.reduce((p, c) => p + c.Tot, 0))
	//   this.average$.next(biz.reduce((p, c) => p + c.Tot, 0) / biz.length)
	//   }
	// }

	handleBack() {
		if (this.Second === true) {
			this.First = true;
			this.Second = false;
			// this.refreshSubjects('bizoim')
			return;
		}

		if (this.Third === true) {
			this.Second = true;
			this.Third = false;
			this.chosenMonth = null;
			this.form.controls.search.setValue('');
			return;
		}

		if (this.First === true) {
			history.back();
		}
	}
}
