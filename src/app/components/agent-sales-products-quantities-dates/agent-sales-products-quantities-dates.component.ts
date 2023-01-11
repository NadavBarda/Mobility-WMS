import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject } from 'rxjs';
import { SQLError } from 'src/app/Interfaces/sqlerror';
import { ResponseFromExpress, StoreService } from 'src/app/services/store.service';

type Bizoim = {
  ProductId: string;
  Product_Name: string;
  totqty: number;
  totsum: number;
}

@Component({
	selector: 'app-agent-sales-products-quantities-dates',
	templateUrl: './agent-sales-products-quantities-dates.component.html',
	styleUrls: ['./agent-sales-products-quantities-dates.component.scss'],
})
export class AgentSalesProductsQuantitiesDatesComponent implements OnInit {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) {}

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
		from: [new Date(), Validators.required],
		to: [new Date(), Validators.required],
	});

	mustPickDatePopup = true;

	AllProducts;
	AllProductsSearch;
	Bizoim:Bizoim[] = [];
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

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			this.router.navigate(['login']);
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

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

	public AH = false;
	public TYA = false;
	public lYA = false;

	handleClosePopup() {
		history.back();
	}

	handleFormSubmit() {
		const { from, to } = this.form.value;

		this._ss.getAgentSalesProductsQuantitiesDates(from, to, this._ss.AgentIdConnected).subscribe({ next: (res:ResponseFromExpress<Bizoim> | SQLError) => {



      if (res === 'ConnectionError' || res === 'RequestError' ) {
        alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר')
        this.history.back();
        return
      }

      this.Bizoim = res.recordset;

      this.Bizoim$.next(this.Bizoim);

      this.mustPickDatePopup = false;

      this.refreshSubjects();
    } });
	}

	// public SortAhoz() {
	// 	if (this.AH === false) {
	// 		this.Bizoim.sort(function (a, b) {
	// 			return b.Ahuz - a.Ahuz;
	// 		});

	// 		this.AH = true;
	// 	} else {
	// 		this.Bizoim.sort(function (a, b) {
	// 			return a.Ahuz - b.Ahuz;
	// 		});

	// 		this.AH = false;
	// 	}
	// }

	// public SortThisYear() {
	// 	if (this.TYA === false) {
	// 		this.Bizoim.sort(function (a, b) {
	// 			return b.Tot - a.Tot;
	// 		});

	// 		this.TYA = true;
	// 	} else {
	// 		this.Bizoim.sort(function (a, b) {
	// 			return a.Tot - b.Tot;
	// 		});

	// 		this.TYA = false;
	// 	}
	// }

	// public SortLastYear() {
	// 	if (this.lYA === false) {
	// 		this.Bizoim.sort(function (a, b) {
	// 			return b.Ltot - a.Ltot;
	// 		});

	// 		this.lYA = true;
	// 	} else {
	// 		this.Bizoim.sort(function (a, b) {
	// 			return a.Ltot - b.Ltot;
	// 		});

	// 		this.lYA = false;
	// 	}
	// }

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
}
