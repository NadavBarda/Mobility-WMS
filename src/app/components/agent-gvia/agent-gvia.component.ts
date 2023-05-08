import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationStart, Router, Event as NavigationEvent, NavigationEnd, RouterEvent } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, Subject, Observable, catchError, of, from, mergeMap, takeUntil, Subscription } from 'rxjs';
import { ReturnMonthHebrewPipe } from 'src/app/Pipes/return-month-hebrew.pipe';
import { StoreService } from 'src/app/services/store.service';
import { UtilService, ExcelObject } from 'src/app/services/util.service';
import { environment } from 'src/environments/environment';
import { utils, writeFile } from 'xlsx';
import mockResponse from './mockResponse.json';
import debtResult from './debt_result.json';
import { Gvia } from 'src/app/Interfaces/gvia';
import { AgentGviaService } from 'src/app/services/agent-gvia.service';

const FirstValues = ['DebtCustCode', 'CustOpenDebt'] as const;
const SecondValues = ['DebtDocNum', 'DocTypeName', 'DebtDocCreateDate', 'DebtDocToPayDate', 'DebtDocTotal', 'DebtDocOpenToPay', 'DebtRemark', 'PayTermName'] as const;
// const ThirdValues = ['mm', 'tot', 'ltot', 'ahuz', 'cm', 'MM', 'Tot', 'currentYearGoal', 'Ltot', 'Ahuz'] as const;
// const FourthValues = ['Cl', 'cn', 'tot', 'ltot', 'ahuz', 'cm'] as const;
// const FifthValues = ['dd', 'dn', 'tsum'] as const;
// const SixthValues = ['pr', 'pn', 'prc', 'qu', 'ds'] as const;
// const dummyValue = [''] as const;

enum DebtColor {
	red = 'red',
	purple = 'purple',
	green = 'green',
}

const valuesObject = {
	First: FirstValues,
	Second: SecondValues,
	// Third: ThirdValues,
	// Fourth: FourthValues,
	// Fifth: FifthValues,
	// Sixth: SixthValues,
} as const;

@Component({
	selector: 'app-agent-gvia',
	templateUrl: './agent-gvia.component.html',
	styleUrls: ['./agent-gvia.component.scss'],
})
export class AgentGviaComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _util: UtilService, private _acr: ActivatedRoute, public _agentGvia: AgentGviaService) {}

	public form: FormGroup;
	public AllClientsSearch;
	public AgentsSalesAll: Gvia[] = this._agentGvia.AgentsSalesAll;
	public AgentsSalesAllResponse: Gvia[] = this._agentGvia.AgentsSalesAllResponse;
	public AgentsSalesAllSecond: Gvia[] = this._agentGvia.AgentsSalesAllSecond;
	public AgentsSalesAllSecondObject: Record<string, Gvia[]> = this._agentGvia.AgentsSalesAllSecondObject;
	// public AgentsSalesAllThird;
	// public AgentsSalesAllFourth;
	// public AgentsSalesAllFifth = [];
	// public OneTeudaInfo = [];

	public HasMultipleCompanys;
	public ShowCompanys;

	public First = true;
	public Second = false;
	public Third = false;
	public Fourth = false;
	public Fifth = false;
	public Sixth = false;

	loading = true;

	AgentSalesAllSecondMonth;
	AgentsSalesAllSecondWithGoals$ = new BehaviorSubject<any>([]);

	agentResponseWithGoals = [];

	agentsToGet = [];

	agentsFromV_Users;

	destroy$ = new Subject<void>();

	displayTotal$ = new BehaviorSubject<number>(0);
	displayAverage$ = new BehaviorSubject<number>(0);

	hasAgentsGoals = false;

	isClosed = true;

	monthOriginalRes = [];
	isInMonthView = false;
	selectedMonth;

	windowWidth = innerWidth;

	clientid;
	navigate$: Subscription;
	// disgregardNavigation = true;

	@ViewChild('secondTable') secondTable: ElementRef<HTMLTableElement>;

	async ngOnInit() {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (this._acr.snapshot.queryParamMap.keys.length) {
			this.clientid = this._acr.snapshot.queryParamMap.get('clientid');
		}

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		if (this._ss.CustomerInformation.HasMultipleCompanies !== '0') {
			this.HasMultipleCompanys = Number(this._ss.CustomerInformation.HasMultipleCompanies) + 1;
		}

		if (this.HasMultipleCompanys > 1) {
			await new Promise<void>(resolve => {
				this._ss.GetCompaniesWithoutAgent().subscribe({
					next: res => {
						if (typeof res !== 'string' && res.recordset && res.recordset.length) {
							this.ShowCompanys = res.recordset;
							localStorage.setItem('ShowCompanys', JSON.stringify(this.ShowCompanys));
						} else {
							this.ShowCompanys = [{ Company: 1, CompanyName: this._ss.CustomerInformation.CustName }];
						}
						resolve();
					},
					error: err => {
						resolve();
					},
				});
			});

			if (!this.ShowCompanys) {
				if (localStorage.getItem('ShowCompanys') !== null) {
					this.ShowCompanys = localStorage.getItem('ShowCompanys');
					this.ShowCompanys = JSON.parse(this.ShowCompanys);
					this.ShowCompanys.sort((a, b) => a.Company - b.Company);
				} else {
					this._ss.GetComppanys().subscribe(res => {
						this.ShowCompanys = res;
						this.ShowCompanys = this.ShowCompanys.recordset;
						this.ShowCompanys.sort((a, b) => a.Company - b.Company);
						localStorage.setItem('ShowCompanys', JSON.stringify(this.ShowCompanys));
					});
				}
			}
		} else {
			this.ShowCompanys = [{ Company: 1, CompanyName: this._ss.CustomerInformation.CustName }];
		}

		this.form = this._fb.group({
			ClientSearch: ['', Validators.required],
			Company: ['', Validators.required],
		});

		this._ss.EachClientEachHov = null;
		this._ss.OneClientInfo = null;

		if (this._ss.CustomerInformation.Submanagers == '1') {
			if (!this._ss.agentsOfSubmanager.length) {
				this._ss.getAdminAgents().subscribe({
					next: res => {
						if (typeof res == 'string') {
							alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
							return;
						}

						this.agentsToGet = res.recordset.map(obj => obj.Agent);
						this.agentsToGet.push(this._ss.AgentIdConnected);

						this._ss.agentsOfSubmanager = this.agentsToGet;

						this.getFirstPage();
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getFirstPage();
			}
		} else {
			this.getFirstPage();
		}
	}

	ngOnDestroy(): void {
		this._ss.openDohotThirdOnAgent = this._ss.openDohotFourthOnAgent = undefined;

		this.destroy$.next();
		this.destroy$.complete();
	}

	refreshSubjects(mode: 'agentsSalesAll' | 'agentsSalesAllSecond' | 'agentsSalesAllThird' | 'agentsSalesAllFourth' | 'agentsSalesAllFifth') {
		if (mode === 'agentsSalesAll') {
			const arr = this.AgentsSalesAll;
			this.displayTotal$.next(arr.reduce((p, c) => p + c.CustOpenDebt, 0));
			this.displayAverage$.next(arr.reduce((p, c) => p + c.CustOpenDebt, 0) / arr.length);
			return;
		}

		if (mode === 'agentsSalesAllSecond') {
			const arr = this.AgentsSalesAllSecond;
			if (!arr) return;
			this.displayTotal$.next(arr.reduce((p, c) => p + c.DebtDocOpenToPay, 0));
			this.displayAverage$.next(arr.reduce((p, c) => p + c.DebtDocOpenToPay, 0) / (arr.length || 1));
			return;
		}

		// if (mode === 'agentsSalesAllThird') {
		// 	if (!this.AgentsSalesAllThird) return;

		// 	this.displayTotal$.next(this.AgentsSalesAllThird.reduce((p, c) => p + (c.tot ?? c.Tot), 0));
		// 	this.displayAverage$.next(this.AgentsSalesAllThird.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (this.AgentsSalesAllThird.length ? new Date().getMonth() + 1 : 1));
		// 	return;
		// }

		// if (mode === 'agentsSalesAllFourth') {
		// 	this.displayTotal$.next(this.AgentsSalesAllFourth.reduce((p, c) => p + (c.tot ?? c.Tot), 0));
		// 	this.displayAverage$.next(this.AgentsSalesAllFourth.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (this.AgentsSalesAllFourth.length || 1));
		// 	return;
		// }

		// if (mode === 'agentsSalesAllFifth') {
		// 	this.displayTotal$.next(this.AgentsSalesAllFifth.reduce((p, c) => p + c.tsum, 0));
		// 	this.displayAverage$.next(this.AgentsSalesAllFifth.reduce((p, c) => p + c.tsum, 0) / (this.AgentsSalesAllFifth.length || 1));
		// 	return;
		// }
	}

	public BackToAdmin() {
		if (this.First === true) {
			history.back();
		}

		if (this.Second === true) {
			history.back();
			// this.First = true;
			// this.Second = false;

			// this.refreshSubjects('agentsSalesAll');
		}

		// if (this.Third === true) {
		// 	if (this._ss.openDohotThirdOnAgent) {
		// 		history.back();
		// 	}
		// 	this.Second = true;
		// 	this.Third = false;

		// 	this.refreshSubjects('agentsSalesAllSecond');
		// }
	}

	getFirstPage() {
		if (!this.agentsToGet.length) {
			this._ss.GetAllAgents().subscribe(res => {
				if (typeof res == 'string') {
					console.log("Couldn't get agents");
					return;
				}

				this.agentsFromV_Users = res.recordset;
			});
		}

		if (this.AgentsSalesAll.length && this.AgentsSalesAllResponse.length && this.AgentsSalesAllSecond.length && Object.keys(this.AgentsSalesAllSecondObject).length) {
			this.loading = false;
			this.refreshSubjects('agentsSalesAll');

			if (this.clientid) {
				this.SecondPageAdminAgentsSales(this.clientid);
			}
			return;
		}

		if (!environment.production) {
			this._agentGvia.AgentsSalesAllResponse = this.AgentsSalesAllResponse = mockResponse.recordset;
			this._agentGvia.AgentsSalesAll = this.AgentsSalesAll = Object.values(
				this.AgentsSalesAllResponse.reduce((prev, curr) => {
					const id = curr.DebtCustCode;
					const existing = prev[id];
					if (existing) {
						if (existing.DebtColor !== DebtColor.red) {
							existing.DebtColor = DebtColor.green;
							if (curr.DebtColor === DebtColor.green && existing.DebtColor !== DebtColor.purple) {
								existing.DebtColor = DebtColor.green;
							}

							if (curr.DebtColor === DebtColor.purple) {
								existing.DebtColor = DebtColor.purple;
							}

							if (curr.DebtColor === DebtColor.red) {
								existing.DebtColor = DebtColor.red;
							}
						}
					} else {
						prev[id] = curr;
					}

					this.AgentsSalesAllSecondObject[id] ??= [];
					this.AgentsSalesAllSecondObject[id].push(curr);
					return prev;
				}, {}),
			);

			this._agentGvia.AgentsSalesAllSecondObject = this.AgentsSalesAllSecondObject;

			this.loading = false;
			this.refreshSubjects('agentsSalesAll');
		} else {
			this._ss.getAgentGvia<Gvia>().subscribe({
				next: res => {
					if (res === 'ConnectionError' || res === 'RequestError') {
						alert('ישנה תקלת שרת, אנא נסו שנית מאוחר יותר');
						return;
					}
					this._agentGvia.AgentsSalesAllResponse = this.AgentsSalesAllResponse = res.recordset;
					this._agentGvia.AgentsSalesAll = this.AgentsSalesAll = Object.values(
						this.AgentsSalesAllResponse.reduce((prev, curr) => {
							const id = curr.DebtCustCode;
							const existing = prev[id];
							if (existing) {
								if (existing.DebtColor !== DebtColor.red) {
									existing.DebtColor = DebtColor.green;
									if (curr.DebtColor === DebtColor.green && existing.DebtColor !== DebtColor.purple) {
										existing.DebtColor = DebtColor.green;
									}

									if (curr.DebtColor === DebtColor.purple) {
										existing.DebtColor = DebtColor.purple;
									}

									if (curr.DebtColor === DebtColor.red) {
										existing.DebtColor = DebtColor.red;
									}
								}
							} else {
								prev[id] = curr;
							}

							this.AgentsSalesAllSecondObject[id] ??= [];
							this.AgentsSalesAllSecondObject[id].push(curr);
							return prev;
						}, {}),
					);

					this._agentGvia.AgentsSalesAllSecondObject = this.AgentsSalesAllSecondObject;

					this.loading = false;

					this.refreshSubjects('agentsSalesAll');
				},
				error: err => {
					alert('ישנה תקלה בשרת');
					history.back();
					this.loading = false;
				},
			});
		}
	}

	public SecondPageAdminAgentsSales(clientid) {
		this.AgentsSalesAllSecond = this._agentGvia.AgentsSalesAllSecond = this.AgentsSalesAllSecondObject[clientid];
		this.clientName = this.AgentsSalesAllSecond[0].Client_Name;
		if (this.navigate$) {
			this.navigate$.unsubscribe();
		}
		if (!this.clientid) this.router.navigate(['agent-gvia'], { queryParams: { clientid } });
		this.First = false;
		this.Second = true;
		this.refreshSubjects('agentsSalesAllSecond');
		this.navigate$ = this.router.events.pipe(takeUntil(this.destroy$)).subscribe((event: NavigationEvent) => {
			if (event instanceof NavigationStart) {
				if (this.Second) {
					this.First = true;
					this.Second = false;

					this.clientid = null;

					this.refreshSubjects('agentsSalesAll');
					if (this.navigate$) {
						this.navigate$.unsubscribe();
					}
				}
			}
		});
	}

	selectedAgent = null;
	agentName = '';

	public ThirdPageAdminAgentsSales(ag, client, docnum, doctype) {
		if (!environment.production) {
			this._ss.currentlyChosenDebt = debtResult[0];

			this._ss.EachClientEachHov = debtResult;

			this._ss.OneClientInfo = {};

			this.router.navigate(['client-hovot-each']);
			return;
		}
		this._ss.SeeOneHovTeudaService(client, docnum, ag, doctype).subscribe(
			(res: any) => {
				// console.log(res);

				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('ישנה תקלה בשרת, לא היה ניתן להביא פירוט חובות');
					return;
				}

				this._ss.currentlyChosenDebt = res.recordset[0];

				this._ss.EachClientEachHov = res.recordset;

				this._ss.OneClientInfo = {};

				this.router.navigate(['client-hovot-each']);
			},
			err => {
				alert('ישנה תקלה בשרת, לא היה ניתן להביא פירוט חובות');
				// this.LoadingHov = this.Loading1 = false;
				// this.router.navigate(['client-card']);
				// history.back()
			},
		);
	}

	Loading = false;
	clientName = '';

	// public SearchClear() {
	// 	this.AgentsSalesAllFourth = [];

	// 	for (let x = 0; x < this.AllClientsSearch.length; x++) {
	// 		if (this.AgentsSalesAllFourth.length < 300) {
	// 			this.AgentsSalesAllFourth.push(this.AllClientsSearch[x]);
	// 		}
	// 	}

	// 	this.refreshSubjects('agentsSalesAllFourth');

	// 	this.form.reset();
	// }

	// public SearchClient() {
	// 	const pattern = new RegExp(this.form.controls['ClientSearch'].value.replace(/[\/*\+\-\?,]/g, ''), 'i');

	// 	this.AgentsSalesAllFourth = this.AllClientsSearch.filter(client => client.Client_Name.toString().match(pattern)?.length);

	// 	this.refreshSubjects('agentsSalesAllFourth');
	// }

	openedCompanyIndex = null;

	// async handleClickMonthsButton(e: Event, i: number, company: number) {
	// 	this.Loading = true;
	// 	e.stopPropagation();
	// 	if (this.isClosed) {
	// 		if (this.hasAgentsGoals) {
	// 			console.log(this.agentResponseWithGoals);
	// 			this.populateFirstPageMonthsFromGoalsResponse(i, company);
	// 			return;
	// 		}

	// 		this.monthOriginalRes = [];

	// 		let arr = new Array(12).fill({ tot: 0, ltot: 0, isMonth: true }).map((m, i) => ({ ...m, month: i }));

	// 		const agentArr = this.agentsToGet.length ? this.agentsToGet : this.agentsFromV_Users;

	// 		const agentsArr$: Observable<Object | {}>[] = agentArr.map(ag => this._ss.AdminAgentsSalesThird(ag.AgentID, company).pipe(catchError(err => of({}))));

	// 		const MAX_PARALLEL_QUERIES = 1;
	// 		const observables = agentsArr$;
	// 		from(observables)
	// 			.pipe(
	// 				mergeMap(observable => observable, MAX_PARALLEL_QUERIES),
	// 				takeUntil(this.destroy$),
	// 			)
	// 			.subscribe({
	// 				next: (partialResults: any) => {
	// 					if (partialResults.recordset) {
	// 						this.monthOriginalRes[partialResults.recordset[0].ag] = partialResults.recordset;
	// 					}

	// 					arr = arr.map((sales, i) => ({
	// 						...sales,
	// 						tot: (sales?.tot || 0) + (partialResults.recordset ? partialResults.recordset[i]?.tot || 0 : 0),
	// 						ltot: (sales?.ltot || 0) + (partialResults.recordset ? partialResults.recordset[i]?.ltot || 0 : 0),
	// 					}));
	// 				},
	// 				complete: () => {
	// 					arr = arr.map(arr => ({ ...arr, ahuz: isFinite(arr.ltot / arr.tot) ? (arr.tot / arr.ltot) * 100 : 0 }));

	// 					this.AgentsSalesAll = [...this.AgentsSalesAll.slice(0, i + 1), ...arr, ...this.AgentsSalesAll.slice(i + 1)];
	// 					this.Loading = false;
	// 					this.openedCompanyIndex = i;
	// 					this.isClosed = !this.isClosed;

	// 					console.log(this.monthOriginalRes);
	// 				},
	// 			});
	// 	} else {
	// 		this.AgentsSalesAll.splice(i + 1, 12);
	// 		this.Loading = false;
	// 		this.isClosed = !this.isClosed;
	// 		this.openedCompanyIndex = null;
	// 	}
	// }

	// populateFirstPageMonthsFromGoalsResponse(i: number, company: number) {
	// 	// const agentArr = this.agentsToGet.length ? this.agentsToGet : this.agentsFromV_Users

	// 	const goalsArr = this.generateGoalsArr(company, 'values');

	// 	let arr = new Array(12)
	// 		.fill({ tot: 0, ltot: 0, isMonth: true })
	// 		.map((m, i) => ({
	// 			...m,
	// 			month: i,
	// 			tot: goalsArr.reduce((p, c: any) => p + c[i].Tot, 0),
	// 			ltot: goalsArr.reduce((p, c: any) => p + c[i].Ltot, 0),
	// 			currentYearGoal: goalsArr.reduce((p, c: any) => p + (c[i].Yaad2 || c[i].Yaad || 0), 0),
	// 		}))
	// 		.map(month => ({
	// 			...month,
	// 			ahuz: isFinite(month.tot / month.ltot) ? (month.tot / month.ltot) * 100 : 0,
	// 			advancementPercentage: isFinite(month.tot / month.currentYearGoal) ? (month.tot / month.currentYearGoal) * 100 : 0,
	// 		}));

	// 	this.AgentsSalesAll = [...this.AgentsSalesAll.slice(0, i + 1), ...arr, ...this.AgentsSalesAll.slice(i + 1)];

	// 	this.Loading = false;
	// 	this.openedCompanyIndex = i;
	// 	this.isClosed = !this.isClosed;
	// }

	// generateGoalsArr(company, val: 'values' | 'object'): any[] {
	// 	const obj = this.agentResponseWithGoals.reduce((prev, curr) => {
	// 		if (curr.cm !== company) return prev;

	// 		if (!prev[curr.AgentCode]) {
	// 			prev[curr.AgentCode] = [];
	// 		}

	// 		prev[curr.AgentCode].push(curr);

	// 		return prev;
	// 	}, {});
	// 	if (val === 'values') {
	// 		return Object.values(obj);
	// 	}

	// 	return obj;
	// }

	translateForSort(value: typeof valuesObject[typeof screen][number], screen: keyof typeof valuesObject) {
		let i: number, arrayToSort: any[];

		if (screen === 'First') {
			arrayToSort = this.AgentsSalesAll;
		}

		if (screen === 'Second') {
			arrayToSort = this.AgentsSalesAllSecond;
		}

		// if (screen === 'Third') {
		// 	arrayToSort = this.AgentsSalesAllThird;
		// }

		// if (screen === 'Fourth') {
		// 	arrayToSort = this.AgentsSalesAllFourth;
		// }

		// if (screen === 'Fifth') {
		// 	arrayToSort = this.AgentsSalesAllFifth;
		// }
		// if (screen === 'Sixth') {
		// 	arrayToSort = this.OneTeudaInfo;
		// }

		i = valuesObject[screen].findIndex(arr => arr === value);

		if (i === undefined || i === -1) {
			console.log('i should never show');
			return;
		}

		this._util.sortWithIndex(value, i, arrayToSort);
	}

	downloadCSV() {
		const dataObject: ExcelObject = { data: [], filename: '', extension: 'xlsx' };

		// const { transform } = new ReturnMonthHebrewPipe();

		const table = document.querySelector('table');
		const title = document.querySelector('.header__title');

		if (table) {
			if (title) {
				dataObject.filename = title.textContent;
			}
			// if (this.Third) dataObject.filename = 'ביצועי סוכן ' + this.selectedAgent + (this.agentName.length ? ', ' + this.agentName : '');
			// if (this.Fourth) dataObject.filename = `ביצועים לקוחות - סוכן ${this.DayArray[0].ag} - ${transform(this.DayArray[1].mm - 1)} `;
			// if (this.Fifth) dataObject.filename = 'תעודות לקוח  ' + this.clientName;
			// if (this.Sixth) dataObject.filename = 'תעודה ' + this.teudaNum;

			const wb = utils.table_to_book(table, { sheet: dataObject.filename.slice(0, 31), cellStyles: true });

			console.log({ wb });

			if (!wb.Workbook) wb.Workbook = {};
			if (!wb.Workbook.Views) wb.Workbook.Views = [{}];
			wb.Workbook.Views[0].RTL = true;

			// const percentage = '0.00%';
			// for (let col of [3]) {
			// 	this.formatColumn(wb.Sheets[wb.SheetNames[0]], col, percentage);
			// }

			writeFile(wb, `${dataObject.filename}.${dataObject.extension}`, { bookType: dataObject.extension, compression: true, cellStyles: true });
			return;
		}
	}

	formatColumn(worksheet, col, fmt) {
		const range = utils.decode_range(worksheet['!ref']);
		// note: range.s.r + 1 skips the header row
		for (let row = range.s.r + 1; row <= range.e.r; ++row) {
			const ref = utils.encode_cell({ r: row, c: col });
			if (worksheet[ref] && worksheet[ref].t === 'n') {
				worksheet[ref].z = fmt;
			}
		}
	}
}
