import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, distinctUntilChanged, takeUntil, Observable, map, startWith, combineLatest } from 'rxjs';
import { Bizoim, BizoimClient, BizoimClientResponse, BizoimConcentrated } from 'src/app/Interfaces/agent-sales-quantities';
import { SQLError } from 'src/app/Interfaces/SQL-interfaces';
import { visistsPlannedVsUnplannedStatuses, VisitsPlannedVsUnplanned } from 'src/app/Interfaces/SQL-reports-responses';
import { Users } from 'src/app/Interfaces/users';
import { ResponseFromExpress, StoreService } from 'src/app/services/store.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { environment } from 'src/environments/environment';

type PlannedVsUnplannedStatistics = {
	agent: string;
	status: typeof visistsPlannedVsUnplannedStatuses[number];
	totalOf: number;
	totalSum: number;
};

@Component({
	selector: 'app-planned-vs-unplanned',
	templateUrl: './planned-vs-unplanned.component.html',
	styleUrls: ['./planned-vs-unplanned.component.scss'],
})
export class PlannedVsUnplannedComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private _date: DateAdapter<any, 'he-IL'>, private _util: UtilService) {}

	dates = {
		min: (() => {
			const d = new Date();
			d.setFullYear(d.getFullYear() - 3);
			return d;
		})(),
		max: new Date(),
	};

	form = this._fb.nonNullable.group({
		Search: [''],
		from: [new Date(), Validators.required],
		to: [new Date(), Validators.required],
		Agent: [<string[]>[]],
	});

	mustPickDatePopup = true;

	toogleInputNew = false;
	ShowCompanys = null;
	HasMultipleCompanys;
	reportSearch = null;
	history = history;

	destroy$ = new Subject<void>();

	bizoimTotalQuantity$ = new BehaviorSubject<number>(0);
	bizoimTotalSum$ = new BehaviorSubject<number>(0);
	bizoimAverageSum$ = new BehaviorSubject<number>(0);

	loadingMainQuery = false;

	windowWidth: number;

	isAdmin = location.pathname.includes('admin');

	AgentArray = [];

	loadingAgents = false;

	hasGetAgentSalesNextQuery = false;

	mode$ = new BehaviorSubject<'First' | 'Second'>('First');
	isFirstPage$ = this.mode$.pipe(map(page => page === 'First'));
	isSecondPage$ = this.mode$.pipe(map(page => page === 'Second'));

	todayCutDate = Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-');

	visits: VisitsPlannedVsUnplanned[] = [];
	visits$ = new BehaviorSubject<VisitsPlannedVsUnplanned[]>([]);
	visitsDisplay$: Observable<VisitsPlannedVsUnplanned[]>;

	visitsPerAgentStatistics$ = new BehaviorSubject<PlannedVsUnplannedStatistics[]>([]);

	agentsToGet = [];

	maxLengthToSlice = environment.production ? 0 : 1000;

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

			this.getAgents();
		}

		window.scrollTo(0, 0);

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.setupPlannedVsUnplannedInteractivity();

		this.form.controls['Search'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
			if (val) {
				const splitValue = val.split(' ').map(v => v.toLowerCase());
				const arr = [];

				// for (let i = 0; i < this.Bizoim.length; i++) {
				let counter = 0;

				// const { ProductId, Product_Name } = this.Bizoim[i];

				// const ProductIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
				// 	Product_NameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
				// 	allStrings = typeof ProductIdWithoutSpaces === 'string' && typeof Product_NameWithoutSpaces === 'string';

				// V8 optimizes this if statement, maybe
				// if (allStrings) {
				// 	for (let j = 0; j < splitValue.length; j++) {
				// 		if ((ProductIdWithoutSpaces && ProductIdWithoutSpaces.indexOf(splitValue[j]) > -1) || (Product_NameWithoutSpaces && Product_NameWithoutSpaces.indexOf(splitValue[j]) > -1)) {
				// 			counter++;
				// 		}
				// 	}
				// }

				if (counter === splitValue.length) {
					// arr.push(this.Bizoim[i]);
				}
				// }

				// const

				// this.Bizoim$.next(arr);
				// this.refreshSubjects('Bizoim');
				return;
			}

			// this.Bizoim$.next(this.Bizoim);
			// this.refreshSubjects('Bizoim');
		});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleClosePopup() {
		this.mustPickDatePopup = false;
	}

	async handleFormSubmit() {
		this.mustPickDatePopup = false;

		// let { from, to, Agent } = this.form.value;

		// let toAdd = [];

		// if (!this.isAdmin) {
		// 	toAdd.push(this._ss.AgentIdConnected);
		// }

		// if (this.isAdmin && Agent && Agent.length) {
		// 	toAdd = [Agent, true];
		// }

		// from = new Date(Intl.DateTimeFormat('en-il', {}).format(new Date(+from)).split('/').reverse().join('/'));
		// to = new Date(Intl.DateTimeFormat('en-il', {}).format(new Date(+to)).split('/').reverse().join('/'));

		// from = this._util.translateDateForServer(from);
		// to = this._util.translateDateForServer(to);

		// if (from.getTime() === to.getTime()) {
		// to.setHours(24 - new Date().getTimezoneOffset() / 60);
		// }

		await this.getPlannedVsUnplannedVisits();

		const statistics = await this.buildPlannedVsUnplannedStatistics();

		if (statistics) {
			this.visitsPerAgentStatistics$.next(statistics);
		}

		// this.loadingMainQuery = false;

		this.form.controls.Search.setValue(this.form.controls.Search.value);
	}

	handleError() {
		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		this.history.back();
		return;
	}

	async getPlannedVsUnplannedVisits() {
		return new Promise<void>(resolve => {
			this._ss
				.getPlannedVsUnplannedReport()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string' || !res.recordset?.length) {
							alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
							return history.back();
						}

						// this.AdminSeeAgentsMain = this.AdminSeeAgents;

						const companiesSet: Set<number> = new Set();
						const datesSet: Set<string> = new Set();

						for (let x = 0; x < res.recordset.length; x++) {
							const visit = res.recordset[x];
							companiesSet.add(visit.company);

							const fixedDate = new Date(new Date(visit.docdate).getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

							datesSet.add(fixedDate.toISOString().slice(0, 10));
						}

						this.visits = res.recordset;
						this.visits$.next(this.visits);

						return resolve();

						// this.datesFilter = [...datesSet];

						// this.shouldShowCompanies = [...companiesSet].length;

						// if (this.goToDateOfAgent.agent && this.goToDateOfAgent.date) {
						// 	const ag = this.AdminSeeAgentsMain.find(am => am.ag === this.goToDateOfAgent.agent);
						// 	this.ChooseDate();
						// 	this.GetSpecificAgentAndDay(this.goToDateOfAgent.agent, ag.agn, new Date(this.goToDateOfAgent.date).toISOString(), 1);
						// }
					},
					error: err => {
						alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
						history.back();
					},
				});
		});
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
		// this.Bizoim$.next(this.Bizoim);
		// this.refreshSubjects('Bizoim');
	}

	public ChangeCompany() {
		// this.Bizoim = [];
		// for (let x = 0; x < this.BizoimCompany.length; x++) {
		// 	if (this.BizoimCompany[x].COMPANY === JSON.parse(this.form.controls['Company'].value)) {
		// 		this.Bizoim.push(this.BizoimCompany[x]);
		// 	}
		// }
	}

	compareProductWithClients(productid: string) {
		if (!this.hasGetAgentSalesNextQuery) return;

		this.loadingMainQuery = true;

		const { from, to, Agent } = this.form.value;

		let toAdd = [];

		if (!this.isAdmin) {
			toAdd.push(this._ss.AgentIdConnected);
		}

		if (this.isAdmin && Agent && Agent.length) {
			toAdd = [Agent, true];
		}

		// this._ss.getAgentSalesProductsQuantitiesDatesSpecificProduct(productid, from, to, ...toAdd).subscribe({
		// 	next: res => {
		// 		if (res === 'ConnectionError' || res === 'RequestError') {
		// 			console.log('Error:', res);
		// 			return;
		// 		}

		// 		this.BizoimClients = res.recordset;

		// 		console.log(this.BizoimClients);

		// 		this.BizoimClients$.next(res.recordset.map(rcd => ({ Client_Name: rcd.Client_Name, ClientId: rcd.ClientId, totqty: rcd.DocQuantity || rcd.totqty, totsum: rcd.DocPrice || rcd.totsum })));
		// 		this.Second = true;
		// 		this.First = false;

		// 		this.refreshSubjects('BizoimClients');

		// 		this.loadingMainQuery = false;
		// 	},
		// 	error: err => {},
		// });
	}

	getTeudotOfClient(ClientId: string) {}

	async getAgents(): Promise<void> {
		if (this._ss.CustomerInformation.Submanagers === '1') {
			this.agentsToGet = await this.getSubmanagerAgentsFirst();
		}

		this.getAgentUsers();
	}

	async getSubmanagerAgentsFirst(): Promise<string[]> {
		return await new Promise(resolve => {
			if (!this._ss.agentsOfSubmanager.length) {
				this._ss.getAdminAgents().subscribe({
					next: res => {
						if (typeof res === 'string') {
							alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
							resolve([]);
							history.back();
							return;
						}

						const agents = res.recordset.map(obj => obj.Agent);
						agents.push(this._ss.AgentIdConnected);
						this._ss.agentsOfSubmanager = agents;

						return resolve(agents);
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				resolve(this._ss.agentsOfSubmanager);
			}
		});
	}

	getAgentUsers() {
		this._ss.GetAllAgents(this.agentsToGet).subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
					history.back();
					return;
				}

				this.AgentArray = res.recordset;
				this.loadingAgents = false;
			},
			error: err => {
				alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
				history.back();
			},
		});
	}

	refreshSubjects(val: 'plannedVsUnplanned') {}

	sortArr = [false, false, false, false];

	sort(valueToSortBy: string, arrayToSort: string) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		let bool: boolean, i: number;

		let arrOverride: Bizoim[] | BizoimClient[];

		if (this.form.controls.Search.value) {
			// if (this.First) arrOverride = this.Bizoim$.getValue();
			// if (this.Second) arrOverride = this.BizoimClients$.getValue();
		}

		switch (valueToSortBy) {
			case 'ProductId':
			case 'ClientId':
				i = 0;
				break;
			case 'Product_Name':
			case 'Client_Name':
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

		const finalArr = arrOverride || this[arrayToSort];

		if (bool) {
			finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(b[String(valueToSortBy)], a[String(valueToSortBy)]));
		} else {
			finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(a[String(valueToSortBy)], b[String(valueToSortBy)]));
		}

		this.sortArr[i] = !bool;
	}

	setupPlannedVsUnplannedInteractivity() {
		const searchValue$ = this.form.controls.Search.valueChanges.pipe(startWith(''));
		const agentsValue$ = this.form.controls.Agent.valueChanges.pipe(startWith([]));
		const dateFromValue$ = this.form.controls.from.valueChanges.pipe(
			startWith(Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-')),
		);
		const dateToValue$ = this.form.controls.to.valueChanges.pipe(
			startWith(Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-')),
		);

		this.visitsDisplay$ = combineLatest([this.visits$, searchValue$, agentsValue$, dateFromValue$, dateToValue$]).pipe(
			map(([allVisits, searchValue, agentsValue, dateFromValue, dateToValue]: [VisitsPlannedVsUnplanned[], string, string[], string | Date, string | Date]) => {
				let filteredVisits: VisitsPlannedVsUnplanned[] = [...allVisits.slice(0, this.maxLengthToSlice)];
				const stringSearchArray: any[] = [];

				if (searchValue) {
					const splitValue = searchValue.split(' ');

					for (let i = 0; i < filteredVisits.length; i++) {
						let counter = 0;

						const { ClientID, clientname } = filteredVisits[i];

						const clientIDWithoutSpaces = (clientname || '').replace(/\s/g, '').toLowerCase(),
							clientNameWithoutSpaces = (ClientID || '').replace(/\s/g, '').toLowerCase(),
							allStrings = typeof clientIDWithoutSpaces === 'string' && typeof clientNameWithoutSpaces === 'string';

						// V8 optimizes this if statement, maybe
						if (allStrings) {
							for (let j = 0; j < splitValue.length; j++) {
								if ((clientIDWithoutSpaces && clientIDWithoutSpaces.indexOf(splitValue[j]) > -1) || (clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1)) {
									counter++;
								}
							}

							if (counter >= splitValue.length) {
								stringSearchArray.push(filteredVisits[i]);
							}
						}
					}

					filteredVisits = stringSearchArray;
				}

				// if (dateValue) {
				// 	if (typeof dateValue === 'string') {
				// 		return (filteredVisits = filteredVisits.filter(visit => new Date(visit.docdate).toISOString().slice(0, 10) === this.todayCutDate));
				// 	}
				// 	let fixedDate = new Date(dateValue.getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

				// 	filteredVisits = filteredVisits.filter(visit => new Date(visit.docdate).toISOString().slice(0, 10) === fixedDate.toISOString().slice(0, 10));
				// }

				return filteredVisits;
			}),
		);

		// this.totalSum$ = this.visitsDisplay$.pipe(map(visits => visits.reduce((a, b) => a + b.TeudaTotalSumBeforeVat, 0)));
	}

	async buildPlannedVsUnplannedStatistics() {
		return new Promise<PlannedVsUnplannedStatistics[]>(resolve => {
			const record: Record<string, Record<typeof visistsPlannedVsUnplannedStatuses[number], { totalOf: number; totalSum: number }>> = {};
      const namesRecord: Record<string,string> = {}
			for (const visit of this.visits$.value) {
				if (!record[visit.OwnerAgentID]) {
					record[visit.OwnerAgentID] = {} as Record<any, any>;
					for (const status of visistsPlannedVsUnplannedStatuses) {
						record[visit.OwnerAgentID][status] = { totalOf: 0, totalSum: 0 };
					}
				}

        namesRecord[visit.OwnerAgentID] = visit.AgentName;

				const existingRecord = record[visit.OwnerAgentID][visit.IfNotPlaned];

				record[visit.OwnerAgentID][visit.IfNotPlaned] = {
					...record[visit.OwnerAgentID][visit.IfNotPlaned],
					totalOf: existingRecord.totalOf + 1,
					totalSum: existingRecord.totalSum + +visit.TeudaTotalSumBeforeVat,
				};
			}

			const flattened: PlannedVsUnplannedStatistics[] = [];

			for (const [agent, innerRecords] of Object.entries(record)) {
				for (const status in innerRecords) {
					const { totalOf, totalSum } = innerRecords[status];
					flattened.push({
						agent,
						status: status as typeof visistsPlannedVsUnplannedStatuses[number],
						totalOf,
						totalSum,
					});
				}
			}

			console.log(flattened);
			resolve(flattened);
		});
	}
}
