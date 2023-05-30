import { AfterViewChecked, AfterViewInit, Component, ElementRef, OnChanges, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { Subject, BehaviorSubject, takeUntil, map, catchError, of, from, mergeMap, take } from 'rxjs';
import { HovotHeaders } from 'src/app/Interfaces/hovot-headers';
import { ByClient, ByDate, ByDateDisplay } from 'src/app/Interfaces/reports';
import { AllClients } from 'src/app/Interfaces/all-clients';
import { Users } from 'src/app/Interfaces/users';
import { ResponseFromExpress, StoreService } from 'src/app/services/store.service';
import mockResponse from './responseMock';
import { environment } from 'src/environments/environment';
import { SQLResponse } from 'src/app/Interfaces/sqlresponse';
import { LoadingService } from 'src/app/services/loading.service';

type DebtMode = 'by-create' | 'by-pay';

type RefreshSubjectArguements = 'allDebtsSum' | 'allDebtsByPay' | 'allDebtsByCreate' | 'allClientsByCreate' | 'allClientsByPay';

@Component({
	selector: 'app-dohot-lekohot-hovot-by-date',
	templateUrl: './dohot-lekohot-hovot-by-date.component.html',
	styleUrls: ['./dohot-lekohot-hovot-by-date.component.scss'],
})
export class DohotLekohotHovotByDateComponent implements OnInit, OnDestroy {
	constructor(private _ss: StoreService, private router: Router, private _loading: LoadingService, private _router: Router) {}

	allDebtsByPay: ByDate[];
	allDebtsByCreate: ByDate[];
	allDebtsByDate$ = new BehaviorSubject<ByDateDisplay[]>([]);
	allClientsByDebt$ = new BehaviorSubject<ByClient[]>([]);

	selectedDate: { mm: number | null; yy: number | null } = {
		mm: null,
		yy: null,
	};

	clientsFromStorage: AllClients[] = null;

	allDebtsSum$ = new BehaviorSubject(0);

	First = true;
	Second = false;

	refreshSubjectsIndexFirstPage: Record<string, RefreshSubjectArguements> = {
		'by-create': 'allDebtsByCreate',
		'by-pay': 'allDebtsByPay',
	};
	refreshSubjectsIndexSecondPage = {
		'by-create': 'allClientsByCreate',
		'by-pay': 'allClientsByPay',
	};

	// AllClientsSearch;
	// AllProducts;
	// ItemExtraOne = [];

	// agents = new FormControl<{ AgentID: string; UserName: string }[]>([]);

	// form = this._fb.group({
	// 	ClientSearch: ['', Validators.required],
	// 	Company: ['', Validators.required],
	// 	agents: this.agents,
	// });

	// ShowCompanys;

	// HasMultipleCompanys;

	// MainAc;

	// longestName = 0;

	windowWidth = outerWidth;

	isAdmin = location.pathname.includes('admin');

	destroy$ = new Subject<void>();

	// agentsForAdmin: Users[] = [];

	// showFilterPopup = false;

	loading = true;
	shouldScrollToDate = false;

	// TotalArray = 0;

	// newStyle = true;

	// checkedArray = [];
	// checkedArray$ = new BehaviorSubject(this.checkedArray.reduce((prev, curr) => prev + curr.COD, 0));

	// dropdownList: Users[] = [];
	// dropdownSettings: IDropdownSettings = {};

	// isPopupOpen = false;

	// selectedClient;
	// isLoadingPopup = false;

	// hovotMappedByClientID: { [key: string]: HovotHeaders[] } = {};

	// OneClientHovot: any[] = [];
	// OneClientHovotLdt: any[] = [];
	// OneClientHovotDisplay$ = new BehaviorSubject<any[]>([]);

	debtDateControl = new FormControl<DebtMode>('by-pay');

	@ViewChildren('tableRow') row: QueryList<ElementRef<HTMLTableRowElement>>;

	isLocal = false;
	// isLocal = !environment.production;

	async ngOnInit() {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this._ss.ClientFromDohot = 0;

		this._ss.OneClientInfoDebt = null;
		this._ss.AllMismachimClient = null;

		window.scrollTo(0, 0);

		const [
			UserName,
			AgentId,
			AllClients,
			// , allHovotLS
		] = [
			localStorage.getItem('UserName'),
			localStorage.getItem('AgentId'),
			localStorage.getItem('AllClients'),
			// localStorage.getItem('AllHovotHeaders'),
		];

		if (UserName === null || AgentId === null || AllClients === null) {
			this.router.navigate(['login']);
		}

		this._ss.UserNameConnected = UserName;
		this._ss.AgentIdConnected = AgentId;

		if (!AllClients) {
			this.router.navigate(['login']);
			return;
		}

		this.clientsFromStorage = JSON.parse(decompress(AllClients));

		this.setupFormFunctionality();

		this.getByDate('by-pay');
		return;
		// this.AllClients = JSON.parse(decompress(AllClients));

		// if (allHovotLS) {
		// 	const hovot: HovotHeaders[] = JSON.parse(decompress(allHovotLS));
		// 	for (const i in hovot) {
		// 		const clientHov = this.hovotMappedByClientID[hovot[i].DebtCustCode];

		// 		if (!clientHov) {
		// 			this.hovotMappedByClientID[hovot[i].DebtCustCode] = [];
		// 		}

		// 		this.hovotMappedByClientID[hovot[i].DebtCustCode].push(hovot[i]);
		// 	}

		// 	console.log({ hovotMapped: this.hovotMappedByClientID });
		// }

		// this.dropdownSettings = {
		// 	idField: 'AgentID',
		// 	textField: 'UserName',
		// 	selectAllText: 'סמן הכל',
		// 	unSelectAllText: 'הוצא סימון',
		// 	itemsShowLimit: 1,
		// };

		// this.debtDateControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
		// 	next: val => {
		// 		// if 0
		// 		if (!val) {
		// 			this.OneClientHovotDisplay$.next(this.OneClientHovot);
		// 			return;
		// 		}

		// 		this.OneClientHovotDisplay$.next(this.OneClientHovotLdt);
		// 	},
		// });

		// if (this.isAdmin) {
		// 	this.AllClients = this.AllClients.map(client => ({ ...client, agent: [] }));
		// 	await this.handleAdminGetAllClients();
		// }

		// this.AllClientsSearch =
		// 	this.MainAc =
		// 	this.AllClients =
		// 		this.AllClients.filter(client => {
		// 			if (client.COD != 0) {
		// 				// Hijack loop to get longest name
		// 				this.longestName = Math.max(this.longestName, client.Client_Name.length);
		// 				return true;
		// 			}
		// 			return false;
		// 		});

		// console.log(this.AllClients);

		// this.allClientsSum$.next(this.AllClients.reduce((prev, curr) => prev + curr.COD, 0));

		// this.loading = false;

		// setTimeout(() => {
		// 	if (
		// 		this._ss.OneClientInfo !== null &&
		// 		document.getElementById('Client' + this._ss.OneClientInfo.ClientId) !== null &&
		// 		document.getElementById('Client' + this._ss.OneClientInfo.ClientId) !== undefined
		// 	) {
		// 		var elmnt = document.getElementById('Client' + this._ss.OneClientInfo.ClientId);
		// 		elmnt.scrollIntoView({ block: 'center' });

		// 		this._ss.OneClientInfo = null;
		// 	}
		// }, 100);
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	// handleCheck(client) {
	// 	const included = this.checkedArray.findIndex(checked => checked.ClientId === client.ClientId);
	// 	if (included > -1) {
	// 		this.checkedArray.splice(included, 1);
	// 	} else {
	// 		this.checkedArray.push(client);
	// 	}
	// 	this.checkedArray$.next(this.checkedArray.reduce((prev, curr) => prev + curr.COD, 0));
	// }

	// async handleAdminGetAllClients() {
	// 	await this.handleGetAgents();
	// 	if (this._ss.copyOfAllClientsFromDohotLekohotHovotAdmin) {
	// 		this.AllClients = this._ss.copyOfAllClientsFromDohotLekohotHovotAdmin;
	// 		return;
	// 	}
	// 	try {
	// 		await this.handleGetAdminStats();
	// 	} catch (error) {
	// 		alert('אירעה שגיאה בטעינת הנתונים');
	// 	}
	// }

	// async handleGetAgents() {
	// 	try {
	// 		this.dropdownList = await this.getAgentsList();
	// 	} catch (error) {}
	// }

	// async getAgentsList() {
	// 	return await new Promise<Users[]>((resolve, rej) => {
	// 		this._ss
	// 			.GetAllAgents()
	// 			.pipe(takeUntil(this.destroy$))
	// 			.subscribe({
	// 				next: res => {
	// 					if (typeof res === 'object' && res.recordset) {
	// 						res.recordset.sort((a, b) => +a.AgentID - +b.AgentID);
	// 						return resolve(res.recordset);
	// 					}

	// 					rej();
	// 				},
	// 				error: err => {
	// 					console.log({ err });
	// 					rej();
	// 				},
	// 			});
	// 	});
	// }

	// async handleGetAdminStats() {
	// 	return new Promise<void>((resolve, rej) => {
	// 		const agentsArr$ = this.dropdownList.map(ag =>
	// 			this._ss.GetAllClients(ag.AgentID).pipe(
	// 				map(res => (res ? res : {})),
	// 				map(res => ({ ...res, agent: ag.AgentID })),
	// 				catchError(err => of({ recordset: [] })),
	// 			),
	// 		);

	// 		const MAX_PARALLEL_QUERIES = 1;
	// 		const observables = agentsArr$;
	// 		from(observables)
	// 			.pipe(
	// 				mergeMap(observable => observable, MAX_PARALLEL_QUERIES),
	// 				takeUntil(this.destroy$),
	// 			)
	// 			.subscribe({
	// 				next: (partialResults: any) => {
	// 					this.AllClients = this.AllClients.concat(partialResults.recordset.map((clt: any) => ({ ...clt, agent: [partialResults.agent] })));
	// 				},
	// 				complete: () => {
	// 					this.AllClients = Object.values(
	// 						this.AllClients.reduce((p, c) => {
	// 							if (!p[c.ClientId]) {
	// 								p[c.ClientId] = c;
	// 							} else {
	// 								p[c.ClientId].agent = [...p[c.ClientId].agent, ...c.agent];
	// 							}

	// 							return p;
	// 						}, {}),
	// 					);

	// 					resolve();
	// 				},
	// 			});
	// 	});
	// }

	// ChangeCompany() {
	// 	window.scrollTo(0, 0);
	// 	this.AllClientsSearch = [];

	// 	for (let x = 0; x < this.MainAc.length; x++) {
	// 		if (this.MainAc[x].company === JSON.parse(this.form.controls['Company'].value)) {
	// 			// this.AllClients.push(this.MainAc[x])
	// 			this.AllClientsSearch.push(this.MainAc[x]);
	// 		}
	// 	}
	// 	this.AllClients = this.AllClientsSearch;
	// }

	handleBackArrow() {
		if (this.First) {
			history.back();
			return;
		}

		if (this.Second) {
			const mode = this.debtDateControl.value;

			this.refreshSubjects(this.refreshSubjectsIndexFirstPage[mode]);
			this.Second = false;
			this.First = true;

			this.refreshSubjects('allDebtsSum');

			const { mm, yy } = this.selectedDate;

			setTimeout(() => {
				this.handleScrollToRelevantDate(mm, yy);
			}, 0);
			this.selectedDate = { mm: null, yy: null };
		}
	}

	navigateToHovot(e: Event, ClientId: string, company: number) {
		// 	e.stopPropagation();
		// 	this._ss.OneClientInfo = this.AllClients.find(ac => ac.ClientId === ClientId && ac.company === company);
		// 	this._ss.GetOneClientInfoDebt(ClientId).subscribe((res: any) => {
		// 		this._ss.OneClientInfoDebt = res.recordset;
		// 		if (this._ss.OneClientInfoDebt) {
		// 			this._ss.ClientFromDohot = 1;
		// 			this._ss.copyOfAllClientsFromDohotLekohotHovotAdmin = this.AllClients;
		// 			this.router.navigate(['client-hovot']);
		// 		}
		// 	});
	}

	handleOpenPopup(e: Event, client) {
		// 	if (e.target instanceof HTMLTableCellElement) {
		// 		document.body.classList.add('no-scroll');
		// 		this.isLoadingPopup = this.isPopupOpen = true;
		// 		this.selectedClient = client;
		// 		const { ClientId } = client;
		// 		e.stopImmediatePropagation();
		// 		this._ss.HovotByMonth(client.company || 1, ClientId).subscribe((res: any) => {
		// 			this.isLoadingPopup = false;
		// 			this.OneClientHovot = res.recordset;
		// 			this.debtDateControl.setValue(0);
		// 		});
		// 		const relevantClient = this.hovotMappedByClientID[ClientId] ?? [];
		// 		const obj = relevantClient.reduce((prev, curr) => {
		// 			const year = new Date(curr.DebtDocCreateDate).getFullYear();
		// 			const month = new Date(curr.DebtDocCreateDate).getMonth() + 1;
		// 			if (!prev[year + '-' + month]) {
		// 				prev[year + '-' + month] = { tot: 0 };
		// 			}
		// 			prev[year + '-' + month].tot += curr.DebtDocOpenToPay;
		// 			return prev;
		// 		}, {});
		// 		const ob2 = Object.entries(obj).map((entry: any) => ({ yymm: entry[0], tot: entry[1].tot }));
		// 		this.OneClientHovotLdt = ob2;
		// 		this.OneClientHovotDisplay$.next(this.OneClientHovotLdt);
		// 	}
	}

	// handleClosePopup() {
	// 	this.isPopupOpen = false;
	// 	document.body.classList.remove('no-scroll');
	// }

	sortArr = [true, false, false];

	sort(valueToSortBy: string, arrayToSort: string) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		let bool: boolean, i: number;

		switch (valueToSortBy) {
			case 'COD':
				i = 0;
				break;
			case 'Client_Name':
				i = 1;
				break;
			case 'ClientId':
				i = 2;
				break;
			case 'CMC':
				i = 3;
				break;
			case 'CMC-COC+COD':
				i = 4;
				break;
			case 'COC+COD':
				i = 5;
				break;
			case 'COC':
				i = 6;
				break;

			default:
				console.log('I should never return');
				return;
		}

		bool = this.sortArr[i];
		this.sortArr = this.sortArr.map(_ => false);

		this.sortArr[0] = bool;

		if (bool) {
			this[arrayToSort].sort((a, b) => new Intl.Collator('he', opt).compare(b[valueToSortBy], a[valueToSortBy]));
		} else {
			this[arrayToSort].sort((a, b) => new Intl.Collator('he', opt).compare(a[valueToSortBy], b[valueToSortBy]));
		}

		this.sortArr[i] = !bool;
	}

	trackBy(index: number, client: ByDateDisplay): string {
		return client.DebtCustCode;
	}

	refreshSubjects(mode: RefreshSubjectArguements) {
		const arraysMode: Record<typeof mode, any[]> = {
			allDebtsByPay: this.allDebtsByPay,
			allDebtsByCreate: this.allDebtsByCreate,
			allClientsByCreate: this.allDebtsByCreate,
			allClientsByPay: this.allDebtsByPay,
			allDebtsSum: this.First ? this.allDebtsByDate$.value : this.allClientsByDebt$.value,
		};
		const arrayToReduce = arraysMode[mode];
		if (mode === 'allDebtsByPay' || mode === 'allDebtsByCreate') {
			this.allDebtsByDate$.next(
				Object.values(
					arrayToReduce.reduce((prev: Record<string, ByDateDisplay>, curr) => {
						if (!curr.tothov) return prev;
						prev[curr.mm + '-' + curr.yy] ??= { date: curr.mm + '-' + curr.yy, tothov: 0, yy: curr.yy, mm: curr.mm };
						prev[curr.mm + '-' + curr.yy].tothov += curr.tothov;

						return prev;
					}, {}),
				),
			);

			this.allDebtsByDate$.getValue().sort((a, b) => {
				return Intl.Collator('en-IL').compare(a.yy + '' + a.mm, b.yy + '' + b.mm);
			});

			return;
		}

		if (mode === 'allClientsByCreate' || mode === 'allClientsByPay') {
			const { mm, yy } = this.selectedDate;

			this.allClientsByDebt$.next(
				Object.values(
					arrayToReduce.reduce((prev: Record<string, any>, curr: ByDate) => {
						if (curr.mm !== mm || curr.yy !== yy || !curr.tothov) return prev;

						prev[curr.DebtCustCode] ??= { id: curr.DebtCustCode, name: curr.Client_Name, tothov: 0 };
						prev[curr.DebtCustCode].tothov += curr.tothov;

						return prev;
					}, {}),
				),
			);
		}

		if (mode === 'allDebtsSum') {
			this.allDebtsSum$.next(arraysMode[mode].reduce((acc, curr) => acc + curr.tothov, 0));
			return;
		}
	}

	// SearchClear() {
	// 	if (this.loading) return;
	// 	this.AllClients = this.AllClientsSearch;
	// 	this.form.controls.ClientSearch.reset();
	// 	this.form.controls.Company.reset();
	// 	this.agents.setValue([]);

	// 	this.refreshSubjects('allClientsSum');
	// }

	// SearchClient() {
	// 	if (this.loading) return;

	// 	if (this.form.controls['ClientSearch'].value === null) return;

	// 	this.agents.setValue([]);

	// 	window.scrollTo(0, 0);
	// 	this.AllClients = [];

	// 	const clientSearchValue = this.form.controls['ClientSearch'].value.toLowerCase();
	// 	const clientSearchValueLength = clientSearchValue.length;

	// 	if (!clientSearchValue) {
	// 		this.SearchClear();
	// 		return;
	// 	}

	// 	const len = clientSearchValueLength;

	// 	if (len <= 2) {
	// 		for (let i = 0; i < this.AllClientsSearch.length; i++) {
	// 			if (
	// 				(this.AllClientsSearch[i].Client_Name || '').toString().slice(0, len).toLowerCase() === clientSearchValue ||
	// 				(this.AllClientsSearch[i].ClientId || '').toString().slice(0, len).toLowerCase() === clientSearchValue
	// 			) {
	// 				this.AllClients.push(this.AllClientsSearch[i]);
	// 			}
	// 		}
	// 	}

	// 	if (len > 2) {
	// 		const splitValue = clientSearchValue.split(' ');

	// 		for (let i = 0; i < this.AllClientsSearch.length; i++) {
	// 			let counter = 0;

	// 			const clientNameWithoutSpaces = (this.AllClientsSearch[i].Client_Name || '').replace(/\s/g, '').toLowerCase(),
	// 				clientIdWithoutSpaces = (this.AllClientsSearch[i].ClientId || '').replace(/\s/g, '').toLowerCase();

	// 			// V8 optimizes this if statement, maybe
	// 			if (typeof clientIdWithoutSpaces === 'string' && typeof clientNameWithoutSpaces === 'string') {
	// 				for (let j = 0; j < splitValue.length; j++) {
	// 					if ((clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) || (clientIdWithoutSpaces && clientIdWithoutSpaces.indexOf(splitValue[j]) > -1)) {
	// 						counter++;
	// 					}
	// 				}
	// 			}

	// 			if (counter === splitValue.length) {
	// 				this.AllClients.push(this.AllClientsSearch[i]);
	// 			}
	// 		}
	// 	}

	// 	this.refreshSubjects('allClientsSum');
	// }

	// handleAdvancedSearch(action: 'clear' | 'all' | 'single') {
	// 	this.form.controls['ClientSearch'].setValue('');

	// 	if (action !== 'single') {
	// 		this.AllClients = this.AllClientsSearch;
	// 	} else {
	// 		if (this.agents.value && this.agents.value.length) {
	// 			this.AllClients = this.AllClientsSearch.filter(client => {
	// 				for (const a of client.agent) {
	// 					if (this.agents.value.find(ag => ag.AgentID === a)) {
	// 						return true;
	// 					}
	// 				}
	// 				return false;
	// 			});
	// 		} else {
	// 			this.AllClients = this.AllClientsSearch;
	// 		}
	// 	}

	// 	this.refreshSubjects('allClientsSum');
	// }

	// sortByChecked() {
	// 	const checkedSet = new Set(this.checkedArray);
	// 	this.AllClients.sort(a => {
	// 		if (checkedSet.has(a)) {
	// 			return -1;
	// 		}

	// 		return 0;
	// 	});
	// }

	handleClickOnDate(date: ByDateDisplay) {
		const { mm, yy } = date;

		if (!date.mm || !date.yy) return;

		this.selectedDate = { mm, yy };

		const mode = this.debtDateControl.value === 'by-create' ? 'allClientsByCreate' : 'allClientsByPay';

		this.refreshSubjects(mode);

		this.First = false;
		this.Second = true;
		this.refreshSubjects('allDebtsSum');

		window.scroll(0, 0);
	}
	handleClickOnClient(client: ByClient) {
		console.log(client);
		const result = this.clientsFromStorage.find(c => c.ClientId === client.id);
		if (result) {
			this._ss.OneClientInfo = result;
			this._router.navigate(['client-card']);
		}
		// const { mm, yy } = date;
		// if (!date.mm || !date.yy) return;
		// this.selectedDate = { mm, yy };
		// const mode = this.debtDateControl.value === 'by-create' ? 'allDebtsByCreate' : 'allDebtsByPay';
		// this.refreshSubjects(mode);
		// this.First = false;
		// this.Second = true;
	}

	getByDate(mode: DebtMode) {
		this._loading.changeLoadingStatuses({ isLoading: true });

		const dictionary = {
			local: new BehaviorSubject<SQLResponse<ByDate>>(mockResponse).pipe(take(1)),
			production: this._ss.getAllDebtByDates(mode).pipe(takeUntil(this.destroy$)),
		};

		const method = this.isLocal ? dictionary['local'] : dictionary['production'];

		if (this.isLocal) {
			console.log('using mock response because on local');
		}

		method.subscribe({
			next: res => {
				if (typeof res === 'string') return alert('ישנה תקלה בשרת');

				if (mode === 'by-create') {
					this.allDebtsByCreate = res.recordset;
					if (this.First) this.refreshSubjects('allDebtsByCreate');
					else this.refreshSubjects('allClientsByCreate');
				}

				if (mode === 'by-pay') {
					this.allDebtsByPay = res.recordset;
					if (this.First) this.refreshSubjects('allDebtsByPay');
					else this.refreshSubjects('allClientsByPay');
				}

				this.refreshSubjects('allDebtsSum');

				this.loading = false;
				this._loading.changeLoadingStatuses({ isLoading: false });
				this.shouldScrollToDate = true;

				setTimeout(() => {
					this.handleScrollToRelevantDate();
				}, 0);
			},
			error: err => {
				alert('ישנה תקלת שרת');
				history.back();
			},
		});
	}

	handleScrollToRelevantDate(month = new Date().getMonth() + 1, year = new Date().getFullYear()) {
		const nodes = this.row.toArray();

		const relevantRow = nodes.find(node => node.nativeElement.children[0].textContent === `${month}-${year}`);

		if (relevantRow) {
			relevantRow.nativeElement.scrollIntoView({ block: 'center' });
			this.shouldScrollToDate = false;
		}
	}

	setupFormFunctionality() {
		this.debtDateControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
			next: val => {
				if (this.First) {
					if (val === 'by-create') {
						if (!this.allDebtsByCreate?.length) {
							this.getByDate('by-create');
						} else {
							this.refreshSubjects('allDebtsByCreate');
						}
					} else {
						this.refreshSubjects('allDebtsByPay');
					}
					this.refreshSubjects('allDebtsSum');
				}

				if (this.Second) {
					if (val === 'by-create') {
						if (!this.allDebtsByCreate?.length) {
							this.getByDate('by-create');
							// this.refreshSubjects('allClientsByCreate');
						} else {
							this.refreshSubjects('allClientsByCreate');
						}
					} else {
						this.refreshSubjects('allClientsByPay');
					}
					this.refreshSubjects('allDebtsSum');
				}
			},
		});
	}
}
