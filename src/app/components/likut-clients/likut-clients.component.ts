import { Component, OnInit, HostListener, OnDestroy, ViewChild, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, catchError, defaultIfEmpty, interval, Observable, reduce, startWith, Subject, takeUntil, throwError } from 'rxjs';
import { Time, UtilService } from 'src/app/services/util.service';
import { MsgType } from 'src/app/Interfaces/alerts';
import { AlertService } from 'src/app/services/alert.service';
import { LoadingService } from 'src/app/services/loading.service';
import { LikutFromSql, LikutMainSQL, LikutDisplayMain, LikutDisplayTeuda, LikutSubSQL } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';
import { environment } from 'src/environments/environment';
import responseSample from './likut-response-sample.json';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { TruckLoadingDisplay, TruckLoadingMainSQL, TruckLoadingSubSQL } from 'src/app/Interfaces/truck-loading';
import { TextService } from 'src/app/services/text.service';

type clientIDWithStatusAndAddressAndCity = string;
type DocNum = string;
type TeudaNum = string;

type clientId = string;

@Component({
	selector: 'app-likut-clients',
	templateUrl: './likut-clients.component.html',
	styleUrls: ['./likut-clients.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikutClientsComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		public _fb: FormBuilder,
		private _alert: AlertService,
		private _loading: LoadingService,
		private _router: Router,
		public _likut: LikutService,
		public _truckLoading: TruckLoadingService,
		public _text: TextService,
		private _util: UtilService,
	) {}

	form = this._fb.nonNullable.group({
		ClientSearch: [''],
	});
	AllClients: Record<clientId, { clientName: string; clientId: string }> = {};

	AllProducts;
	Loading = false;
	hasReports = false;

	allTeudot: LikutFromSql[] = [];
	allTeudotObject$: BehaviorSubject<Record<clientIDWithStatusAndAddressAndCity, Record<TeudaNum, LikutFromSql[]>>> = new BehaviorSubject({});
	teudotDisplay$: BehaviorSubject<LikutDisplayTeuda[]> = new BehaviorSubject([]);

	allTeudotNewRoute: LikutMainSQL[] = [];
	allTeudotNewRouteObject$: BehaviorSubject<Record<clientIDWithStatusAndAddressAndCity, Record<TeudaNum, LikutMainSQL[]>>> = new BehaviorSubject({});
	allTeudotNewRouteTeudotDisplay$: BehaviorSubject<LikutDisplayMain[]> = new BehaviorSubject([]);

	allTruckLoadingTeudot: TruckLoadingMainSQL[] = [];
	allTruckLoadingTeudotObject$: BehaviorSubject<Record<clientIDWithStatusAndAddressAndCity, Record<DocNum, TruckLoadingMainSQL>>> = new BehaviorSubject({});
	allTruckLoadingTeudotDisplay$: BehaviorSubject<TruckLoadingDisplay[]> = new BehaviorSubject([]);

	dateString = Intl.DateTimeFormat('he-il', { year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).format(+new Date());

	Date = new Date(new Date().getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds);

	totalTasks$ = new BehaviorSubject(0);
	totalTasksCompleted$ = new BehaviorSubject(0);

	status$ = new BehaviorSubject(this._text.store.updatingGeneral);
	SearchErrorPop = false;
	OrderTypeList = false;
	shopFilterPop = false;

	HasMultipleCompanys;
	online = window.navigator.onLine;

	Datetwo;

	datedate = '';
	datetime = '';

	showSortPopupSanen = false;

	DateUpdate = new Date();

	Datee;

	Admin;

	NavigateToClientSection = null;

	ShowSapakim = false;

	LoadingClient = false;

	ManualUpdate = 'false';
	Updating = 'false';

	AllUpdatesArray = [];

	windowWidth = innerWidth;

	destroy$ = new Subject<void>();

	zoomLevel = this.windowWidth > 767 && this.windowWidth < 1099 ? 1.2 : 1;

	itemSize = this.windowWidth > 768 ? 80 : 70;

	isLocal = !environment.production;

	isLikut = location.pathname.includes('likut');
	isTruckLoading = location.pathname.includes('truck-loading');

	isOnlyForPassword = location.pathname.includes('password');

	savedOrders = [];

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

	async ngOnInit() {
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) this._router.navigate(['login']);

		console.log('before ls check', performance.now());

		if (localStorage.getItem('Updating') === null) {
			const ls5 = localStorage.getItem('AllProducts');

			if (ls5 !== null) {
				this._ss.ProductCompany = JSON.parse(decompress(ls5));
			}
		}
		const ls6 = localStorage.getItem('allTeudot');
		if (ls6) {
			this.allTeudot = JSON.parse(decompress(ls6)) as LikutFromSql[];
			// console.log(this.allTeudot);
		}

		// const savedTruckLoading = Object.keys(localStorage)
		// 	.filter(key => key.includes('TRCK'))
		// 	.map(key => localStorage[key]);

		// if (savedTruckLoading.length) {
		// 	this.savedOrders = savedTruckLoading;
		// }

		const updateTasks = interval(1000 * 60 * 5);

		if (this.isLikut) {
			this._likut.refreshAllAdminTypes();

			if (this._likut.isCheckerAgent) {
				this._text.store.mainTasks = 'משימות בדיקה';
			}
			this._likut.likutOpened = [];
			this._likut.resetLikutState();

			updateTasks.pipe(takeUntil(this.destroy$)).subscribe(async () => {
				await this.updateLikut();
			});
		}

		if (this.isTruckLoading) {
			this._truckLoading.refreshAllAdminTypes();
			updateTasks.pipe(takeUntil(this.destroy$)).subscribe(async () => {
				await this.updateTruckLoadingTasks();
			});
		}

		if (localStorage.getItem('ManualUpdate') !== null) {
			this.ManualUpdate = localStorage.getItem('ManualUpdate');
		}

		if (localStorage.getItem('Updating') !== null) {
			this.Updating = localStorage.getItem('Updating');
		}

		if (localStorage.getItem('CustNum') !== null) {
			this._ss.CustNum = localStorage.getItem('CustNum');
		}

		this.online = window.navigator.onLine;

		if (localStorage.getItem('lastupdate') === null) this._router.navigate(['home']);

		this.Datetwo = JSON.parse(localStorage.getItem('lastupdate'));
		this.datedate = this.Date.toString().slice(0, 10);
		this.datetime = this.Date.toString().slice(11, 20);

		if (this.Datetwo?.toString().slice(0, 10) !== this.Date.toISOString().toString().slice(0, 10)) this._router.navigate(['home']);

		if (localStorage.getItem('Updating') === null && this.online && localStorage.getItem('refresh') !== null) {
			this.Datee = localStorage.getItem('refresh');
			this.Datee = JSON.parse(this.Datee);

			if (this.Datee.toString().slice(0, 13) !== this.DateUpdate.toISOString().toString().slice(0, 13)) {
				localStorage.setItem('refresh', JSON.stringify(this.Date.toISOString()));

				if (this._ss.CustomerInformation.CustChangeCss6 === '1') {
					localStorage.setItem('lastupdate', '0');
					localStorage.setItem('ManualUpdate', 'true');
				}
			}
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		if (this.Updating !== 'false') {
			localStorage.removeItem('ManualUpdate');
			localStorage.removeItem('Updating');
			localStorage.removeItem('SelectHearot');

			this.Loading = true;

			if (this.ManualUpdate === 'false') {
				localStorage.removeItem('DailyOrder');
				localStorage.removeItem('FinishBikor');
				localStorage.removeItem('LocalSaveTrucksSent');
			}

			const updateNearFinish = this._text.store.updateNearFinish;
			const connectionError = this._text.store.taskConnectionError;

			try {
				await new Promise<void>((resolve, reject) => {
					this._ss
						.getAllProductsWithoutAgent(this.isTruckLoading ? 'truckLoading' : 'likut')
						.pipe(catchError(() => throwError(() => reject())))
						.subscribe({
							next: res => {
								if (typeof res === 'string') {
									return reject();
								}

								localStorage.setItem('AllProducts', compress(JSON.stringify(res.recordset)));
								localStorage.setItem('lastupdate', JSON.stringify(this.Date.toISOString()));
								localStorage.setItem('refresh', JSON.stringify(this.Date.toISOString()));

								this._loading.changeLoadingStatuses({ newMessage: 'מעדכן פרמטרים...' });

								resolve();
							},
						});
				});
			} catch (error) {
				alert(connectionError);

				if (this._ss.isMovingToDohot) {
					let route = 'dohot';

					this._router.navigate([route], { replaceUrl: true });
					return;
				}

				window.location.reload();
			}

			try {
				await new Promise<void>(resolve => {
					this._ss
						.GetCustInfo(this._ss.CustomerInformation.CustNum)
						.pipe(catchError(() => throwError(() => resolve())))
						.subscribe({
							next: (res: any) => {
								if (res === 'ConnectionError' || res === 'RequestError' || !res.recordset.length) return resolve();

								localStorage.setItem('CustomerInformation', compress(JSON.stringify(res.recordset[0])));

								this._loading.changeLoadingStatuses({ newMessage: 'מעדכן התראות...' });

								resolve();
							},
						});
				});

				await new Promise<void>(resolve => {
					this._ss
						.getAlerts()
						.pipe(catchError(() => throwError(() => resolve())))
						.subscribe({
							next: res => {
								if (res !== 'ConnectionError' && res !== 'RequestError') {
									this._alert.Alerts = res.recordset.map(alert => ({ ...alert, JSON: typeof alert.JSON === 'string' ? JSON.parse(alert.JSON) : alert.JSON }));
									localStorage.setItem('Alerts', compress(JSON.stringify(this._alert.Alerts)));
								}

								resolve();
							},
						});
				});

				this.status$.next(updateNearFinish);
				this._loading.changeMessageBackToDefault();

				setTimeout(() => {
					window.location.reload();
				}, 700);
			} catch (error) {
				this.status$.next(updateNearFinish);
				setTimeout(() => {
					window.location.reload();
				}, 300);
			}
		} else {
			this._alert.handleAlertLogic(MsgType.afterUpdateLocal.msgType);

			if (this.isLikut) {
				await this.updateLikut(true);
			}

			if (this.isTruckLoading) {
				await this.updateTruckLoadingTasks(true);
			}

			const root: HTMLElement = document.querySelector(':root');
			const { MainColorCompany2, MainColor } = this._ss.CustomerInformation;
			if (this._ss.CompanyNum > 1 && MainColorCompany2 && MainColorCompany2 !== '0') {
				if (root) {
					root.style.setProperty('--main-color', MainColorCompany2);
					root.style.setProperty('--main-color-alpha', `${MainColorCompany2}70`);
					root.style.setProperty('--secondary-color', 'black');
				}
			} else {
				if (root) {
					root.style.setProperty('--main-color', MainColor);
					root.style.setProperty('--main-color-alpha', `${MainColor}70`);
					root.style.setProperty('--secondary-color', 'white');
				}
			}
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
		this._loading.changeLoadingStatuses({ isLoading: false });
	}

	MoveToDailyReport() {
		this._router.navigate(['daily-report']);
	}

	MoveToDohot() {
		this._router.navigate(['dohot'], { replaceUrl: true });
	}

	BackToHome() {
		this._router.navigate(['home']);
	}

	handleNavigateToProductsPage() {
		this._alert.handleAlertLogic(MsgType.enterProductsFromHour.msgType);
		this._router.navigate(['products']);
	}

	buildAllLikutTeudotObject(buildAllClients = false) {
		if (this._likut.isLikutAppActiveWithAlternateRoutes$) {
			this.allTeudotNewRouteObject$.next(
				this.allTeudotNewRoute.reduce((p, c) => {
					if (buildAllClients) {
						this.AllClients[c.Client_Id] = { clientName: c.Client_Name, clientId: c.Client_Id };
					}
					const displaySeparator = `${c.Client_Id},${c.LikutStatus},${(c.Address || '') + (c.City || '')}`;
					p[displaySeparator] ||= {};
					p[displaySeparator][c.TeudaNum] ||= [];
					p[displaySeparator][c.TeudaNum].push(c);

					return p;
				}, {}),
			);
			console.log(this.allTeudotNewRouteObject$.value);
			return;
		}
		this.allTeudotObject$.next(
			this.allTeudot.reduce((p, c) => {
				if (buildAllClients) {
					this.AllClients[c.Client_Id] = { clientName: c.Client_Name, clientId: c.Client_Id };
				}
				if (c.LikutStatus !== '6' && c.LikutStatus !== '0') {
					p[c.Client_Id + ',' + c.LikutStatus] ||= {};
					p[c.Client_Id + ',' + c.LikutStatus][c.TeudaNum] ||= [];
					p[c.Client_Id + ',' + c.LikutStatus][c.TeudaNum].push(c);
				}
				return p;
			}, {}),
		);
	}

	handleUpdateTasks() {
		if (this.isTruckLoading) {
			this.updateTruckLoadingTasks();
			return;
		}

		this.updateLikut();
	}

	async updateLikut(buildAllClients = false, onlyAssigned = true) {
		this._ss.closeMenu();
		await new Promise<void>((resolve, reject) => {
			this._loading.changeLoadingStatuses({ newMessage: `${this._text.store.updatingTasks}...` });
			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
				let role: Parameters<typeof this._ss.getAllTeudotForLikutNewRoute>[0]['role'] = 'melaket';

				if (this._likut.isCheckerAgent) {
					role = 'checker';
					onlyAssigned = false;
				}
				this._ss
					.getAllTeudotForLikutNewRoute({ role, assigned: onlyAssigned })
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res === 'string') return resolve();

							this.allTeudotNewRoute = res.recordset;

							console.log(res);

							resolve();
						},
						error: () => {
							alert(this._text.store.taskConnectionError);
							this._router.navigate(['home'], { replaceUrl: true });
						},
					});
			} else {
				const queries = {
					from: 14,
				} as Parameters<typeof this._ss.getAllTeudotForLikut>[0];
				if (onlyAssigned && !this._likut.isCheckerAgent) {
					queries.assignedTo = this._ss.AgentIdConnected as string;
				}
				this._ss
					.getAllTeudotForLikut(queries)
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res === 'string') return resolve();

							this.allTeudot = res.recordset;

							console.log(res);

							resolve();
						},
						error: () => {
							alert(this._text.store.taskConnectionError);
							this._router.navigate(['home'], { replaceUrl: true });
						},
					});
			}
		});

		this.buildAllLikutTeudotObject(buildAllClients);

		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.refreshSubject('teudotNewRouteDisplay');

			this.refreshSubject('totalLikutNewRoute');
			return;
		}

		this.refreshSubject('teudotDisplay');

		this.refreshSubject('totalLikut');
	}

	async updateTruckLoadingTasks(buildAllClients = false, onlyAssigned = false) {
		this._ss.closeMenu();

		if (this.isTruckLoading) {
			onlyAssigned = true;
		}
		await new Promise<void>((resolve, reject) => {
			this._loading.changeLoadingStatuses({ newMessage: `${this._text.store.updatingTasks}...` });
			if (this._truckLoading.isTruckLoadingManager) {
				this._truckLoading
					.getAllTruckLoadingTasksForMain('password')
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res === 'string') return resolve();

							this.allTruckLoadingTeudot = res.recordset;

							resolve();
						},
						error: () => {
							alert(this._text.store.taskConnectionError);
							this._router.navigate(['home'], { replaceUrl: true });
						},
					});
				return;
			}
			this._truckLoading
				.getAllTruckLoadingTasksForMain('clientsTask', onlyAssigned ? this._ss.AgentIdConnected : null)
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') return resolve();

						this.allTruckLoadingTeudot = res.recordset;

						resolve();
					},
					error: () => {
						alert(this._text.store.taskConnectionError);
						this._router.navigate(['home'], { replaceUrl: true });
					},
				});
		});

		this.buildAllTruckTeudotObject(buildAllClients);

		this.refreshSubject('truckLoadingDisplay');

		this.refreshSubject('truckLoadingTotals');
	}

	buildAllTruckTeudotObject(buildAllClients = false) {
		this.allTruckLoadingTeudotObject$.next(
			this.allTruckLoadingTeudot.reduce((p, c) => {
				if (buildAllClients) {
					this.AllClients[c.ClientID] = { clientName: c.ClientName, clientId: c.ClientID };
				}

				p[c.ClientID + ',' + c.LoadingStatus + c.Address + c.City] ||= {};
				p[c.ClientID + ',' + c.LoadingStatus + c.Address + c.City][c.DocNum] = c;

				return p;
			}, {}),
		);
	}

	async checkIfLikutNewRoutesCompleted(task: LikutDisplayMain) {
		const teudaNumArray = Object.keys(task.teudot);
		return await new Promise<false | string[]>((resolve, reject) => {
			this._ss
				.getLikutByTeudaNumMain(teudaNumArray, 'get')
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						console.log(res);
						if (typeof res === 'string') {
							return reject(res);
						}

						const isAlreadyOpen = res.recordset.find(task => task.OpenedBy && task.OpenedBy !== '0' && task.OpenedBy !== this._ss.AgentIdConnected);

						if (isAlreadyOpen) {
							return resolve(false);
						}

						resolve(teudaNumArray);
					},
					error: err => {
						console.log(err);
						reject();
					},
				});
		});
	}

	async checkIfTruckTaskCompleted(task: TruckLoadingDisplay) {
		const docnumArray = Object.keys(task.teudot);
		return await new Promise<false | string[]>((resolve, reject) => {
			this._truckLoading
				.getOneMainTruckLoadingTask({ docnums: docnumArray })
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						console.log(res);
						if (typeof res === 'string') {
							return reject(res);
						}

						const isAlreadyOpen = res.recordset.find(task => task.OpenedBy && task.OpenedBy !== '0' && task.OpenedBy !== this._ss.AgentIdConnected);

						if (isAlreadyOpen) {
							return resolve(false);
						}

						resolve(docnumArray);
					},
					error: err => {
						console.log(err);
						reject();
					},
				});
		});
	}

	async getOneTruckTaskFromLoadingSub(docnums: string[]) {
		return await new Promise<TruckLoadingSubSQL[]>((resolve, reject) => {
			this._truckLoading
				.getOneSubTruckLoadingTask({ docnums })
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') {
							return reject();
						}

						resolve(res.recordset);
					},
					error: err => {
						console.log(err);
						reject();
					},
				});
		});
	}

	async getOneTaskFromLikutSub(docnums: string[]) {
		return await new Promise<LikutSubSQL[]>((resolve, reject) => {
			this._ss
				.getLikutByTeudaNumSub(docnums)
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') {
							return reject();
						}

						resolve(res.recordset);
					},
					error: err => {
						console.log(err);
						reject();
					},
				});
		});
	}

	async checkIfCompleted(likut: LikutDisplayTeuda | LikutDisplayMain): Promise<string | LikutFromSql[]> {
		const teudaArray = new Set(
			Object.values(likut.teudot)
				.flat(1)
				.map(t => t.TeudaNum),
		);

		console.log(teudaArray, likut);
		return await new Promise((resolve, reject) => {
			this._ss
				.getAllTeudotForLikut({ teudanum: [...teudaArray] })
				.pipe(
					takeUntil(this.destroy$),
					catchError(() => throwError(() => reject())),
				)
				.subscribe({
					next: res => {
						if (typeof res === 'string') {
							return reject();
						}

						const isAlreadyOpen = res.recordset.find(teuda => teuda.OpenedBy && teuda.OpenedBy !== '0' && teuda.OpenedBy !== this._ss.AgentIdConnected);

						if (isAlreadyOpen) {
							return resolve(isAlreadyOpen.OpenedBy);
						}

						resolve(res.recordset);
					},
					error: () => {
						reject();
					},
				});
		});
	}

	async markLikutAsOpened(likut: LikutDisplayTeuda | LikutDisplayMain): Promise<void> {
		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			return await new Promise((resolve, reject) => {
				const teudaNums = Object.keys(likut.teudot);
				this._ss
					.getLikutByTeudaNumMain(teudaNums, 'mark')
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res === 'string') {
								return reject();
							}
							resolve();
						},
						error: () => {
							reject();
						},
					});
			});
		}
		return await new Promise((resolve, reject) => {
			const teudaNums = Object.keys(likut.teudot);
			this._ss
				.patchTeudaForLikut({ TeudaNum: teudaNums, OpenedBy: this._ss.AgentIdConnected })
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') {
							return reject();
						}
						resolve();
					},
					error: () => {
						reject();
					},
				});
		});
	}

	async markTruckLoadingTaskAsOpenedOrFree(DocNum: string[], OpenedBy = this._ss.AgentIdConnected): Promise<void> {
		return await new Promise((resolve, reject) => {
			this._truckLoading
				.markTaskAsOpenedByAgent({ DocNum, OpenedBy })
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') {
							return reject();
						}
						resolve();
					},
					error: () => {
						reject();
					},
				});
		});
	}

	refreshSubject(type: 'teudotDisplay' | 'totalLikut' | 'truckLoadingDisplay' | 'truckLoadingTotals' | 'teudotNewRouteDisplay' | 'totalLikutNewRoute') {
		if (type === 'teudotDisplay' || type === 'totalLikut') {
			this.handleRefreshLikutSubjects(type);
			return;
		}
		if (type === 'teudotNewRouteDisplay' || type === 'totalLikutNewRoute') {
			this.handleRefreshLikutSubjectsWithNewRoutes(type);
			return;
		}

		if (type === 'truckLoadingDisplay' || type === 'truckLoadingTotals') {
			this.handleRefreshTruckLoadingSubjects(type);
		}
	}

	handleRefreshLikutSubjectsWithNewRoutes(type: 'teudotNewRouteDisplay' | 'totalLikutNewRoute') {
		const values: LikutDisplayMain[] = Object.entries(this.allTeudotNewRouteObject$.value).map(([clientidWithCommaAndAddress, teudot]) => {
			const innerValues = Object.values(teudot),
				clientid = clientidWithCommaAndAddress.split(',')[0],
				clientName = innerValues[0][0].Client_Name,
				address = innerValues[0][0].Address,
				city = innerValues[0][0].City,
				status = innerValues[0][0].LikutStatus,
				quantitiesMatch = innerValues[0][0].QuantitiesMatch;
			let totalRow = 0,
				totalTeudot = 0;

			for (const teuda of innerValues) {
				totalRow += +teuda[0].TotalLines;
				totalTeudot++;
			}

			const finalValues: LikutDisplayMain = { clientid, totalRow, totalTeudot, teudot, clientName, status, address, city, quantitiesMatch: !!quantitiesMatch };

			return finalValues;
		});

		if (type === 'teudotNewRouteDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const clients = !len
				? this.AllClients
				: Object.values(this.AllClients)
						.filter(client => {
							if (len && len <= 2) {
								if ((client.clientName ?? '').toLowerCase().slice(0, len) === clientSearchValue || (client.clientId ?? '').toLowerCase().slice(0, len) === clientSearchValue) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = client.clientName.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = client.clientId.replace(/\s/g, '').toLowerCase();

								// V8 optimizes this if statement
								if (typeof clientNameWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if ((clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) || (clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1)) {
											counter++;
										}
									}
								}

								if (counter === splitValue.length) {
									return true;
								}

								return false;
							}
							return true;
						})
						.reduce((p, c) => {
							p[c.clientId] = c;
							return p;
						}, {});

			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
				console.log(values);
				this.allTeudotNewRouteTeudotDisplay$.next(
					values.filter(cl => {
						return cl.totalRow && clients[cl.clientid];
					}),
				);
				return;
			}
		}

		if (type === 'totalLikutNewRoute') {
			const filtered = values.filter(cl => cl.totalRow);
			this.totalTasks$.next(filtered.length);
			const completedStatusArray = new Set();
			if (this._likut.isMelaketAgent) {
				completedStatusArray.add('2');
			}
			if (this._likut.isCheckerAgent) {
				completedStatusArray.add('3');
			}
			this.totalTasksCompleted$.next(filtered.filter(likut => completedStatusArray.has(likut.status)).length);
			return;
		}
	}

	handleRefreshLikutSubjects(type: 'teudotDisplay' | 'totalLikut') {
		const displayTheseStatusesSet = new Set<string>();

		const values = Object.entries(this.allTeudotObject$.value).map(([clientidWithCommaAndAddress, teudot]) => {
			const innerValues = Object.values(teudot),
				clientid = clientidWithCommaAndAddress.split(',')[0];
			let totalRow = 0,
				totalTeudot = 0,
				clientName = innerValues[0][0].Client_Name,
				status = innerValues[0][0].LikutStatus;

			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			} else {
				for (const teuda of innerValues) {
					totalRow += +(teuda as LikutFromSql[]).length;
					totalTeudot++;
				}
			}

			const finalValues = { clientid, totalRow, totalTeudot, teudot, clientName, status };

			return finalValues;
		});

		if (type === 'teudotDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const clients = !len
				? this.AllClients
				: Object.values(this.AllClients)
						.filter(client => {
							if (len && len <= 2) {
								if ((client.clientName ?? '').toLowerCase().slice(0, len) === clientSearchValue || (client.clientId ?? '').toLowerCase().slice(0, len) === clientSearchValue) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = client.clientName.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = client.clientId.replace(/\s/g, '').toLowerCase();

								// V8 optimizes this if statement
								if (typeof clientNameWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if ((clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) || (clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1)) {
											counter++;
										}
									}
								}

								if (counter === splitValue.length) {
									return true;
								}

								return false;
							}
							return true;
						})
						.reduce((p, c) => {
							p[c.clientId] = c;
							return p;
						}, {});

			this.teudotDisplay$.next(
				values.filter(cl => {
					return cl.totalRow && clients[cl.clientid] && displayTheseStatusesSet.has(cl.status);
				}),
			);
			return;
		}

		if (type === 'totalLikut') {
			const filtered = values.filter(cl => cl.totalRow && displayTheseStatusesSet.has(cl.status));
			this.totalTasks$.next(filtered.length);
			const completedStatusArray = new Set();
			if (this._likut.isMelaketAgent) {
				completedStatusArray.add('2');
			}
			if (this._likut.isCheckerAgent) {
				completedStatusArray.add('3');
			}
			this.totalTasksCompleted$.next(filtered.filter(likut => completedStatusArray.has(likut.status)).length);
			return;
		}
	}

	handleRefreshTruckLoadingSubjects(type: 'truckLoadingDisplay' | 'truckLoadingTotals') {
		const values = Object.entries(this.allTruckLoadingTeudotObject$.value).map(([clientidWithComma, teudotObject]) => {
			const innerValues = Object.values(teudotObject),
				clientid = clientidWithComma.split(',')[0],
				totalTeudot = innerValues.length,
				clientName = innerValues[0].ClientName,
				status = innerValues[0].LoadingStatus,
				totalRow = innerValues.reduce((p, c) => p + +c.RowsNum, 0),
				address = (innerValues[0].Address && innerValues[0].Address && innerValues[0].Address + ', ' + innerValues[0].City) || innerValues[0].Address || innerValues[0].City || '';

			const finalValues = { clientid, totalTeudot, teudot: teudotObject, totalRow, clientName, status, address };

			return finalValues;
		});

		if (type === 'truckLoadingDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const clients = !len
				? this.AllClients
				: Object.values(this.AllClients)
						.filter(client => {
							if (len < 3) {
								return (client.clientName ?? '').toLowerCase().slice(0, len) === clientSearchValue || (client.clientId ?? '').toLowerCase().slice(0, len) === clientSearchValue;
							}

							const splitValue = clientSearchValue.split(' ');

							let counter = 0;

							const clientNameWithoutSpaces = client.clientName.replace(/\s/g, '').toLowerCase(),
								clientidWitoutSpaces = client.clientId.replace(/\s/g, '').toLowerCase();

							// V8 optimizes this if statement
							if (typeof clientNameWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string') {
								for (let i = 0; i < splitValue.length; i++) {
									if ((clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[i]) > -1) || (clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[i]) > -1)) {
										counter++;
									}
								}
							}

							if (counter === splitValue.length) {
								return true;
							}

							return false;
						})
						.reduce((p, c) => {
							p[c.clientId] = c;
							return p;
						}, {});

			this.allTruckLoadingTeudotDisplay$.next(len ? values.filter(v => clients[v.clientid]) : values);
			return;
		}

		if (type === 'truckLoadingTotals') {
			this.totalTasks$.next(values.length);
			const completedStatusArray = new Set('1');

			this.totalTasksCompleted$.next(values.filter(likut => completedStatusArray.has(likut.status)).length);
			return;
		}
	}

	async handleClicked(task: LikutDisplayTeuda | TruckLoadingDisplay | LikutDisplayMain, mode: 'likut' | 'truckLoading' | 'likutNewRoutes' = 'likut') {
		if (mode === 'likut') {
			if (!this._likut.isLikutAppActive$.value) throw 'Likut app isnt active, did you mean to do this?';
			this.handleLikutClicked(task as LikutDisplayTeuda);
			return;
		}
		if (mode === 'likutNewRoutes') {
			if (!this._likut.isLikutAppActiveWithAlternateRoutes$.value) throw 'New Routes likut app isnt active, did you mean to do this?';
			this.handleLikutNewRoutesClicked(task as LikutDisplayMain);
			return;
		}

		if (!this._truckLoading.isTruckLoadingAppActive$.value) throw 'TruckLoading app isnt active, did you mean to do this?';
		if (this.isOnlyForPassword) {
			const { Address, City, ClientID } = Object.values(task.teudot as Record<DocNum, TruckLoadingMainSQL>)[0];

			const password = await this._util.getPasswordPIN({ AgentID: Address + City, CompanyNumber: ClientID });

			prompt('הסיסמה היא', password);
			return;
		}
		this.handleTruckLoadingClicked(task as TruckLoadingDisplay);
	}

	async handleLikutClicked(likut: LikutDisplayTeuda) {
		if ((likut.status === '2' && this._likut.isMelaketAgent) || (likut.status === '3' && this._likut.isCheckerAgent)) {
			return;
		}
		try {
			const likutResponse = await this.checkIfCompleted(likut);

			if (!Array.isArray(likutResponse)) {
				this._alert.customAlert([
					{ Active: '0', Company: 1, CreateDate: '', Extra1: '', Extra2: '', ID: 0, JSON: {}, Msg: `${this._text.store.alreadyOpenedByMsg} ${likutResponse}`, MsgType: '1000', Name: '' },
				]);
				return;
			}

			this._likut.likutOpened = likutResponse;
			await this.markLikutAsOpened(likut);
			this._router.navigate(['likut', 'tasks']);
		} catch (error) {
			console.log(error);
			this._likut.likutOpened = [];
			alert(this._text.store.taskConnectionError);
		}
	}

	async handleLikutNewRoutesClicked(task: LikutDisplayMain) {
		try {
			console.log(task);
			if ((task.status === '2' && this._likut.isMelaketAgent) || (task.status === '3' && this._likut.isCheckerAgent)) {
				return;
			}
			const likutRespose = await this.checkIfLikutNewRoutesCompleted(task);

			if (likutRespose === false) {
				this._alert.customAlert([
					{ Active: '0', Company: 1, CreateDate: '', Extra1: '', Extra2: '', ID: 0, JSON: {}, Msg: `${this._text.store.alreadyOpenedByMsg} ${likutRespose}`, MsgType: '1000', Name: '' },
				]);
				return;
			}

			const likutSub = await this.getOneTaskFromLikutSub(likutRespose);

			this._likut.likutOpenedNewRoutesState = { task, sub: likutSub };
			await this.markLikutAsOpened(task);

			this._router.navigate(['likut', 'tasks']);
		} catch (error) {
			console.log(error);
			this._likut.resetLikutState();
			alert(this._text.store.taskConnectionError);
		}
	}

	async handleTruckLoadingClicked(task: TruckLoadingDisplay) {
		if (task.status === '1') return;

		try {
			const truckReponse = await this.checkIfTruckTaskCompleted(task);

			if (truckReponse === false) {
				this._alert.customAlert([
					{ Active: '0', Company: 1, CreateDate: '', Extra1: '', Extra2: '', ID: 0, JSON: {}, Msg: `${this._text.store.alreadyOpenedByMsg} ${truckReponse}`, MsgType: '1000', Name: '' },
				]);
				return;
			}

			const truckSub = await this.getOneTruckTaskFromLoadingSub(truckReponse);

			if (!truckSub.length) {
				await this.markTruckLoadingTaskAsOpenedOrFree(truckReponse, null);
				alert(this._text.store.taskConnectionErrorSpecific);
				return;
			}

			this._truckLoading.truckLoadOpened = { task, sub: truckSub };
			await this.markTruckLoadingTaskAsOpenedOrFree(truckReponse);

			this._router.navigate(['truck-loading', 'tasks']);
		} catch (error) {
			console.log(error);
			this._truckLoading.truckLoadOpened.sub = [];
			alert(this._text.store.taskConnectionError);
		}
	}

	ClearClientSearch() {
		this.form.controls.ClientSearch.reset();
		this.refreshSubject('teudotDisplay');
	}

	SearchClient() {
		this.refreshSubject('teudotDisplay');
	}

	showHideMenu(value: boolean): void {
		this._ss.burgerMenu = value;

		if (value) {
			this._ss.headerAbsolute = value;
			this._ss.burgerMenuNoScroll = value;
		} else {
			setTimeout(() => {
				this._ss.headerAbsolute = value;
				this._ss.burgerMenuNoScroll = value;
			}, 1000);
		}
	}

	showSortPopup = false;
	showSortList = false;
	headerAbsolute = false;

	SupplyDateTeuda = this.Date.toISOString().toString().slice(0, 10);
}
