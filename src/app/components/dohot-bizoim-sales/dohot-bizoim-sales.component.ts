import { AfterViewInit, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { BehaviorSubject, combineLatest, filter, map, Observable, startWith, Subject, take, takeUntil } from 'rxjs';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { Users } from 'src/app/Interfaces/users';
import { UtilService } from 'src/app/services/util.service';
import { Time } from 'src/app/Utility/constants';
import { AgentPerDay, AgentPerDayWithSingleDay, TeudotHistoryResponse, TotalAgentPerDay, VisitsPlannedVsUnplanned } from 'src/app/Interfaces/SQL-reports-responses';
import { environment } from 'src/environments/environment';
import { LoadingService } from 'src/app/services/loading.service';
import { VisitsService } from 'src/app/services/visits.service';
import { formatNumberToMaxPrecision, normalizeNumberToFormattedString, sumOfKeyInData } from 'src/app/Utility/functions';
import { translateDateForSQLServer } from 'src/app/Utility/date_functions/SQL_ISO_adapter';
import { ColumnDefinition } from 'tabulator-tables';

@Component({
	selector: 'app-dohot-bizoim-sales',
	templateUrl: './dohot-bizoim-sales.component.html',
	styleUrls: ['./dohot-bizoim-sales.component.scss'],
})
export class DohotBizoimSalesComponent implements OnInit, OnDestroy, AfterViewInit {
	_ss = inject(StoreService);
	router = inject(Router);
	_util = inject(UtilService);
	_visits = inject(VisitsService);
	private fb = inject(FormBuilder);
	private acr = inject(ActivatedRoute);
	private _loading = inject(LoadingService);

	constructor() {}

	AgentPerDate: AgentPerDay[];
	AgentPerDateOne: AgentPerDayWithSingleDay[];
	AdminSeeAgents: TotalAgentPerDay[];
	AdminSeeAgentsMain: TotalAgentPerDay[];

	agents = new FormControl<{ AgentID: string; UserName: string }[]>([]);
	companyControl = new FormControl<number>(0);

	form = this.fb.nonNullable.group({
		Date: [Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-')],
		ClientSearch: ['', Validators.required],
		agents: this.agents,
		from: [new Date(), Validators.required],
		to: [new Date(), Validators.required],
	});

	TodayDate = new Date();

	shouldShowCompanies = 0;

	agentsToGet = [];

	datesFilter = [new Date().toISOString().slice(0, 10)];

	dateFilterFunction = (date: Date): boolean => {
		const dates = this.datesFilter;

		return date ? dates.includes(date.toISOString().slice(0, 10)) : false;
	};

	destroy$ = new Subject<void>();

	goToDateOfAgent: { agent?: string; date?: string } = {};

	pageMode$ = new BehaviorSubject<'daily-sales' | 'planned-vs-unplanned'>('daily-sales');

	title$: Observable<string>;
	showSearch$: Observable<boolean>;
	totalSum$ = new BehaviorSubject(0);
	totalSumDisplay$: Observable<number> = this.totalSum$.asObservable();

	agentAndDaySelected$ = new BehaviorSubject<{ AgentID: string; UserName: string; dateString: string; company: number } | null>(null);

	currentlyViewedAgent = '';
	currentlyViewedClientTeuda = '';

	checkedArray = [];
	checkedArray$ = new BehaviorSubject(sumOfKeyInData({ data: this.checkedArray, keyToSum: 'COD' }));

	todayCutDate = Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-');

	isVisitsPlannedVsUnplanned = location.pathname.includes('planned-vs-unplanned');
	visits: VisitsPlannedVsUnplanned[] = [];
	visits$ = new BehaviorSubject<VisitsPlannedVsUnplanned[]>([]);
	visitsDisplay$ = this.visits$.pipe(map(visits => visits.filter(visit => new Date(visit.docdate).toISOString().slice(0, 10) === this.todayCutDate)));

	maxVisitsLength = environment.production ? 0 : 0;

	showDateSelection$ = this._visits.isViewingSpecificAgentAndStatus$.pipe(map(isViewing => !isViewing));

	public AllClients = [];

	public AllClientsSearch: (TeudotHistoryResponse & { ClientId?: string })[];

	tableHeight = '50vh';

	tabulatorColumns: (Partial<ColumnDefinition> & { title: string; field: keyof TeudotHistoryResponse })[] = [
		{ title: 'תאריך', field: 'DocCreateDate' },
		{ title: 'סוכן', field: 'AgentId' },
		{
			title: 'סכום כולל',
			field: 'DocTotalSum',
			formatter(cell, formatterParams, onRendered) {
				// return formatNumberToMaxPrecision(cell.getValue(), 2);
				return normalizeNumberToFormattedString(cell.getValue(), { useGrouping: true });
			},
			bottomCalc: 'sum',
			bottomCalcFormatter(cell, formatterParams, onRendered) {
				return normalizeNumberToFormattedString(cell.getValue(), { useGrouping: true });
			},
		},
		{ title: 'חברה', field: 'Company' },
	];

	ngOnInit(): void {
		if (this.isVisitsPlannedVsUnplanned) {
			this.pageMode$.next('planned-vs-unplanned');
		}

		this.acr.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
			for (const key in params) {
				if (Object.prototype.hasOwnProperty.call(params, key)) {
					this.goToDateOfAgent[key] = params[key];
				}
			}

			this.form.controls.Date.setValue(this.goToDateOfAgent.date);
		});

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		const username = localStorage.getItem('UserName');
		const agentid = localStorage.getItem('AgentId');

		if (!username || !agentid) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (this.isVisitsPlannedVsUnplanned) {
			if (this._visits.chosenLineToView$.value) {
				return;
			}
			this.getPlannedVsUnplannedVisits();
			return;
		}

		if (this._ss.CustomerInformation.Submanagers == '1') {
			if (!this._ss.agentsOfSubmanager.length) {
				this._ss
					.getAdminAgents()
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res == 'string') {
								alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
								return;
							}

							this.agentsToGet = res.recordset.map(obj => obj.Agent);
							this.agentsToGet.push(this._ss.AgentIdConnected);

							this.getAllTeudot();
						},
						error: err => {
							alert('שגיאת שרת');
						},
					});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getAllTeudot();
			}
		} else {
			this.getAllTeudot();
		}
	}

	ngAfterViewInit(): void {
		this.calculateTableHeight();
	}

	ngOnDestroy(): void {
		this._loading.changeLoadingStatuses({ isLoading: false });
		this._visits.resetChosenLineState();
		this.destroy$.next();
		this.destroy$.complete();
	}

	public ChooseDate() {
		if (this.pageMode$.value === 'planned-vs-unplanned' || this.form.controls.from.invalid || this.form.controls.to.invalid) return;

		this.AdminSeeAgents = [];

		let { from, to } = this.form.value;

		if (this.goToDateOfAgent.date) {
			from = new Date(this.goToDateOfAgent.date);
			to = new Date(this.goToDateOfAgent.date);
		}

		this.First = true;
		this.Second = false;
		this.Third = false;
		// this.Fourth = false;

		let total = 0;

		if (from.getTime() === to.getTime()) {
			const fixedDate = translateDateForSQLServer(new Date(this.form.controls.from.value));
			for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
				if (this.AdminSeeAgentsMain[x].td.toString().slice(0, 10) === fixedDate.toISOString().slice(0, 10)) {
					this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
					total += this.AdminSeeAgentsMain[x].sum1;
				}
			}
		} else {
			from = translateDateForSQLServer(from);
			to = new Date(translateDateForSQLServer(to).getTime() + Time.hour);
			for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
				if (new Date(this.AdminSeeAgentsMain[x].td) >= from && new Date(this.AdminSeeAgentsMain[x].td) <= to) {
					this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
					total += this.AdminSeeAgentsMain[x].sum1;
				}
			}
		}
		this.totalSum$.next(total);
	}

	public ResetDate() {
		this.AdminSeeAgents = this.AdminSeeAgentsMain;
		this.form.controls['Date'].reset();
		this.form.controls.from.reset();
		this.form.controls.to.reset();

		this.First = true;
		this.Second = false;
		this.Third = false;
		// this.Fourth = false;

		this.totalSum$.next(sumOfKeyInData({ data: this.AdminSeeAgents as any[], keyToSum: 'sum1' }));
	}

	public First = true;
	public Second = false;
	public Third = false;
	// public Fourth = false;

	public BackToAdmin() {
		if (this.First === true) {
			// this.router.navigate(['admin'])
			history.back();
		}

		if (this.Second === true) {
			this.First = true;
			this.Second = false;

			switch (this.pageMode$.value) {
				default:
				case 'planned-vs-unplanned':
					break;

				case 'daily-sales':
					this.totalSum$.next(sumOfKeyInData({ data: this.AdminSeeAgents as any[], keyToSum: 'sum1' }));
					break;
			}
		}

		if (this.Third === true) {
			this.Second = true;
			this.Third = false;

			switch (this.pageMode$.value) {
				default:
				case 'planned-vs-unplanned':
					break;

				case 'daily-sales':
					this.totalSum$.next(sumOfKeyInData({ data: this.AgentPerDate, keyToSum: 'sum1' }));
					break;
			}
		}

		// if (this.Fourth === true) {
		// 	this.Third = true;
		// 	this.Fourth = false;
		// }
	}

	public GetSpecificAgentAndDay(ag, agn, td, cm) {
		this.First = false;
		this.Second = true;
		this.AgentPerDate = [];

		this.currentlyViewedAgent = `${ag} - ${agn}`;

		this.agentAndDaySelected$.next({ AgentID: ag, UserName: agn, dateString: td, company: cm });

		this._ss.GetSpecificAgentAndDayService(ag, td, cm).subscribe({
			next: (res: any) => {
				if (!res.recordset || !res.recordset.length) {
					alert('לא נמצאו נתונים לתאריך זה');
					this.First = true;
					this.Second = false;
					return;
				}

				this.AgentPerDate = res.recordset;

				this.totalSum$.next(sumOfKeyInData({ data: this.AgentPerDate, keyToSum: 'sum1' }));
			},
			error: err => {
				alert('שגיאת שרת');
				this.First = true;
				this.Second = false;
				return;
			},
		});
	}
	public GetOneAzmanaAgentAdmonDate({ teudaNumber, clientName, totalSum }: { teudaNumber: string; clientName: string; totalSum: number }) {
		this.currentlyViewedClientTeuda = clientName;
		this.Second = false;
		this.Third = true;
		this.AgentPerDateOne = [];

		this._ss.GetOneAzmanaAgentAdmonDateService(teudaNumber).subscribe(res => {
			if (typeof res === 'string' || !res.recordset) {
				alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
				return history.back();
			}
			this.AgentPerDateOne = res.recordset.map(one => ({ ...one, net: one.prc * (1 - one.dsc / 100) }));

			this.totalSum$.next(totalSum);
		});
	}

	async getAgentList() {
		// await this.handleGetAgentsList();
		this._ss
			.getTotalForAgentPerDay(this.agentsToGet)
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string' || !res.recordset || !res.recordset.length) {
						alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
						return history.back();
					}

					this.AdminSeeAgents = [];
					this.AdminSeeAgentsMain = res.recordset;

					const companiesSet: Set<number> = new Set();
					const datesSet: Set<string> = new Set();

					const todayCutDate = Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-');

					for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
						companiesSet.add(this.AdminSeeAgentsMain[x].cm);

						const fixedDate = new Date(new Date(this.AdminSeeAgentsMain[x].td).getTime() + new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

						datesSet.add(fixedDate.toISOString().slice(0, 10));

						const unchangedDate = new Date(this.AdminSeeAgentsMain[x].td).toISOString().slice(0, 10);

						if (unchangedDate === todayCutDate) {
							this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
						}
					}

					this.totalSum$.next(sumOfKeyInData({ data: this.AdminSeeAgents as any[], keyToSum: 'sum1' }));

					this.datesFilter = [...datesSet];

					this.shouldShowCompanies = [...companiesSet].length;

					if (this.goToDateOfAgent.agent && this.goToDateOfAgent.date) {
						const ag = this.AdminSeeAgentsMain.find(am => am.ag === this.goToDateOfAgent.agent);
						this.ChooseDate();
						this.GetSpecificAgentAndDay(this.goToDateOfAgent.agent, ag.agn, new Date(this.goToDateOfAgent.date).toISOString(), 1);
					}
				},
				error: err => {
					alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
					history.back();
				},
			});
	}

	SearchClear() {
		this.form.controls.ClientSearch.reset();
	}

	async getAgentsList() {
		return await new Promise<Users[]>((resolve, rej) => {
			this._ss
				.GetAllAgents()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'object' && res.recordset) {
							res.recordset.sort((a, b) => +a.AgentID - +b.AgentID);
							return resolve(res.recordset);
						}

						rej();
					},
					error: err => {
						console.log({ err });
						rej();
					},
				});
		});
	}

	getPlannedVsUnplannedVisits() {
		this._ss
			.getPlannedVsUnplannedReport()
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string' || !res.recordset?.length) {
						alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
						return history.back();
					}

					this.AdminSeeAgents = [];
					this.AdminSeeAgentsMain = [];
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

					this.datesFilter = [...datesSet];

					this.shouldShowCompanies = [...companiesSet].length;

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
	}

	handleAdvancedSearch(action: 'clear' | 'all' | 'single') {
		this.form.controls['ClientSearch'].setValue('');

		// if (action !== 'single') {
		// 	this.AllClients = this.AllClientsSearch;
		// } else {
		// 	if (this.agents.value && this.agents.value.length) {
		// 		this.AllClients = this.AllClientsSearch.filter(client => {
		// 			for (const a of client.agent) {
		// 				if (this.agents.value.find(ag => ag.AgentID === a)) {
		// 					return true;
		// 				}
		// 			}
		// 			return false;
		// 		});
		// 	}
		// }

		// this.refreshSubjects('allClientsSum');
	}

	handleCheck(client) {
		const included = this.checkedArray.findIndex(checked => checked.ClientId === client.ClientId);
		if (included > -1) {
			this.checkedArray.splice(included, 1);
		} else {
			this.checkedArray.push(client);
		}
		this.checkedArray$.next(sumOfKeyInData({ data: this.checkedArray, keyToSum: 'COD' }));
	}

	valuesObject = {
		First: ['agn', 'ag', 'sum1', 'td', 'cm'],
		Second: ['cn', 'cl', 'sum1', 'tn', 'dn'],
		Third: ['itn', 'it', 'qt', 'pk', 'unt', 'prc', 'dsc', 'net', 'bns', 'rem'],
	} as const;

	translateForSort(value: typeof this.valuesObject[typeof screen][number], screen: keyof typeof this.valuesObject = Object.keys(this.valuesObject)[0] as keyof typeof this.valuesObject): void {
		let i: number, arrayToSort: any[];

		i = this.valuesObject[screen].findIndex(arr => arr === value);

		if (screen === 'First') {
			arrayToSort = this.AdminSeeAgents;
		}

		if (screen === 'Second') {
			arrayToSort = this.AgentPerDate;
		}

		if (screen === 'Third') {
			arrayToSort = this.AgentPerDateOne;
		}

		if (i === undefined || i === -1) {
			console.log('i should never show');
			return;
		}

		this._util.sortWithIndex(value, i, arrayToSort);
	}

	setupPipes() {
		this.title$ = this.pageMode$.pipe(
			map(page => {
				switch (page) {
					case 'daily-sales':
						return 'ביצועים מכירות';
					case 'planned-vs-unplanned':
						return 'ביקורים - תיכנון מול ביצוע';

					default:
						return '';
				}
			}),
		);

		this.showSearch$ = this.pageMode$.pipe(
			map(page => {
				switch (page) {
					case 'daily-sales':
						return false;
					case 'planned-vs-unplanned':
						return true;

					default:
						return false;
				}
			}),
		);

		// this.totalSum$ = combineLatest([this.agentAndDaySelected$, this.pageMode$]).pipe(
		// 	map(([agentAndDaySelected, pageMode]) => {
		// 		if (pageMode === 'daily-sales') {
		// 			return this.Total;
		// 		}

		// 		if (pageMode === 'planned-vs-unplanned') {
		// 			return sumOfKeyInData({ data: this.AdminSeeAgents as any[], keyToSum: 'sum1' });
		// 		}

		// 		return 0;
		// 	}),
		// );
	}

	setupPlannedVsUnplannedInteractivity() {
		if (this.pageMode$.value !== 'planned-vs-unplanned') return;

		const searchValue$ = this.form.controls.ClientSearch.valueChanges.pipe(startWith(''));
		const dateValue$ = this.form.controls.Date.valueChanges.pipe(
			startWith(Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-')),
		);

		const allVisits$ = this._visits.chosenLineToView$.value ? this._visits.visits$.asObservable() : this.visits$;

		this.visitsDisplay$ = combineLatest([allVisits$, searchValue$, dateValue$]).pipe(
			map(([allVisits, searchValue, dateValue]: [VisitsPlannedVsUnplanned[], string, string | Date]) => {
				let filteredVisits: VisitsPlannedVsUnplanned[] = [...allVisits.slice(0, this.maxVisitsLength || allVisits.length)];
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

				if (dateValue && !this._visits.chosenLineToView$.value) {
					if (typeof dateValue === 'string') {
						return (filteredVisits = filteredVisits.filter(visit => new Date(visit.docdate).toISOString().slice(0, 10) === this.todayCutDate));
					}
					let fixedDate = new Date(dateValue.getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

					filteredVisits = filteredVisits.filter(visit => new Date(visit.docdate).toISOString().slice(0, 10) === fixedDate.toISOString().slice(0, 10));
				}

				return filteredVisits;
			}),
		);

		this.totalSumDisplay$ = this.visitsDisplay$.pipe(map(visits => sumOfKeyInData({ data: visits, keyToSum: 'TeudaTotalSumBeforeVat' })));
	}

	async getAllTeudot() {
		// if (this._ss.SaveTeudotDohot === null) {
		this._ss
			.GetAllTeudotAdmin(this._ss.AdminCompanyChosen, this.agentsToGet)
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string' || !res.recordset.length) {
						// this.Loading = false;
						alert('ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר');
						history.back();
						return;
					}

					// this.Loading = false;

					this.AllClientsSearch = res.recordset;
					this._ss.SaveTeudotDohot = this.AllClientsSearch;

					// let total = 0;
					let HasMultipleCompanies = false;

					this.AllClientsSearch = Object.values(
						this.AllClientsSearch.reduce((acc, curr) => {
							acc[curr.DocCreateDate + curr.AgentId] ||= { ...curr, DocTotalSum: 0 };
							HasMultipleCompanies ||= acc[curr.DocCreateDate + curr.AgentId].Company !== curr.Company;
							acc[curr.DocCreateDate + curr.AgentId].DocTotalSum += curr.DocTotalSum;
							return acc;
						}, {}),
					);

					if (!HasMultipleCompanies) {
						this.tabulatorColumns = this.tabulatorColumns.filter(col => col.field !== 'Company');
					}

					this.AllClients = this.AllClientsSearch;

					console.log(this.AllClients);
				},
				error: err => {
					// this.Loading = false;
					alert('ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר');
					history.back();
				},
			});
		// } else {
		// 	this.Loading = false;
		// 	this.LoadingBack = true;

		// 	this.AllClients = this.AllClientsSearch = this._ss.SaveTeudotDohot;

		// 	this.total$.next(this.AllClients.reduce((p, c) => p + (+c.DocTotalSum || 0), 0));
		// 	if (this._ss.adminBizoaSearchArrays?.DocArr?.length && this._ss.adminBizoaSearchArrays?.AgentArray?.length) {
		// 		this.AgentArray = [...this._ss.adminBizoaSearchArrays.AgentArray];
		// 		this.DocArr = [...this._ss.adminBizoaSearchArrays.DocArr];
		// 	} else {
		// 		for (const client of this.AllClients) {
		// 			this.AgentMap.set(client.AgentId, client.AgentId);
		// 			this.Doc.set(client.DocTypeName, client.DocTypeName);
		// 		}
		// 		for (const val of this.Doc.values()) {
		// 			this.DocArr.push(val);
		// 		}
		// 		for (const val of this.AgentMap.values()) {
		// 			this.AgentArray.push(val);
		// 		}
		// 	}

		// 	this.LoadingBack = false;
		// }
	}
	calculateTableHeight() {
		const header = document.querySelector('.header');
		const infoRow = document.querySelector('.info-row');

		if (!header || !infoRow) {
			return;
		}

		const headerHeight = header.clientHeight;
		const infoRowHeight = infoRow.clientHeight;
		const contentPadding = 35;
		const totalHeight = headerHeight + infoRowHeight + contentPadding;
		this.tableHeight = `calc(100vh - ${totalHeight}px)`;
	}
}
