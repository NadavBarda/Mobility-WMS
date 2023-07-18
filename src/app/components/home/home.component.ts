import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { compress, decompress } from 'lz-string';
import { NgUpdateService } from 'src/app/services/ng-update.service';
import { OnlineStatusService } from 'src/app/services/online-status.service';
import { BaseComponent } from '../base-component/base.component';
import { environment } from 'src/environments/environment';
import { LikutService, LIKUT_ADMIN_TYPES } from 'src/app/services/likut.service';
import { MatSelectChange } from '@angular/material/select';
import { AdminTypes } from 'src/app/Interfaces/users';

@Component({
	selector: 'app-home',
	templateUrl: './home.component.html',
	styleUrls: ['./home.component.scss'],
})
//, OnDestroy
export class HomeComponent extends BaseComponent implements OnInit {
	constructor(private _fb: FormBuilder, protected _update: NgUpdateService, protected _router: Router, protected _online: OnlineStatusService, protected _likut: LikutService) {
		super();
	}

	protected form = this._fb.group({
		Client_Name: ['', Validators.required],
		Product_Name: ['', Validators.required],
		Amount: ['', Validators.required],
		Arizot: ['', Validators.required],
		OrderBy: ['', Validators.required],
		OrderByProducts: ['', Validators.required],
		HearaForOrder: ['', Validators.required],
		Anaha: ['', Validators.required],
		Ahozim: ['', Validators.required],
		TotalPrecentAllOrderSum: ['', Validators.required],
		OrderType: ['', Validators.required],
		OrderTypeBack: ['', Validators.required],
		HearaForOrderProduct: ['', Validators.required],
		AspakaDateForOrder: ['', Validators.required],
		bonus: ['', Validators.required],
		MahlakotType: ['', Validators.required],
		DisCodeForm: ['', Validators.required],
		RefreshCodeForm: ['', Validators.required],
		ChangeCustNum: ['', Validators.required],
		ChangeCustNumCode: ['', Validators.required],
	});

	online = navigator.onLine;
	DocsType;
	GroupName;
	AllClients = null;
	AllClientsMatch;
	AllClientsSerach;
	ShowOptions = true;

	Date;
	DateUpdate = new Date();

	LIKUT_ADMIN_TYPES = LIKUT_ADMIN_TYPES;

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
	Admin: AdminTypes | null = localStorage.getItem('Admin') as null | AdminTypes;
	isB2BAgent = false;
	isB2BAgentNoPricesAndNoParameters = false;
	isBIUser = false;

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

	async ngOnInit() {
		//TODO Check if webview supports
		if (!this._ss.isLocalhost || true) {
			this._update.checkNewVersion();
			await this._update.isNewUpdateActivated();

			// if (this._update.isNewUpdateActivated()) {
			// 	return location.reload();
			// }
		}

		this._ss.CompanyName = null;
		this._ss.CompanyNum = null;

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			const ls = localStorage.getItem('CustomerInformation');
			if (!ls) {
				this._router.navigate(['login']);
				return;
			}

			this.CustomerInformation = this._ss.CustomerInformation = JSON.parse(decompress(ls));
		}

		this._likut.handleLikutInit();

		console.log({ custInfo: this._ss.CustomerInformation });
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		try {
			// @ts-ignore
			const batteryLevel = await window.navigator.getBattery();

			if (batteryLevel) {
				this.battery = batteryLevel.level * 100;

				// alert('הסוללה שלך נמוכה, יש להחליף אותה');
			}
		} catch (error) {
			this.battery = 'לא ניתן לקבל נתונים';
		}

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin') as AdminTypes;
		}

		this._likut.refreshAllAdminTypes();

		if (this._likut.isCheckerAgent) {
			this._likut.text.homeScreenCollection = 'התחל בדיקה';
		}

		if (this.Admin) {
			const admin = this.Admin.toLowerCase();
			if (admin.includes('b2b')) {
				this.isB2BAgent = true;
				if (admin.includes('b2bp')) {
					this.isB2BAgentNoPricesAndNoParameters = true;
				}
			}

			if (admin.includes('bi')) {
				this.isBIUser = true;
			}
		}

		const root: HTMLElement = document.querySelector(':root');
		const { MainColor } = this._ss.CustomerInformation;
		root.style.setProperty('--main-color', MainColor || '#f65944');
		root.style.setProperty('--main-color-alpha', `${MainColor || '#f65944'}70`);

		if (this._ss.CustomerInformation?.SpecificCompanyVersion === '1' && this.isB2BAgent) {
			if (root) {
				root.style.setProperty('--main-color', '#4040fb');
				root.style.setProperty('--main-color-alpha', '#4545ff70');
				root.style.setProperty('--secondary-color', '#fff');
			}
		}

		if (localStorage.getItem('res') !== null) {
			this.resa = localStorage.getItem('res');
			this.resa = JSON.parse(this.resa);
		}

		if (localStorage.getItem('err') !== null) {
			this.erra = localStorage.getItem('err');
			this.erra = JSON.parse(this.erra);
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

		// if (this.CustomerInformation?.CustNum == '19998' || this._ss.CustomerInformation?.CustNum == '19998'){
		//   localStorage.clear()
		//   alert('חברה חסומה')
		//   location.reload()
		// }

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			localStorage.clear();
			this._router.navigate(['login']);
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		if (localStorage.getItem('AllClients') !== null) {
			this.AllClients = decompress(localStorage.getItem('AllClients'));
			this.AllClients = JSON.parse(this.AllClients);
		}

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		if (this.HasMultipleCompanys === '2') {
			this._ss.AllClientsHold = null;
		}

		window.scrollTo(0, 0);

		if (!this._ss.CustomerInformation.CustNum) {
			this._router.navigate(['login']);
		}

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

		if (localStorage.getItem('lastupdate') !== null) {
			this.Date = localStorage.getItem('lastupdate');
			this.Date = JSON.parse(this.Date);
			this.datedate = this.Date.toString().slice(0, 10);
			this.datetime = this.Date.toString().slice(11, 20);

			if (this._ss.CustomerInformation.CheckPassword === '1') {
				await this.getUserInfo();
			}

			if (this.Date.toString().slice(0, 10) !== this.DateUpdate.toISOString().toString().slice(0, 10)) {
				this.ShowOptions = false;

				// console.log(performance.now(), 'start');

				// await this.updateCustomerInformation();

				// console.log(performance.now(), 'end');

				this._ss.GetGroups().subscribe(
					res => {
						this.GroupName = res;
						this.GroupName = this.GroupName.recordset;

						if (res === 'RequestError' || res === 'ConnectionError') {
							localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
							this.ShowOptions = true;
							alert('ישנה תקלה בשרת, לא ניתן להביא מחלקות');
							return;
						}

						// if ()

						localStorage.setItem('GroupName', JSON.stringify(this.GroupName));

						this._ss.GetAllClients().subscribe(
							res => {
								this.AllClients = res;
								this.AllClients = this.AllClients.recordset;

								if (this.AllClients !== null && this.AllClients !== undefined && res !== 'RequestError' && res !== 'ConnectionError') {
									// localStorage.removeItem("AllProducts")
									// localStorage.removeItem("AllDocTypesSave")
									// localStorage.removeItem("ShirionProducts")
									// localStorage.removeItem("AllProductsPricess")
									// localStorage.removeItem("SpecPriceSs")
									localStorage.setItem('Updating', 'true');
									this.Updating = true;
									// localStorage.removeItem("DailyOrder")
									localStorage.removeItem('refresh');
									localStorage.removeItem('SaveMainGroups');
									localStorage.removeItem('AllSavedMahlakot');

									localStorage.setItem('AllClients', compress(JSON.stringify(this.AllClients)));
									localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
									setTimeout(() => {
										this.ShowOptions = true;
									}, 1000);
								} else {
									localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
									alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');
									setTimeout(() => {
										this.ShowOptions = true;
									}, 1000);
								}
							},
							err => {
								localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
								alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');

								setTimeout(() => {
									this.ShowOptions = true;
								}, 1000);
							},
						);
					},
					err => {
						localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
						alert('לא התקבלו מחלקות חדשות, לא ניתן לגשת לשרת');
						this.ShowOptions = true;
					},
				);
			}
		} else {
			this.ShowOptions = false;

			console.log(performance.now(), 'start');

			// await this.updateCustomerInformation();

			console.log(performance.now(), 'end');

			this._ss.GetGroups().subscribe(
				res => {
					this.GroupName = res;
					this.GroupName = this.GroupName.recordset;

					if (this.GroupName !== null && this.GroupName !== undefined && res !== 'RequestError' && res !== 'ConnectionError') {
						localStorage.setItem('GroupName', JSON.stringify(this.GroupName));

						this._ss.GetAllClients().subscribe(
							res => {
								this.AllClients = res;
								this.AllClients = this.AllClients.recordset;

								if (this.AllClients !== null && this.AllClients !== undefined && res !== 'RequestError' && res !== 'ConnectionError') {
									//  localStorage.removeItem("AllProducts")
									//  localStorage.removeItem("AllDocTypesSave")
									//  localStorage.removeItem("ShirionProducts")
									//  localStorage.removeItem("AllProductsPricess")
									//  localStorage.removeItem("SpecPriceSs")
									localStorage.setItem('Updating', 'true');
									//  localStorage.removeItem("DailyOrder")
									localStorage.removeItem('refresh');
									localStorage.removeItem('SaveMainGroups');
									localStorage.removeItem('AllSavedMahlakot');

									// if (document.location.origin.match('localhost')){
									// 	console.log('localhost');
									// 	this.AllClients = this.AllClients.map(ac => {
									// 		if (ac.ClientId == '6404'){
									// 			ac.BCU = 1
									// 		}
									// 		return ac
									// 	})
									// }

									localStorage.setItem('AllClients', compress(JSON.stringify(this.AllClients)));
									localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));

									setTimeout(() => {
										this.ShowOptions = true;
									}, 1000);
								} else {
									localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
									alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');
									setTimeout(() => {
										this.ShowOptions = true;
									}, 1000);
								}
							},
							err => {
								localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
								alert('לא התקבלו לקוחות חדשים, ישנה תקלה בשרת');

								setTimeout(() => {
									this.ShowOptions = true;
								}, 1000);
							},
						);
					} else {
						localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
						alert('לא התקבלו מחלקות חדשות, ישנה תקלה בשרת');
						this.ShowOptions = true;
					}
				},
				err => {
					localStorage.setItem('lastupdate', JSON.stringify(this.DateUpdate.toISOString()));
					alert('לא התקבלו מחלקות חדשות, ישנה תקלה בשרת');
					this.ShowOptions = true;
				},
			);
		}
	}

	// ngOnDestroy(): void {}

	changeAdminStatus(string: AdminTypes) {
		localStorage.setItem('Admin', string);
		this.Admin = string;
	}

	deleteAndReload() {
		localStorage.clear();
		location.reload();
	}

	makeMelaketAndReload(event: MatSelectChange) {
		const { value } = event;

		localStorage.setItem('Admin', value);
		location.reload();
	}

	replaceSavedCustomerInformation() {}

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
					localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
					resolve();
				},
				error: err => {
					resolve();
				},
			});
		});
	}

	async getUserInfo() {
		return await new Promise<void>(resolve => {
			const username = localStorage.getItem('AgentId');
			const password = localStorage.getItem('Password');

			if (!username || !password) {
				return resolve();
			}

			this._ss.loginService(username, password).subscribe({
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
				next: (res: any) => {
					if (res && res !== 'RequestError' && res !== 'ConnectionError') {
						if (!res.recordset?.length) {
							alert('לא התקבלו לקוחות');
							this.ShowOptions = true;
							return resolve();
						}
						this.AllClients = res.recordset;

						localStorage.setItem('AllClients', compress(JSON.stringify(this.AllClients)));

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

	// ChangeCustNumFun() {

	//   const changeNumValue = this.form.controls['ChangeCustNumCode'].value
	//   const customCode = this._ss.CustomerInformation.CustomLogoutCode

	//   if (!changeNumValue || changeNumValue === '0') return

	//   if (customCode !== '0' && changeNumValue === '8491' && customCode !== '8491') return

	//   if (changeNumValue.toLowerCase() === (customCode || '8491')) {

	//     this.Loading = true

	//     this._ss.GetCustInfo(this.form.controls['ChangeCustNum'].value).subscribe(
	//       res => {

	//         this.Loading = false

	//         this._ss.CustomerInformation = res
	//         this._ss.CustomerInformation = this._ss.CustomerInformation.recordset

	//         if (this._ss.CustomerInformation.length === 0 || res == "RequestError" || res === "ConnectionError") {

	//           this._ss.CustomerInformation = this.CustomerInformation

	//           alert("קוד או מספר חברה לא תקין")

	//         } else {

	//           this._ss.CustomerInformation = this._ss.CustomerInformation[0]
	//           localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
	//           this.form.reset()
	//           alert("בוצע בהצלחה" + "-" + this._ss.CustomerInformation.CustNum)
	//         }

	//       }, err => {
	//         this.Loading = false
	//         alert("ישנה תקלה בשרת")
	//       }

	//     )

	//   } else {
	//     alert("קוד או מספר חברה לא תקין")
	//   }

	// }

	DisconnectAndMoveToLogin() {
		this.DisconnectPop = true;
	}

	HelpDisconnect;

	YesDisconnect() {
		this.Loading = true;

		if (this.online === true) {
			this.LoggoutPop = true;

			this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
				next: res => {
					this._ss.loginServiceDisconnected(this._ss.AgentIdConnected).subscribe((res: any) => {
						this.HelpDisconnect = res.recordset;
						// this.HelpDisconnect = this.HelpDisconnect.recordset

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
							localStorage.clear();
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

	NoDisconnect() {
		this.DisconnectPop = false;
	}

	MoveAdmin() {
		this._router.navigate(['admin']);
	}

	DisCode = false;

	DisCodeFun() {
		const disCodeValue = this.form.controls['DisCodeForm'].value;
		const customCode = this._ss.CustomerInformation.CustomLogoutCode;

		if (!disCodeValue || disCodeValue === '0') return;

		if (customCode && customCode !== '0' && disCodeValue === '8491' && customCode !== '8491') return;

		if (disCodeValue.toLowerCase() === customCode || disCodeValue.toLowerCase() === '8491') {
			this.Loading = true;
			this.DisCode = false;

			if (this.online === true) {
				this.LoggoutPop = true;

				this._ss.UpdateUserLogged({ AgentID: this._ss.AgentIdConnected }).subscribe({
					next: res => {
						this._ss.loginServiceDisconnected(this._ss.AgentIdConnected).subscribe((res: any) => {
							this.HelpDisconnect = res.recordset;
							// this.HelpDisconnect = this.HelpDisconnect.recordset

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
								localStorage.clear();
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
	}

	refreshCustomerInformation() {
		this._ss.closeMenu();
		this.Loading = true;

		this._ss.GetCustInfo(this._ss.CustomerInformation.CustNum).subscribe(
			res => {
				this.Loading = false;

				// TODO Bring back this logic after testing
				// if (typeof res === 'string') {
				// 	this.Loading = false;
				// 	alert('ישנה תקלה בשרת');
				// 	return;
				// }

				// this._ss.CustomerInformation = res.recordset;

				this._ss.CustomerInformation = res;
				this._ss.CustomerInformation = this._ss.CustomerInformation.recordset;

				if (this._ss.CustomerInformation.length) {
					this._ss.CustomerInformation = this._ss.CustomerInformation[0];
					localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));

					this.populateHideReportBlockedPaths();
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

	async MoveToClients() {
		const updating = localStorage.getItem('Updating') !== 'false';

		if (this.battery && this.battery < 16 && updating) {
			const userChoice = confirm('הסוללה נמוכה, האם ברצונך להמשיך עם העדכון?');
			if (!userChoice) return;
		}

		this.ShowOptions = false;

		setTimeout(async () => {
			if (!this.online) {
				this.online = window.navigator.onLine;
			}

			this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

			if (this.HasMultipleCompanys === '2' && this.online === true) {
				this.HasMultiplleCompanysPop = true;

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
			} else {
				if (this.HasMultipleCompanys === '2') {
					if (localStorage.getItem('ShowCompanys') !== null) {
						this.ShowCompanys = localStorage.getItem('ShowCompanys');
						this.ShowCompanys = JSON.parse(this.ShowCompanys);

						this.HasMultiplleCompanysPop = true;
					}
				} else {
					this.Loading = true;
					if (this._ss.CustomerInformation.RefreshClients === '1') {
						await this.handleGetAllClients();
					}
					this._router.navigate(['clients']);
				}
			}
		}, 50);
	}

	NoChoose() {
		this.HasMultiplleCompanysPop = false;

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
			this._router.navigate(['clients']);
		}, 100);
	}

	MoveToDohot(str = '') {
		if (localStorage.getItem('Updating') === null) {
			this.Loading = true;
			if (str) {
				this._router.navigate(['dohot-b2b']);
				return;
			}
			this._router.navigate(['dohot']);
		} else {
			this._ss.isMovingToDohot = true;
			this.MoveToClients();
		}
	}

	MoveToDailyReport() {
		if (localStorage.getItem('Updating') === null) {
			this.Loading = true;
			this._router.navigate(['daily-report']);
		} else {
			this.MoveToClients();
		}
	}

	UpdateDb() {
		if (this._ss.burgerMenu) this.showHideMenu();
		localStorage.removeItem('lastupdate');
		localStorage.setItem('ManualUpdate', 'true');
		this._router.navigate(['clients']);
	}

	numberOfTimesPressed = 0;
	handleSecretDisconnect() {
		if (this.numberOfTimesPressed < 12) {
			this.numberOfTimesPressed++;
		} else {
			this.LoggoutPop = true;

			localStorage.clear();
			setTimeout(() => {
				window.location.reload();
			}, 1000);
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

	showHideMenu(): void {
		this._ss.openMenuAndAnimateButton(document.querySelector('label.toggle'));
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
}
