import { Component, OnInit, HostListener, OnDestroy, ViewChild, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, catchError, defaultIfEmpty, reduce, startWith, Subject, takeUntil, throwError } from 'rxjs';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { MsgType } from 'src/app/Interfaces/alerts';
import { AlertService } from 'src/app/services/alert.service';
import { LoadingService } from 'src/app/services/loading.service';
import { AllClients } from 'src/app/Interfaces/all-clients';
import { LikutFromSql } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';

type LikutDisplay = { teudot: Record<string, LikutFromSql[]>; clientName: string; clientid: string; totalRow: number; totalTeudot: number; status: string };

@Component({
	selector: 'app-likut-clients',
	templateUrl: './likut-clients.component.html',
	styleUrls: ['./likut-clients.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikutClientsComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		public router: Router,
		public _fb: FormBuilder,
		public _receipt: ReceiptsService,
		private _alert: AlertService,
		private _loading: LoadingService,
		private _router: Router,
		public _likut: LikutService,
	) {}

	form = this._fb.nonNullable.group({
		ClientSearch: [''],
	});
	AllClients: Record<string, AllClients> = {};

	AllProducts;
	Loading = false;
	hasReports = false;

	allTeudot: LikutFromSql[] = [];
	allTeudotObject$: BehaviorSubject<Record<string, Record<string, LikutFromSql[]>>> = new BehaviorSubject({});
	teudotDisplay$: BehaviorSubject<LikutDisplay[]> = new BehaviorSubject([]);

	dateString = Intl.DateTimeFormat('he-il', { year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).format(+new Date());

	Date = new Date(new Date().getTime() - new Date().getTimezoneOffset() * Time.hourInMilliseconds);

	totalLikut$ = new BehaviorSubject(0);
	totalLikutCompleted$ = new BehaviorSubject(0);

	status$ = new BehaviorSubject(this._likut.text.updatingGeneral);
	SearchErrorPop = false;
	OrderTypeList = false;
	shopFilterPop = false;

	isMelaketAgent = false;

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

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

	async ngOnInit() {
		console.log('ngOnInit', performance.now());
		if (localStorage.getItem('AllClients') === null) {
			alert(this._likut.text.taskConnectionError);
			this.router.navigate(['home']);
			return;
		}

		if (this._ss.CompanyNum === null) {
			this._ss.CompanyNum = 1;
		}

		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) this.router.navigate(['login']);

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

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		if (this.Admin) {
			if (this.Admin.toLowerCase().includes('Melaket')) {
				this.isMelaketAgent = true;
			}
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
		this._likut.likutOpened = [];

		const { AddToSupplyDate } = this._ss.CustomerInformation;

		if (AddToSupplyDate && !/\D/.test(AddToSupplyDate)) {
			const time = Intl.DateTimeFormat('en-IL', { hour: '2-digit', minute: 'numeric', second: 'numeric' }).format(new Date()).slice(0, 2);
			let toSubtract = 0;

			if (+time >= 0 && +time < 6) {
				toSubtract = 1;
			}

			this.SupplyDateTeuda = new Date(this.Date.getTime() + 1000 * 60 * 60 * 24 * (AddToSupplyDate - toSubtract)).toISOString().slice(0, 10);
		}

		if (localStorage.getItem('lastupdate') === null) this.router.navigate(['home']);

		console.log('after ls check', performance.now());

		this.Datetwo = JSON.parse(localStorage.getItem('lastupdate'));
		this.datedate = this.Date.toString().slice(0, 10);
		this.datetime = this.Date.toString().slice(11, 20);

		if (this.Datetwo?.toString().slice(0, 10) !== this.Date.toISOString().toString().slice(0, 10)) this.router.navigate(['home']);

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

		const allClients = JSON.parse(decompress(localStorage.getItem('AllClients'))) as AllClients[];

		this.AllClients = allClients.reduce((p, c) => {
			p[c.ClientId] = c;
			return p;
		}, {});

		await new Promise<void>((resolve, reject) => {
			this._loading.changeLoadingStatuses({ newMessage: this._likut.text.updatingTasks });
			this._ss
				.getAllTeudotForLikut({ from: 1 })
				.pipe(
					catchError(() => throwError(() => resolve())),
					takeUntil(this.destroy$),
				)
				.subscribe({
					next: (res: any) => {
						if (!res.recordset) return resolve();

						this.allTeudot = res.recordset;

						resolve();
					},
					error: () => {
						alert(this._likut.text.taskConnectionError);
						this._router.navigate(['home'], { replaceUrl: true });
					},
				});
		});

		this.allTeudotObject$.next(
			this.allTeudot.reduce((p, c) => {
				if (c.TeudaSupplyDate.slice(0, 10) === Intl.DateTimeFormat('en-IL').format(new Date()).split('/').reverse().join('-') && c.LikutStatus !== '5') {
					p[c.Client_Id + ',' + c.LikutStatus] ||= {};
					p[c.Client_Id + ',' + c.LikutStatus][c.TeudaNum] ||= [];
					p[c.Client_Id + ',' + c.LikutStatus][c.TeudaNum].push(c);
				}
				return p;
			}, {}),
		);

		this.refreshSubject('teudotDisplay');

		this.refreshSubject('totalLikut');

		if (this.HasMultipleCompanys === '2' && this._ss.AllClientsTwoCompanys.length === 0) {
			this.router.navigate(['home']);
		}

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

			try {
				await new Promise<void>((resolve, reject) => {
					this._ss
						.GetAllProducts()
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
				alert(this._likut.text.taskConnectionError);

				if (this._ss.isMovingToDohot) {
					let route = 'dohot';

					this.router.navigate([route], { replaceUrl: true });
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

				this.status$.next(this._likut.text.updateNearFinish);
				this._loading.changeMessageBackToDefault();

				setTimeout(() => {
					window.location.reload();
				}, 700);
			} catch (error) {
				this.status$.next(this._likut.text.updateNearFinish);
				setTimeout(() => {
					window.location.reload();
				}, 300);
			}
		} else {
			this._alert.handleAlertLogic(MsgType.afterUpdateLocal.msgType);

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
		if (this._ss.CustomerInformation?.SpecificCompanyVersion === '1' && this._ss.DocType === 88) {
			localStorage.setItem('view', 'inline');
		}

		this.destroy$.next();
		this.destroy$.complete();
		this._loading.changeLoadingStatuses({ isLoading: false });
	}

	MoveToDailyReport() {
		this.router.navigate(['daily-report']);
	}

	MoveToDohot() {
		this.router.navigate(['dohot'], { replaceUrl: true });
	}

	BackToHome() {
		this.router.navigate(['home']);
	}

	handleNavigateToProductsPage() {
		this._alert.handleAlertLogic(MsgType.enterProductsFromHour.msgType);
		this.router.navigate(['products']);
	}

	async updateLikut() {
		this._ss.closeMenu();
		await new Promise<void>((resolve, reject) => {
			this._loading.changeLoadingStatuses({ newMessage: 'מעדכן משימות...' });
			this._ss
				.getAllTeudotForLikut({ from: 1 })
				.pipe(
					catchError(() => throwError(() => resolve())),
					takeUntil(this.destroy$),
				)
				.subscribe({
					next: (res: any) => {
						if (!res.recordset) return resolve();

						this.allTeudot = res.recordset;

						resolve();
					},
					error: () => {
						alert(this._likut.text.taskConnectionError);
						this._router.navigate(['home'], { replaceUrl: true });
					},
				});
		});

		this.allTeudotObject$.next(
			this.allTeudot.reduce((p, c) => {
				if (c.TeudaSupplyDate.slice(0, 10) === Intl.DateTimeFormat('en-IL').format(new Date()).split('/').reverse().join('-') && c.LikutStatus !== '5') {
					p[c.Client_Id + ',' + c.LikutStatus] ||= {};
					p[c.Client_Id + ',' + c.LikutStatus][c.TeudaNum] ||= [];
					p[c.Client_Id + ',' + c.LikutStatus][c.TeudaNum].push(c);
				}
				return p;
			}, {}),
		);

		this.refreshSubject('teudotDisplay');

		this.refreshSubject('totalLikut');
	}

	async checkIfCompleted(likut: LikutDisplay): Promise<string | LikutFromSql[]> {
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

	async markLikutAsOpened(likut: LikutDisplay): Promise<void> {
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

	refreshSubject(type: 'teudotDisplay' | 'totalLikut') {
		const values = Object.entries(this.allTeudotObject$.value).map(([clientidWithComma, teudot]) => {
			const innerValues = Object.values(teudot),
				clientid = clientidWithComma.split(',')[0];
			let totalRow = 0,
				totalTeudot = 0,
				clientName = innerValues[0][0].Client_Name,
				status = innerValues[0][0].LikutStatus;

			for (const teuda of innerValues) {
				totalRow += +teuda.length;
				totalTeudot++;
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
								if ((client.Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue || (client.ClientId ?? '').toLowerCase().slice(0, len) === clientSearchValue) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = client.Client_Name.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = client.ClientId.replace(/\s/g, '').toLowerCase(),
									clientCityWithoutSpaces = client.CustCity.replace(/\s/g, '').toLowerCase();

								// V8 optimizes this if statement
								if (typeof clientNameWithoutSpaces === 'string' && typeof clientCityWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if (
											(clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientCityWithoutSpaces && clientCityWithoutSpaces.indexOf(splitValue[j]) > -1)
										) {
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
							p[c.ClientId] = c;
							return p;
						}, {});

			this.teudotDisplay$.next(
				values.filter(cl => {
					return cl.totalRow && clients[cl.clientid];
				}),
			);
		}

		if (type === 'totalLikut') {
			const filtered = values.filter(cl => cl.totalRow && this.AllClients[cl.clientid]);
			this.totalLikut$.next(filtered.length);
			this.totalLikutCompleted$.next(filtered.filter(likut => ['1', '2', '3'].includes(likut.status)).length);
		}
	}

	async handleClicked(likut: LikutDisplay) {
		try {
			const likutResponse = await this.checkIfCompleted(likut);

			if (!Array.isArray(likutResponse)) {
				this._alert.customAlert([
					{ Active: '0', Company: 1, CreateDate: '', Extra1: '', Extra2: '', ID: 0, JSON: {}, Msg: `${this._likut.text.alreadyOpenedByMsg} ${likutResponse}`, MsgType: '1000', Name: '' },
				]);
				return;
			}

			this._likut.likutOpened = likutResponse;
			await this.markLikutAsOpened(likut);
			this._router.navigate(['likut', 'tasks'], { replaceUrl: true });
		} catch (error) {
			console.log(error);
			this._likut.likutOpened = [];
			alert(this._likut.text.taskConnectionError);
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
