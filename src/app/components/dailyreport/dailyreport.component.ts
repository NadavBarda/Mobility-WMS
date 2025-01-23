import { Component, inject, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CompaniesResponse } from 'src/app/Interfaces/companies';
import { StorageService } from 'src/app/services/storage.service';
import { UserService } from 'src/app/services/user.service';

@Component({
	selector: 'app-dailyreport',
	templateUrl: './dailyreport.component.html',
	styleUrls: ['./dailyreport.component.scss'],
})
export class DailyreportComponent implements OnInit {
	_ss = inject(StoreService);
	private router = inject(Router);
	private fb = inject(FormBuilder);
	constructor(private _user: UserService, private _storage: StorageService) {}

	public form = this.fb.group({
		Date: ['', Validators.required],
	});
	public Teudot;
	public Loading = true;
	public TeudotDetailsEach = [];
	public UpdateSystem = false;
	public DateUpdate = new Date();
	public Today;

	allDoctypeNames = this._ss.allDoctypeNames;
	doctypeNamesShrinked = [];

	public TotalDay = 0;

	public Loading1 = false;
	Intl = Intl;
	date = Date;

	Admin = this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false });

	isMultiCompany: boolean = false;

	docTypes = [];
	companies: CompaniesResponse[] = [];

	docTypeControl = this.fb.control('');
	companyControl = this.fb.control('');

	canSeePrice = true;

	async ngOnInit() {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (this._storage.doesKeyExistInStorage('CustomerInformation')) {
				this._ss.CustomerInformation = this._storage.getAndParseCustomerInformation();
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (this.Admin && this.Admin.includes('b2b') && this._ss.CustomerInformation.B2BCanSeePrices === '1') {
			this.canSeePrice = false;
		}

		this._ss.CompanyNumForDuplicate = null;

		window.scrollTo(0, 0);

		this._ss.Betipul = 0;
		this._ss.TeudotDetailsEach = [];

		const result = this._user.updateUserAndRouteIfNotLoggedIn();
		if (!result) return;

		const doctypes = await this._storage.getAndParseFromStorage('AllDocTypesSave');

		if (!this.allDoctypeNames && doctypes) {
			this.allDoctypeNames = this._ss.allDoctypeNames = doctypes;
		}

		const teudaNames = new Set<string>();

		let len = 0;

		const doctypesAvailable = !!this.allDoctypeNames;

		if (doctypesAvailable) {
			for (const name of this.allDoctypeNames) {
				teudaNames.add(name.DocName);

				if (teudaNames.size > len) {
					this.doctypeNamesShrinked.push({ DocName: name.DocName, DocType: name.DocType });
					len++;
				}
			}
		}

		if (this._ss.Teudot === null) {
			this._ss.GetAllOrdersOneAgent().subscribe(async (res: any) => {
				this._ss.AllTeudotAgent = this.Today = res.recordset.filter(res => res.Status !== 9);

				this._ss.Teudot = this.Teudot = [];

				const doctypes = this.doctypeNamesShrinked.map(dc => dc.DocType);

				const docTypes = new Set<string>();

				for (let x = 0; x < this.Today.length; x++) {
					if (!this.isMultiCompany) {
						this.isMultiCompany = this.Today[x].Company !== 1;
					}

					if (doctypesAvailable && doctypes.includes(this.Today[x].TeudaType)) {
						this.Today[x].Docname = this.doctypeNamesShrinked.find(nm => this.Today[x].TeudaType === nm.DocType).DocName;
					}
					if (this.Today[x].TeudaDate.toString().slice(0, 10) === this.DateUpdate.toISOString().toString().slice(0, 10)) {
						this.Teudot.push(this.Today[x]);
						docTypes.add(this.Today[x].TeudaType);
					}
				}

				await new Promise<void>(resolve => {
					if (!this.isMultiCompany) {
						resolve();
					}
					if (this._storage.doesKeyExistInStorage('ShowCompanys')) {
						this.companies = this._storage.getAndParseFromLocalstorage('ShowCompanys');
						resolve();
					} else {
						this._ss.GetComppanys().subscribe((res: any) => {
							if (res.recordset && res.recordset.length > 0) {
								this._storage.handleStoreLocalStorageByKey({ key: 'ShowCompanys', data: res.recordset, stringify: true });
								resolve();
							}
						});
					}
				});

				console.log(this.companies);

				if (this.companies.length) {
					for (let i = 0; i < this._ss.AllTeudotAgent.length; i++) {
						const element = this._ss.AllTeudotAgent[i];
						const company = this.companies.find(cm => cm.Company === element.Company);
						if (company) {
							element.CompanyName = company.CompanyName;
						}
					}
				}

				for (let x = 0; x < this.Teudot.length; x++) {
					this.TotalDay += this.Teudot[x].TeudaTotalSum;
				}

				this.Loading = false;
			});
		} else {
			this.Today = this._ss.AllTeudotAgent;
			this.Teudot = this._ss.Teudot;
			this.Loading = false;
			for (let x = 0; x < this.Teudot.length; x++) {
				this.TotalDay += this.Teudot[x].TeudaTotalSum;
				if (!this.isMultiCompany) {
					this.isMultiCompany = this.Teudot[x].Company !== 1;
				}
			}
		}
	}
	public Changedatatest;
	public MoveToTeudaEach(TeudaNum, Status, Company) {
		this.Loading = true;

		this._ss.CompanyNumForDuplicate = Company;

		if (Status === 0) {
			this._ss.Betipul = 1;
		} else {
			this._ss.Betipul = 0;
		}

		this._ss.GetTeudotEach(TeudaNum).subscribe(
			(res: any) => {
				this.Changedatatest = res;
				this.Changedatatest = this.Changedatatest.recordset;

				this.Changedatatest = JSON.parse(this.Changedatatest[0].DATAString);
				this._ss.TeudotDetailsEach = this.Changedatatest.map(cds => ({ ...cds, TeudaDate: res.recordset[0].TeudaDate }));

				console.log(this.Changedatatest);

				setTimeout(() => {
					this.router.navigate(['daily-report-each']);
				}, 100);
			},
			err => {
				alert('שגיאת שרת');
				this.Loading = false;
			},
		);
	}

	filterByDocType(doctype) {
		this.form.controls.Date.setValue('');
		this.companyControl.reset();

		this.Teudot = this.Today.filter(td => td.TeudaType === +doctype.target.value);

		this.TotalDay = this.Teudot.reduce((prev, curr) => prev + +curr.TeudaTotalSum, 0);
	}

	filterByCompany(company) {
		this.form.controls.Date.setValue('');
		this.docTypeControl.reset();

		this.Teudot = this.Today.filter(td => td.Company === +company.target.value);

		this.TotalDay = this.Teudot.reduce((prev, curr) => prev + +curr.TeudaTotalSum, 0);
	}

	public BackToHome() {
		this.router.navigate(['home']);
	}

	public Refresh() {
		this._ss.TeudotDetails = null;
		this._ss.Teudot = null;
		window.location.reload();
	}

	public AskRefresh() {
		this.UpdateSystem = true;
	}

	public NoUpdate() {
		this.UpdateSystem = false;
	}

	public DateChange() {
		this.Teudot = [];
		this.TotalDay = 0;

		for (let x = 0; x < this.Today.length; x++) {
			if (this.Today[x].TeudaDate.toString().slice(0, 10) === this.form.controls.Date.value) {
				this.Teudot.push(this.Today[x]);
			}
			this._ss.Teudot = this.Teudot;
		}

		for (let x = 0; x < this.Teudot.length; x++) {
			this.TotalDay += this.Teudot[x].TeudaTotalSum;
		}

		this.docTypeControl.reset();
		this.companyControl.reset();
	}
}
