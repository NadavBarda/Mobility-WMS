import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, distinctUntilChanged, takeUntil, Observable, map, startWith, combineLatest, tap } from 'rxjs';
import { Bizoim, BizoimClient, BizoimClientResponse, BizoimConcentrated } from 'src/app/Interfaces/agent-sales-quantities';
import { SQLError } from 'src/app/Interfaces/SQL-interfaces';
import { visistsPlannedVsUnplannedStatuses, VisitsPlannedVsUnplanned } from 'src/app/Interfaces/SQL-reports-responses';
import { Users } from 'src/app/Interfaces/users';
import { LoadingService } from 'src/app/services/loading.service';
import { ResponseFromExpress, StoreService } from 'src/app/services/store.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { environment } from 'src/environments/environment';
import { parseISO, isSameDay } from 'date-fns';
import { PlannedVsUnplannedStatistics, VisitsService } from 'src/app/services/visits.service';

@Component({
	selector: 'app-planned-vs-unplanned',
	templateUrl: './planned-vs-unplanned.component.html',
	styleUrls: ['./planned-vs-unplanned.component.scss'],
})
export class PlannedVsUnplannedComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		public router: Router,
		public _fb: FormBuilder,
		private _date: DateAdapter<any, 'he-IL'>,
		private _util: UtilService,
		public _loading: LoadingService,
		public _visits: VisitsService,
	) {}

	dates = {
		min: (() => {
			const d = new Date();
			d.setFullYear(d.getFullYear() - 3);
			return d;
		})(),
		max: new Date(),
	};

	mustPickDatePopup = !this._visits.scrollYPosition$.value && !this._visits.visitsPerAgentStatistics$.value.length;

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

	mode$ = new BehaviorSubject<'First'>('First');
	isFirstPage$ = this.mode$.pipe(map(page => page === 'First'));
	// isSecondPage$ = this.mode$.pipe(map(page => page === 'Second'));

	todayCutDate = Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-');

	visitsDisplay$: Observable<PlannedVsUnplannedStatistics[]>;

	agentsToGet = [];

	totalSum$: Observable<number>;
	totalAverage$: Observable<number>;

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
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();

		this._loading.changeLoadingStatuses({ isLoading: false });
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
			this._visits.visitsPerAgentStatistics$.next(statistics);
		}

		// this.loadingMainQuery = false;

		// this._visits.plannedVsUnplannedForm.controls.agentSearch.setValue(this._visits.plannedVsUnplannedForm.controls.agentSearch.value);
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

						this._visits.allVisits = res.recordset;
						this._visits.visits$.next(res.recordset);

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
		let { from, to } = this._visits.plannedVsUnplannedForm.value;

		if (val === 'month') {
			if (typeof from === 'string') from = new Date(from);
			from.setMonth(from.getMonth() - 1);
		} else {
			if (typeof from === 'string') from = new Date(from);
			from.setFullYear(from.getFullYear() - 1);
		}

		this._visits.plannedVsUnplannedForm.patchValue({ from, to });

		// this.handleFormSubmit();
	}

	SearchClear() {
		this._visits.plannedVsUnplannedForm.controls.agentSearch.reset();
	}

	public ChangeCompany() {}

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

				this.AgentArray = res.recordset.sort((a, b) => +a.AgentID - +b.AgentID);
				this.loadingAgents = false;

				if (this._visits.visitsPerAgentStatistics$.value.length && this._visits.scrollYPosition$.value) {
					scrollBy({ top: this._visits.scrollYPosition$.value, behavior: this._visits.scrollYPosition$.value < 420 ? 'smooth' : 'auto' });
					this._visits.scrollYPosition$.next(0);
				}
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

		if (this._visits.plannedVsUnplannedForm.controls.agentSearch.value) {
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
		const searchValue$ = this._visits.plannedVsUnplannedForm.controls.agentSearch.valueChanges.pipe(startWith(''));

		this.visitsDisplay$ = combineLatest([this._visits.visitsPerAgentStatistics$, searchValue$]).pipe(
			map(([allVisits, searchValue]: [PlannedVsUnplannedStatistics[], string]) => {
				let filteredVisits: PlannedVsUnplannedStatistics[] = [...allVisits];
				const stringSearchArray: any[] = [];

				if (searchValue) {
					const splitValue = searchValue.toLowerCase().split(' ');

					for (let i = 0; i < filteredVisits.length; i++) {
						let counter = 0;

						const { agent } = filteredVisits[i];

						const agentWithoutSpaces = ((agent || '') + (this._visits.namesRecord[agent] || '')).replace(/\s/g, '').toLowerCase(),
							allStrings = typeof agentWithoutSpaces === 'string';

						// V8 optimizes this if statement, maybe
						if (allStrings) {
							for (let j = 0; j < splitValue.length; j++) {
								if (agentWithoutSpaces && agentWithoutSpaces.indexOf(splitValue[j]) > -1) {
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

				return filteredVisits;
			}),
		);

		this.totalSum$ = this.visitsDisplay$.pipe(
			map(visits => visits.reduce((a, b) => a + b.totalSum, 0)),
			startWith(0),
		);
		this.totalAverage$ = combineLatest([this.visitsDisplay$.pipe(startWith<PlannedVsUnplannedStatistics[]>([])), this.totalSum$.pipe(startWith(0))]).pipe(
			map(([allVisits, totalSum]) => totalSum / (allVisits.length / visistsPlannedVsUnplannedStatuses.length) || 0),
		);
	}

	async buildPlannedVsUnplannedStatistics() {
		return new Promise<PlannedVsUnplannedStatistics[]>(resolve => {
			const { agents: agentsValue, from: dateFromValue, to: dateToValue } = this._visits.plannedVsUnplannedForm.value;

			const translatedDateFromValue: Date =
				typeof dateFromValue === 'string' ? this._util.translateDateForServer(dateFromValue) : this._util.translateDateForServer(dateFromValue.toISOString().slice(0, 10));
			const translatedDateToValue: Date =
				typeof dateToValue === 'string' ? this._util.translateDateForServer(dateToValue) : this._util.translateDateForServer(dateToValue.toISOString().slice(0, 10));

			const record: Record<string, Record<typeof visistsPlannedVsUnplannedStatuses[number], { totalOf: number; totalSum: number }>> = {};
			const namesRecord: Record<string, string> = {};
			for (const visit of this._visits.visits$.value) {
				if (!record[visit.OwnerAgentID]) {
					if (agentsValue.length && !agentsValue.includes(visit.OwnerAgentID)) {
						continue;
					}
					record[visit.OwnerAgentID] = {} as Record<any, any>;
					for (const status of visistsPlannedVsUnplannedStatuses) {
						record[visit.OwnerAgentID][status] = { totalOf: 0, totalSum: 0 };
					}
				}

				namesRecord[visit.OwnerAgentID] = visit.AgentName;

				if (translatedDateFromValue.getTime() > new Date(visit.docdate).getTime() || translatedDateToValue.getTime() + Time.hour * 24 < new Date(visit.docdate).getTime()) {
					continue;
				}

				record[visit.OwnerAgentID][visit.IfNotPlaned].totalOf++;
				record[visit.OwnerAgentID][visit.IfNotPlaned].totalSum += +visit.TeudaTotalSumBeforeVat;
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

			this._visits.namesRecord = namesRecord;
			resolve(flattened);
		});
	}

	handleTableRowClick(line: PlannedVsUnplannedStatistics) {
		console.log(line);

		const { agent, status } = line;
		const { from: dateFromValue, to: dateToValue } = this._visits.plannedVsUnplannedForm.value;

		const from: Date = typeof dateFromValue === 'string' ? this._util.translateDateForServer(dateFromValue) : this._util.translateDateForServer(dateFromValue.toISOString().slice(0, 10));
		const to: Date = typeof dateToValue === 'string' ? this._util.translateDateForServer(dateToValue) : this._util.translateDateForServer(dateToValue.toISOString().slice(0, 10));

		this._visits.chosenLineToView$.next({ agent, status, from, to });

		const filtered = this._visits.allVisits.filter(
			visit =>
				visit.OwnerAgentID === agent && visit.IfNotPlaned === status && from.getTime() < new Date(visit.docdate).getTime() && to.getTime() + Time.hour * 24 > new Date(visit.docdate).getTime(),
		);

		this._visits.visits$.next(filtered);

		console.log(scrollY);

		this._visits.scrollYPosition$.next(scrollY);

		this.router.navigate(['admin-bizoa-azmanot', 'planned-vs-unplanned']);
	}
}
