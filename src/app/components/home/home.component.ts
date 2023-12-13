import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { NgUpdateService } from 'src/app/services/ng-update.service';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { BaseComponent } from '../base-component/base.component';
import { environment } from 'src/environments/environment';
import { LikutService, LIKUT_ADMIN_TYPES } from 'src/app/services/likut.service';
import { MatSelectChange } from '@angular/material/select';
import { AdminTypes } from 'src/app/Interfaces/users';
import { TruckLoadingService, TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES } from 'src/app/services/truck-loading.service';
import { TextService } from 'src/app/services/text.service';
import { CookieService } from 'ngx-cookie';
import { fromEvent, interval, mergeMap, Observable, Subject, takeUntil } from 'rxjs';
import { UtilService } from 'src/app/services/util.service';
import { TruckLoadingNavigation } from 'src/app/Interfaces/truck-loading';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { B2bService } from 'src/app/services/b2b.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { LikutNavigation } from 'src/app/Interfaces/likut';
import { TruckDistributionNavigation } from 'src/app/Interfaces/truck-distribution';
import { MOBILITY_LOGO } from 'src/app/Utility/constants';
import { UserService } from 'src/app/services/user.service';
import { IndexedDBService } from 'src/app/services/indexed-db.service';
import { TruckOrLikutModes } from '../likut-clients/likut-clients.component';
import { AppStyleService } from 'src/app/services/app-style.service';
import { AlertService } from 'src/app/services/alert.service';
import { CustomerInformationOverrideModalComponent } from './customerInformationPopup.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
	selector: 'app-home',
	templateUrl: './home.component.html',
	styleUrls: ['./home.component.scss'],
})
export class HomeComponent extends BaseComponent implements OnInit, OnDestroy {
	constructor(
		private _fb: FormBuilder,
		protected _update: NgUpdateService,
		protected router: Router,
		protected _online: OnlineStatusService,
		protected _likut: LikutService,
		protected _truckLoading: TruckLoadingService,
		protected _truckDistribution: TruckDistributionService,
		protected _text: TextService,
		protected _cookies: CookieService,
		protected _util: UtilService,
		protected _receipts: ReceiptsService,
		public _b2b: B2bService,
		public _user: UserService,
		private _IDB: IndexedDBService,
		private _style: AppStyleService,
		public _alert: AlertService,
		private dialog: MatDialog,
	) {
		super();
	}

	protected form = this._fb.nonNullable.group({
		disconnectInput: ['', Validators.required],
	});

	logo = MOBILITY_LOGO;

	online = navigator.onLine;
	DocsType;
	GroupName;
	AllClients = null;
	AllClientsMatch;
	AllClientsSerach;
	ShowOptions = false;

	Date;
	DateUpdate = new Date();

	adminTypes = [...TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES, ...LIKUT_ADMIN_TYPES];

	UpdateSystem = false;

	datedate = '';
	datetime = 'לא מעודכן';

	Loading = false;

	DisconnectPop = false;

	Status = '...שולח תעודות';
	StatusTwo = null;
	HasMultipleCompanys;
	Spec;

	LoggoutPop = false;
	Admin: AdminTypes | null = null;
	isBIUser = false;

	isCatalogUser = false;

	Doh = false;

	ChangeCustNum = false;

	resa;
	erra;

	CustomerInformation;

	Privacy = false;

	shouldShowMessagesInsteadOfButtons = true;

	document = document;

	battery: any = 0;

	Updating = false;

	isProduction = environment.production;

	reportsEndpointsArray = new Array(11).fill(`${this._ss.CustomerInformation?.CustServer}/mobil/reports/dynamic-reports/report`).map((endpoint, i) => endpoint + i + '?checkIfExistsInIndex=true');

	private destroy$ = new Subject<void>();

	showSuppliersButton = false;
	showClientsButton = true;

	willNeedToUpdate = false;

	noNewVersion = false;
	isLikutAppActive = false;
	isTruckModeActive = false;
	isB2BAgent = false;
	isB2BAgentNoPricesAndNoParameters = false;

	async ngOnInit() {
		if (!this._user.isLoggedIn()) {
			this._storage.clearAllSavedData();
			this.router.navigate(['login']);
			return;
		}
		this.initiateSubscribers();
		this.setupClickTracker();
		this._b2b.refreshAdmin();

		this.Admin = this._storage.getAndParseFromLocalstorage('Admin', { parseJSON: false });

		if (this.Admin && this.Admin.toLowerCase().includes('bi')) {
			this.isBIUser = true;
		}

		if (this._ss.CustomerInformation === null) {
			if (!this._storage.doesKeyExistInStorage('CustomerInformation')) {
				this.router.navigate(['login']);
				return;
			}

			this.CustomerInformation = this._ss.CustomerInformation = this._storage.getAndParseCustomerInformation();

			if (!this._ss.CustomerInformation.CustNum) {
				this.router.navigate(['login']);
				return;
			}
		}

		this._ss.CompanyName = null;
		this._ss.CompanyNum = null;

		this.refreshAllParameters();

		this._ss.cleanupReports();
		try {
			if ('getBattery' in window.navigator) {
				const navigatoryOverrideForBattery: any = window.navigator;
				const batteryLevel = await navigatoryOverrideForBattery.getBattery();

				if (batteryLevel) {
					this.battery = batteryLevel.level * 100;

					// alert('הסוללה שלך נמוכה, יש להחליף אותה');
				}
			}
		} catch (error) {
			this.battery = 'לא ניתן לקבל נתונים';
		}

		if (this._likut.isCheckerAgent) {
			this._text.store.homeScreenAction = 'התחל בדיקה';
		}

		this._style.handleSetCSSVariablesBasedOnCustomerParameters();

		const resa = this._storage.doesKeyExistInStorage('res');
		const erra = this._storage.doesKeyExistInStorage('err');

		if (resa) {
			this.resa = this._storage.getAndParseFromLocalstorage('res');
		}

		if (erra) {
			this.erra = this._storage.getAndParseFromLocalstorage('err');
		}

		if (!this.online) {
			await new Promise<void>(resolve => {
				this._ss.checkConnection().subscribe({
					next: res => {
						resolve();
					},
					error: err => {
						console.log({ err: err.error });
						const errReason = err.error || err;
						const isExpress404ErrorButHasConnection = typeof errReason === 'string' && errReason.includes('Cannot GET');
						if (isExpress404ErrorButHasConnection) {
							console.log('online');
							this.online = true;
						}
						resolve();
					},
				});
			});
		}

		this._ss.UserNameConnected = this._storage.getAndParseFromLocalstorage('UserName', { parseJSON: false }) as string;
		this._ss.AgentIdConnected = (await this._storage.getAndParseFromLocalstorage('AgentId', { parseJSON: false })) as string;

		const clients = await this._storage.doesIndexDBTableHaveValue('AllClients');

		if (clients) {
			this.AllClients = await this._storage.getAndParseFromStorage('AllClients');
			this.determineWhetherShouldShowSuppliersButton();
		}

		this.HasMultipleCompanys = this._storage.getAndParseFromLocalstorage('HasMultipleCompanys', { parseJSON: false }) as string;

		if (this.HasMultipleCompanys === '2') {
			this._ss.AllClientsHold = null;
		}

		window.scrollTo(0, 0);

		if (!this._ss.isLocalhost) {
			this._update.checkNewVersion();
			await this._update.isNewUpdateActivated();

			// if (this._update.isNewUpdateActivated()) {
			// 	return location.reload();
			// }
		}

		this.willNeedToUpdate = await this.resolveWhetherWillNeedToUpdate();

		if (this.isBIUser && !this._ss.biUserAvailableReports.length) {
			for (const response of await Promise.allSettled(this.reportsEndpointsArray.map(endpoint => fetch(endpoint)))) {
				if (response.status === 'fulfilled' && response.value.ok) {
					const reportName = response.value.url.split('/')[response.value.url.split('/').length - 1];
					this._ss.biUserAvailableReports.push(reportName.split('?')[0]);
				}
			}

			const names = await fetch(`${this._ss.CustomerInformation?.CustServer}/mobil/reports/dynamic-reports/report-names`);

			if (names.ok) {
				const body = await names.json();
				this._ss.biUserAvailableReports = (this._ss.biUserAvailableReports as string[]).map(report => body.recordset.find(b => b.ID === report.split('report')[report.split('report').length - 1]));
			}

			console.log(this._ss.biUserAvailableReports);
		}

		if (this._storage.doesKeyExistInStorage('lastupdate')) {
			this.Date = this._storage.getAndParseFromLocalstorage('lastupdate');
			this.datedate = this.Date.toString().slice(0, 10);
			this.datetime = this.Date.toString().slice(11, 20);

			if (this._ss.CustomerInformation.CheckPassword === '1') {
				await this.getUserInfo();
			}

			if (this.Date.toString().slice(0, 10) !== this.DateUpdate.toISOString().toString().slice(0, 10)) {
				// this.ShowOptions = false;

				this._ss.GetGroups().subscribe(
					async res => {
						this.GroupName = res;
						this.GroupName = this.GroupName.recordset;

						if (!this.GroupName || res === 'RequestError' || res === 'ConnectionError') {
							this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
							return;
						}

						await this._storage.storeLocalDBUpdate('GroupName', this.GroupName);

						let method = this._ss.GetAllClients();

						if (this._likut.isMekabel) {
							method = this._ss.getLikutMekabelSuppliers();
						}

						method.subscribe(
							async res => {
								this.AllClients = res;
								this.AllClients = this.AllClients.recordset;

								this.determineWhetherShouldShowSuppliersButton();

								if (!this.AllClients || res === 'RequestError' || res === 'ConnectionError') {
									this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
									return;
								}

								await this._storage.storeLocalDBUpdate('Updating', true);
								this.Updating = true;
								this.willNeedToUpdate = true;

								this.deleteLocalstorageAfterFetchingAllClients();
								await this._storage.storeLocalDBUpdate('AllClients', this.AllClients);
								this.refreshLastUpdate();
								setTimeout(() => {
									this.ShowOptions = true;
								}, 1000);
							},
							err => {
								this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
							},
						);
					},
					err => {
						this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
					},
				);
			} else {
				this.ShowOptions = true;
				this.willNeedToUpdate = false;
			}
		} else {
			// this.ShowOptions = false;

			console.log(performance.now(), 'start');

			// await this.updateCustomerInformation();

			console.log(performance.now(), 'end');

			this._ss.GetGroups().subscribe(
				async res => {
					this.GroupName = res;
					this.GroupName = this.GroupName.recordset;

					if (!this.GroupName || res === 'RequestError' || res === 'ConnectionError') {
						this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
						return;
					}

					await this._storage.storeLocalDBUpdate('GroupName', this.GroupName);

					let method = this._ss.GetAllClients();

					if (this._likut.isMekabel && !this._ss.isLocalhost) {
						method = this._ss.getLikutMekabelSuppliers();
					}

					method.subscribe({
						next: async (res: any) => {
							this.AllClients = res.recordset;

							this.determineWhetherShouldShowSuppliersButton();

							if (!this.AllClients || res === 'RequestError' || res === 'ConnectionError') {
								this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
								return;
							}

							await this._storage.storeLocalDBUpdate('Updating', true);
							this.willNeedToUpdate = true;
							this.deleteLocalstorageAfterFetchingAllClients();

							await this._storage.storeLocalDBUpdate('AllClients', this.AllClients);
							this.refreshLastUpdate();

							setTimeout(() => {
								this.ShowOptions = true;
							}, 1000);
						},
						error: err => {
							this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('clients');
						},
					});
				},
				err => {
					this.refreshLastUpdateLocalstorageAndAlertUserAfterFail('departments');
				},
			);
		}

		// if (!this.isProduction) {
		// 	this._storage.measureSpeedOfQueries();
		// }
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	async changeAdminStatus(string: AdminTypes) {
		await this._storage.storeLocalDBUpdate('Admin', string, { stringify: false });
		this.Admin = string;
	}

	async deleteAndReload() {
		this._storage.clearAllSavedData();
		location.reload();
	}

	changeAdminAndReload(event: MatSelectChange) {
		const { value } = event;

		this.changeAdminStatus(value);
		location.reload();
	}

	handleTruckOrLikutNavigation(options: LikutNavigation | TruckLoadingNavigation | TruckDistributionNavigation) {
		const { mode, route } = options;
		if (route.includes('/')) {
			this.router.navigate([mode, ...route.split('/')]);
			return;
		}
		this.router.navigate([mode, route]);
	}

	deleteLocalstorageAfterFetchingAllClients() {
		this._storage.clearLocalstorageByKey('refresh');
		this._storage.clearLocalstorageByKey('SaveMainGroups');
		this._storage.clearLocalstorageByKey('AllSavedMahlakot');
	}

	refreshLastUpdateLocalstorageAndAlertUserAfterFail(mode: 'clients' | 'departments') {
		this.refreshLastUpdate();
		if (mode === 'clients') {
			alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');
			setTimeout(() => {
				this.ShowOptions = true;
			}, 1000);
			return;
		}
		alert('לא התקבלו מחלקות חדשות, ישנה תקלה בשרת');
		this.ShowOptions = true;
	}

	async refreshLastUpdate() {
		await this._storage.storeLocalDBUpdate('lastupdate', this.DateUpdate.toISOString());
	}

	async updateCustomerInformation() {
		return await new Promise<void>(resolve => {
			this._ss.GetCustInfo(this._ss.CustomerInformation.CustNum).subscribe({
				next: (res: any) => {
					console.log('got custinfo');
					const custinfo = res.recordset;

					if (!custinfo?.length) {
						alert('לא נמצאו פרטי לקוח, אנא התחבר מחדש');
						this.deleteAndReload();
						return;
					}

					this._ss.CustomerInformation = custinfo[0];
					this._storage.storeLocalDBUpdate('CustomerInformation', this._ss.CustomerInformation);
					resolve();
				},
				error: err => {
					resolve();
				},
			});
		});
	}

	async getUserInfo() {
		return await new Promise<void>(async resolve => {
			const agentid = this._storage.getAndParseFromLocalstorage('AgentId', { parseJSON: false }) as string;
			const password = this._storage.getAndParseFromLocalstorage('Password', { parseJSON: false }) as string;

			if (!agentid || !password) {
				return resolve();
			}

			this._ss.loginService(agentid, password).subscribe({
				next: (res: any) => {
					console.log(performance.now(), 'user info');

					if (res.recordset && !res.recordset.length) {
						this.deleteAndReload();
						return;
					}

					resolve();
				},
				error: () => {
					resolve();
				},
			});
		});
	}

	async handleGetAllClients() {
		return await new Promise<void>(resolve => {
			this._ss.GetAllClients().subscribe({
				next: async (res: any) => {
					if (res && res !== 'RequestError' && res !== 'ConnectionError') {
						if (!res.recordset?.length) {
							alert('לא התקבלו לקוחות');
							this.ShowOptions = true;
							return resolve();
						}
						this.AllClients = res.recordset;

						this.determineWhetherShouldShowSuppliersButton();

						await this._storage.storeLocalDBUpdate('AllClients', this.AllClients);

						setTimeout(() => {
							this.ShowOptions = true;
							resolve();
						}, 500);
					} else {
						alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');
						setTimeout(() => {
							this.ShowOptions = true;
							resolve();
						}, 500);
					}
				},
				error: err => {
					alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');

					setTimeout(() => {
						this.ShowOptions = true;
						resolve();
					}, 500);
				},
			});
		});
	}

	DisconnectAndMoveToLogin() {
		this.DisconnectPop = true;
	}

	HelpDisconnect;

	// YesDisconnect() {
	// 	this.Loading = true;

	// 	if (this.online === true) {
	// 		this.LoggoutPop = true;

	// 		this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
	// 			next: res => {
	// 				this._ss.loginServiceDisconnected(this._ss.AgentIdConnected).subscribe((res: any) => {
	// 					this.HelpDisconnect = res.recordset;
	// 					// this.HelpDisconnect = this.HelpDisconnect.recordset

	// 					if (
	// 						this.HelpDisconnect.length === 0 ||
	// 						this.HelpDisconnect === null ||
	// 						this.HelpDisconnect === undefined ||
	// 						this.HelpDisconnect[0].Logged === '1' ||
	// 						res === 'RequestError' ||
	// 						res === 'ConnectionError'
	// 					) {
	// 						alert('אין אפשרות להתנתק, ישנה תקלה בשרת');
	// 						this.Loading = false;
	// 						this.LoggoutPop = false;
	// 						this.DisconnectPop = false;
	// 					} else {
	// 						this._storage.clearAllSavedData();
	// 						setTimeout(() => {
	// 							window.location.reload();
	// 						}, 2500);
	// 					}
	// 				});
	// 			},
	// 			error: err => {
	// 				alert('אין אפשרות להתנתק, ישנה תקלה בשרת');
	// 				this.Loading = false;
	// 				this.LoggoutPop = false;
	// 				this.DisconnectPop = false;
	// 			},
	// 		});
	// 	} else {
	// 		this.Loading = false;
	// 		this.LoggoutPop = false;
	// 		alert('אין חיבור לרשת בכדי להתנתק');
	// 		this.DisconnectPop = false;
	// 	}
	// }

	NoDisconnect() {
		this.DisconnectPop = false;
	}

	MoveAdmin() {
		this.router.navigate(['admin']);
	}

	isDisconnectionInputPopupOpen = false;

	handleDisconnectionPopup(action: 'open' | 'close') {
		if (!environment.production && action === 'open') {
			this.handleDisconnection();
			return;
		}

		this.isDisconnectionInputPopupOpen = action === 'open';
	}

	handleDisconnection() {
		const disconectInputValue = this.form.controls.disconnectInput.value;
		const customCode = this._ss.CustomerInformation.CustomLogoutCode;
		const shouldCheckAndCompareDisconnectionCode = environment.production;

		if (shouldCheckAndCompareDisconnectionCode) {
			if (!disconectInputValue || disconectInputValue === '0') return;

			if (customCode !== '0' && disconectInputValue === '8491' && customCode !== '8491') return;

			if (disconectInputValue.toLowerCase() !== customCode && disconectInputValue.toLowerCase() !== '8491') {
				return;
			}
		}

		this.Loading = true;
		this.isDisconnectionInputPopupOpen = false;

		if (this.online === true) {
			this.LoggoutPop = true;

			this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
				next: res => {
					this._ss.loginServiceDisconnected(this._ss.AgentIdConnected).subscribe((res: any) => {
						this.HelpDisconnect = res.recordset;

						if (
							this.HelpDisconnect.length === 0 ||
							this.HelpDisconnect === null ||
							this.HelpDisconnect === undefined ||
							this.HelpDisconnect[0].Logged === '1' ||
							res === 'RequestError' ||
							res === 'ConnectionError'
						) {
							alert('אין אפשרות להתנתק, ישנה תקלה בשרת');
							this.Loading = false;
							this.LoggoutPop = false;
							this.DisconnectPop = false;
						} else {
							this._storage.clearAllSavedData();
							setTimeout(() => {
								window.location.reload();
							}, 2500);
						}
					});
				},
				error: err => {
					alert('אין אפשרות להתנתק, ישנה תקלה בשרת');
					this.Loading = false;
					this.LoggoutPop = false;
					this.DisconnectPop = false;
				},
			});
		} else {
			this.Loading = false;
			this.LoggoutPop = false;
			alert('אין חיבור לרשת בכדי להתנתק');
			this.DisconnectPop = false;
		}
	}

	refreshCustomerInformation() {
		this._ss.closeMenu();
		this.Loading = true;

		this._ss.GetCustInfo(this._ss.CustomerInformation.CustNum).subscribe(
			(res: any) => {
				this.Loading = false;

				// TODO Bring back this logic after testing
				// if (typeof res === 'string') {
				// 	this.Loading = false;
				// 	alert('ישנה תקלה בשרת');
				// 	return;
				// }

				// this._ss.CustomerInformation = res.recordset;

				const response: any = res?.recordset;

				if (response.length) {
					this._ss.CustomerInformation = response[0];
					this._storage.storeLocalDBUpdate('CustomerInformation', this._ss.CustomerInformation);

					this.refreshAllParameters();
					// console.log(res.recordset[0]);
					console.log(this._ss.CustomerInformation);
				}
			},
			err => {
				this.Loading = false;
				alert('ישנה תקלה בשרת');
			},
		);
	}

	HasMultiplleCompanysPop = false;
	ShowCompanys;
	isMovingToSuppliers = false;

	async MoveToClients(moveTo: 'clients' | 'suppliers' = 'clients') {
		// is null || 'true'
		// const updating = (await this._storage.getAndParseFromStorage('Updating', { parseJSON: false })) !== 'false';
		const updating = this._storage.getAndParseFromLocalstorage('Updating', { parseJSON: false }) !== 'false';

		if (this.battery && this.battery < 16 && updating) {
			const userChoice = confirm('הסוללה נמוכה, האם ברצונך להמשיך עם העדכון?');
			if (!userChoice) return;
		}

		this.ShowOptions = false;

		setTimeout(async () => {
			if (!this.online) {
				this.online = window.navigator.onLine;
			}

			this.HasMultipleCompanys = (await this._storage.getAndParseFromLocalstorage('HasMultipleCompanys', { parseJSON: false })) as string;

			this.isMovingToSuppliers = moveTo === 'suppliers';

			const hasShowCompanys = this._storage.doesKeyExistInStorage('ShowCompanys');
			if (this.HasMultipleCompanys === '2' && this.online === true) {
				this.HasMultiplleCompanysPop = true;

				if (hasShowCompanys) {
					this.ShowCompanys = await this._storage.getAndParseFromStorage('ShowCompanys');
					return;
				}
				this._ss.GetComppanys().subscribe(async res => {
					if (res === 'RequestError' || res === 'ConnectionError') {
						this.ShowCompanys = undefined;
						return;
					}
					this.ShowCompanys = res.recordset;
					await this._storage.storeLocalDBUpdate('ShowCompanys', this.ShowCompanys);
				});
			} else {
				if (this.HasMultipleCompanys === '2') {
					if (hasShowCompanys) {
						this.ShowCompanys = await this._storage.getAndParseFromStorage('ShowCompanys');

						this.HasMultiplleCompanysPop = true;
					}
				} else {
					this.Loading = true;
					if (this._ss.CustomerInformation.RefreshClients === '1') {
						await this.handleGetAllClients();
					}
					this.handleNavigateToClientsPage(moveTo);
				}
			}
		}, 50);
	}

	handleNavigateToClientsPage(path: 'clients' | 'suppliers' = 'clients') {
		const route = ['clients'];
		if (path === 'suppliers' || this.isMovingToSuppliers) {
			route.push('suppliers');
		}
		this.router.navigate(route);
	}

	NoChoose() {
		this.HasMultiplleCompanysPop = false;

		this.isMovingToSuppliers = false;

		this.ShowOptions = true;
	}

	async CompanyChoosen(Company, Name) {
		this._ss.CompanyName = Name;

		this._ss.CompanyNum = Company;

		this.ShowOptions = true;

		this._ss.AllClientsTwoCompanys = [];

		this.Loading = true;
		if (this._ss.CustomerInformation.RefreshClients === '1') {
			await this.handleGetAllClients();
		}

		for (let x = 0; x < this.AllClients.length; x++) {
			if (this.AllClients[x].company === Company) {
				this._ss.AllClientsTwoCompanys.push(this.AllClients[x]);
			}
		}

		setTimeout(() => {
			this.handleNavigateToClientsPage();
		}, 100);
	}

	MoveToDohot(str = '') {
		const isUpdating = this._storage.doesKeyExistInStorage('Updating');
		if (isUpdating) {
			this._ss.isMovingToDohot = true;
			this.MoveToClients();
			return;
		}

		this.Loading = true;
		if (str) {
			this.router.navigate(['dohot-b2b']);
			return;
		}
		this.router.navigate(['dohot']);
	}

	MoveToDailyReport() {
		const isUpdating = this._storage.doesKeyExistInStorage('Updating');
		if (isUpdating) {
			this.MoveToClients();
			return;
		}

		this.Loading = true;
		this.router.navigate(['daily-report']);
	}

	MoveToDailyReportReceipts() {
		const isUpdating = this._storage.doesKeyExistInStorage('Updating');
		if (isUpdating) {
			this.MoveToClients();
			return;
		}

		this.Loading = true;
		this.router.navigate(['dashboard-receipts-agent'], { queryParams: { date: 'today' } });
	}

	async UpdateDb() {
		if (this._ss.burgerMenu) this.showHideMenu();
		this._storage.clearLocalstorageByKey('lastupdate');
		await this._storage.storeLocalDBUpdate('Updating', true);
		const likut = this._likut.isLikutAppActiveWithAlternateRoutes$.value;
		const trucks = this._truckLoading.isTruckLoadingOrTruckDistributionAppsActive$.value;
		if (likut || trucks) {
			let path: TruckOrLikutModes;
			if (likut) path = 'likut';
			if (this._truckLoading.canStartDistribution) path = 'truck-distribution';
			if (this._truckLoading.canStartLoading) path = 'truck-loading';
			this.router.navigate([path, 'clients']);
			return;
		}
		this.handleNavigateToClientsPage();
	}

	setCookies() {
		this._cookies.put('skipPassword', 'true', { domain: 'mobilityltd.net' });
		this.logCookies();
	}

	logCookies() {
		console.log(this.getCookie());
	}

	getCookie(key?: string) {
		if (!key) return this._cookies.getAll();
		return this._cookies.get(key);
	}

	handleNewRouteLikutNavigation(mode: 'not-fulfilled') {
		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.router.navigate(['likut', 'manage-not-fulfilled']);
			return;
		}
	}

	refreshAllParameters() {
		this.refreshCustomerParameters();
		this.refreshServicesParameters();
		this._user.refreshUserParams();
		this._alert.refreshAlertsParams();
	}

	refreshCustomerParameters() {
		this.populateHideReportBlockedPaths();

		this.determineWhetherShouldShowSuppliersButton();
	}

	refreshServicesParameters() {
		this._truckDistribution.init();
		this._likut.handleLikutInit();

		this._truckLoading.resetTruckLoadingState();
		this._truckLoading.handleTruckLoadingInit();

		this._receipts.refreshReceiptsParameters();
	}

	determineWhetherShouldShowSuppliersButton() {
		if (!this.AllClients?.length || !this._ss.CustomerInformation.Suppliers) return;

		const { Suppliers } = this._ss.CustomerInformation;

		if (Suppliers === '1' || Suppliers === '2') {
			this.showSuppliersButton = !!this.AllClients.filter(ac => ac.CE4 && ac.CE4.toLowerCase().includes('supplier')).length;

			this.showClientsButton = Suppliers !== '2' || !!this.AllClients.filter(ac => !ac.CE4 || !ac.CE4.toLowerCase().includes('supplier')).length;
		}
	}

	// downloadImage(src,filename){
	//   const image = new Image();
	//   image.crossOrigin = 'Anonymous';

	//   image.onload = function(){

	//     const canvas = document.createElement('canvas'),
	//     context = canvas.getContext('2d');

	//     canvas.height = this['naturalHeight'];
	//     canvas.width = this['naturalWidth'];
	//     context.drawImage((this as HTMLImageElement), 0, 0);
	//     const dataURL = canvas.toDataURL('image/jpeg'),
	//           a = document.createElement('a')
	//     a.href = dataURL
	//     a.download = filename+'.jpg'
	//     document.body.appendChild(a)
	//     a.click()
	//     document.body.removeChild(a)
	//  };

	//  image.src = src;
	// }

	@ViewChild('clickToLogoutElement', { static: true }) clickToLogoutElement: ElementRef;

	private setupClickTracker() {
		let clickCount = 0;
		const CLICK_THRESHOLD = 12;
		const TIME_INTERVAL = 400;

		const click$ = fromEvent(this.clickToLogoutElement.nativeElement, 'click');

		click$
			.pipe(
				mergeMap((e: MouseEvent) => {
					clickCount++;
					if (clickCount >= CLICK_THRESHOLD) {
						this.LoggoutPop = true;

						this._storage.clearAllSavedData();
						setTimeout(() => {
							window.location.reload();
						}, 1000);
					}
					return interval(TIME_INTERVAL).pipe(takeUntil(click$));
				}),
			)
			.subscribe(_ => {
				clickCount = 0;
			});
	}

	async replaceSavedCustomerInformation() {
		try {
			const res = await fetch(`${this._ss.CustomerInformation.CustServer}/api/customer-information`);
			const data = await res.json();

			if (res.ok && data) {
				this._ss.CustomerInformation = data;
				console.log(data);
				this._storage.storeLocalDBUpdate('CustomerInformation', this._ss.CustomerInformation);
			}
		} catch (err) {
			console.log(err);
		}
	}

	async resolveWhetherWillNeedToUpdate(): Promise<boolean> {
		const lastUpdate = this._storage.doesKeyExistInStorage('lastupdate');

		if (!lastUpdate) return true;

		const willNeedToUpdate = await this._storage.getAndParseFromStorage('Updating', { parseJSON: false });

		return willNeedToUpdate !== 'false';
	}

	showHideMenu(): void {
		this._ss.openMenuAndAnimateButton();
	}

	showLogoutPopup = false;

	showHideLogoutPopup(value: boolean): void {
		this.showLogoutPopup = value;
	}

	async clearCache() {
		caches
			.keys()
			.then(async function (names) {
				let bool = false;
				for (let name of names) {
					if (name.includes('images:cache') || name.includes('images:age')) {
						const cache = await caches.open(name);
						const allImagesCaches = await cache.keys();
						for (const image of allImagesCaches) {
							await cache.delete(image);
						}
						bool = true;
					}
				}
				if (!bool) {
					throw 'no images found';
				}
			})
			.then(() => {
				alert('images cache cleared!');
			})
			.catch(err => {
				alert('error occured');
				console.log(err);
			});
	}

	initiateSubscribers() {
		this.pipeADestroyer(this._update.noNewVersion$).subscribe(value => {
			this.noNewVersion = value;
		});
		this.pipeADestroyer(this._likut.isLikutAppActive$).subscribe(value => {
			this.isLikutAppActive = value;
		});
		this.pipeADestroyer(this._truckLoading.isTruckLoadingOrTruckDistributionAppsActive$).subscribe(value => {
			this.isTruckModeActive = value;
		});
		this.pipeADestroyer(this._b2b.isB2BAgent$).subscribe(value => {
			this.isB2BAgent = value;
		});
		this.pipeADestroyer(this._b2b.isB2BAgentNoPricesAndNoParameters$).subscribe(value => {
			this.isB2BAgentNoPricesAndNoParameters = value;
		});
	}

	pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
		return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
	}

	openCustomerInformationOverrideModal() {
		const customerInformation = this._storage.getAndParseCustomerInformation();

		this.dialog.open(CustomerInformationOverrideModalComponent, {
			// width: '250px',
			data: customerInformation,
		});
	}
}
