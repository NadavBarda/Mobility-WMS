import { Component, OnDestroy, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { MismachimService } from 'src/app/services/mismachim.service';
import { AlertService } from 'src/app/services/alert.service';
import { MsgType } from 'src/app/Interfaces/alerts';
import { BaseComponent } from '../base-component/base.component';

@Component({
	selector: 'app-clientcard',
	templateUrl: './clientcard.component.html',
	styleUrls: ['./clientcard.component.scss'],
})
export class ClientcardComponent extends BaseComponent implements OnInit, OnDestroy {
	constructor(public router: Router, public _fb: FormBuilder, public _receipts: ReceiptsService, public _mismachim: MismachimService, private _alert: AlertService) {
		super();
	}

	public OneClientInfo = this._ss.OneClientInfo;
	public ForLenghtError;
	public notLoadingHovot = true;
	public TeudotPerClient = [];
	public ChecksShow;
	public Admin;
	public AllHovotHeaders;
	public online;
	public ShowContacts = false;
	addressToShow;
	custExtraArray = [];
	isPartOfPopup = !location.pathname.includes('client-card');

	hovot$: Subscription;
	timeoutID: number;
	hovotStatus;

	receipts = [];
	receiptsPopupOpen = false;

	isB2BAgent = false;

	destroy$ = new Subject<void>();

	async ngOnInit() {
		this._mismachim.docTypes = [];
		this._mismachim.allMismachimClient = [];
		this._mismachim.scrollY = 0;

		this._mismachim.docTypeControl.reset();

		this.online = window.navigator.onLine;

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		if (this.Admin && this.Admin.includes('b2b')) {
			this.isB2BAgent = true;
		}

		window.scrollTo(0, 0);

		console.log(this.OneClientInfo);

		if (this._ss.OneClientInfo === null) {
			this.router.navigate(['clients']);
			return;
		}

		this.addressToShow = this.OneClientInfo.CE5 == 'AA' ? this.OneClientInfo.CE1 : `${this.OneClientInfo.Address}, ${this.OneClientInfo.CustCity}`;

		this.custExtraArray = [this.OneClientInfo.CE1, this.OneClientInfo.CE2, this.OneClientInfo.CE3, this.OneClientInfo.CE4, this.OneClientInfo.CE5].filter(ce => ce);

		if (this.isPartOfPopup) {
			this.custExtraArray = [];
		}

		if (!this.isPartOfPopup) {
			// this._alert.handleAlertLogic(MsgType.clientCard);
		}

		if (this._ss.OneClientInfoDebt === null) {
			this.timeoutID = window.setTimeout(async () => {
				this.hovot$.unsubscribe();

				await this.getHovotLocal();
				this.notLoadingHovot = true;
			}, 15000);

			const hovot = await this.getAllHovotHeadersFromLocalDB();

			if (hovot) {
				this.AllHovotHeaders = hovot;
			}

			if (hovot && this.online === false) {
				clearTimeout(this.timeoutID);
				await this.getHovotLocal();
				this.notLoadingHovot = true;
			} else {
				this.notLoadingHovot = false;

				this.hovot$ = this._ss
					.GetOneClientInfoDebt(this.OneClientInfo.ClientId)
					.pipe(takeUntil(this.destroy$))
					.subscribe(
						res => {
							clearTimeout(this.timeoutID);
							this._ss.OneClientInfoDebt = res;
							this._ss.OneClientInfoDebt = this._ss.OneClientInfoDebt.recordset;
							this.notLoadingHovot = true;

							if (this._ss.AutoMoveHovot === 1) {
								this.router.navigate(['client-hovot'], { replaceUrl: true });
							}
						},
						err => {
							clearTimeout(this.timeoutID);

							this.getHovotLocal();
							this.notLoadingHovot = true;
						},
					);
			}
		}

		if (this._ss.CustomerInformation.CustGetInfoWhenEnter !== '1' && !this.isPartOfPopup) {
			this._receipts
				.getReceiptsFiltered(this.OneClientInfo.ClientId, this._ss.AgentIdConnected, this.OneClientInfo.company)
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: (res: any) => {
						if (typeof res === 'string') {
							console.log('receipts error');
							console.log({ res });
							return;
						}

						this.receipts = this._receipts.receipts = res.recordset;
					},
				});

			if (this._ss.AllOrdersDetailsClient === null) {
				this._ss
					.GetAllTeudot()
					.pipe(takeUntil(this.destroy$))
					.subscribe(
						res => {
							this.ForLenghtError = res;
							this._ss.AllOrdersDetailsClient = this.ForLenghtError.recordset;
							if (this._ss.AllOrdersDetailsClient !== null && this._ss.AllOrdersDetailsClient !== undefined && this._ss.AllOrdersDetailsClient.length !== 0) {
								for (let x = 0; x < this._ss.AllOrdersDetailsClient.length; x++) {
									if (this._ss.AllOrdersDetailsClient[x].Client_Id === this._ss.OneClientInfo.ClientId) {
										let data = this.TeudotPerClient.find(ob => ob.TeudaNum === this._ss.AllOrdersDetailsClient[x].TeudaNum);
										if (data === undefined) {
											this.TeudotPerClient.push(this._ss.AllOrdersDetailsClient[x]);
										}
									}
								}
							}
							this._ss.TeudotPerClient = this.TeudotPerClient;
							if (this._ss.AutoMoveHovot === 1) {
								this.router.navigate(['client-hovot'], { replaceUrl: true });
							}
						},
						err => {
							// alert( "ישנה תקלה בשרת, לא התקבלו תעודות לקוח");
							// this.router.navigate(['clients'])
						},
					);
			} else {
				if (this._ss.AllOrdersDetailsClient !== null && this._ss.AllOrdersDetailsClient !== undefined && this._ss.AllOrdersDetailsClient.length !== 0) {
					for (let x = 0; x < this._ss.AllOrdersDetailsClient.length; x++) {
						if (this._ss.AllOrdersDetailsClient[x].Client_Id === this._ss.OneClientInfo.ClientId) {
							let data = this.TeudotPerClient.find(ob => ob.TeudaNum === this._ss.AllOrdersDetailsClient[x].TeudaNum);
							if (data === undefined) {
								this.TeudotPerClient.push(this._ss.AllOrdersDetailsClient[x]);
							}
						}
					}
				}
				this._ss.TeudotPerClient = this.TeudotPerClient;
				if (this._ss.AutoMoveHovot === 1) {
					this.router.navigate(['client-hovot'], { replaceUrl: true });
				}
			}
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();

		clearTimeout(this.timeoutID);
	}

	//NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS

	public handleBackButton() {
		this._ss.OneClientInfoDebt = null;

		history.back();
	}

	public MoveMismachim() {
		this.router.navigate(['mismachim']);
	}

	public MoveNewBizoim() {
		this.router.navigate(['bizoim-lekohot-year']);
		this._ss.ParamBitzoimClientCard = this._ss.OneClientInfo.ClientId;
	}

	public MoveToClientActiv() {
		if (this._ss.CustomerInformation.CustChange1 === '1') {
			this.router.navigate(['client-activ2']);
		} else if (this._ss.CustomerInformation.CustChange1 === '2') {
			this.router.navigate(['client-activ3']);
		} else {
			this.router.navigate(['client-activ']);
		}
	}

	public MoveToReports() {
		this.router.navigate(['client-reports']);
	}

	public MoveToClientTeudot() {
		this.router.navigate(['client-teudot']);
	}

	public MoveToClientHovot() {
		this.router.navigate(['client-hovot']);
	}

	public MoveToProductsAzmana() {
		this._ss.SpecPriceSs = null;
		this._ss.MivzaA = null;

		this._ss.DocTypeName = 'הזמנה';
		this._ss.DocType = 11;
		this._ss.DocTypeShrion = 0;

		this.router.navigate(['products']);
	}

	public MoveToProductsAhzara() {
		this._ss.SpecPriceSs = null;
		this._ss.MivzaA = null;

		this._ss.DocTypeName = 'ת.החזרה';
		this._ss.DocType = 74;
		this._ss.DocTypeShrion = 0;

		this.router.navigate(['products']);
	}

	public HelpChecksShow = 0;
	public GetOpenChecks() {
		if (this.HelpChecksShow === 0) {
			this._ss.GetAllOpenChecksPerClient().subscribe(
				res => {
					this.ChecksShow = res;
					this.ChecksShow = this.ChecksShow.recordset;
					this.HelpChecksShow = 1;
				},
				err => {
					alert('ישנה תקלה בשרת');
					this.router.navigate(['clients'], { replaceUrl: true });
				},
			);
		}
	}

	profileButtonTypes = {
		Refresh: 'refresh',
		Revert: 'revert',
		Shop: 'shop',
	};
	isRefreshActive = false;
	isRevertActive = false;
	isShopActive = false;
	showRejectBlock = false;
	showDebtTable = false;
	showPopup = false;
	showReports = false;
	showAttentionPopup = false;

	// activeProfileButton(type: string): void {
	// 	this.isRefreshActive = false;
	// 	this.isRevertActive = false;
	// 	this.isShopActive = false;

	// 	switch (type) {
	// 		case this.profileButtonTypes.Refresh:
	// 			this.isRefreshActive = true;
	// 			this.showReports = true;
	// 			break;

	// 		case this.profileButtonTypes.Revert:
	// 			this.isRevertActive = true;
	// 			break;

	// 		case this.profileButtonTypes.Shop:
	// 			this.isShopActive = true;
	// 			break;
	// 	}
	// }

	showHideReject(): void {
		if (this.showRejectBlock === true) {
			this.showRejectBlock = false;
		} else {
			this.showRejectBlock = true;
			this.GetOpenChecks();
		}
	}

	showHidePopup(value: boolean): void {
		this.showPopup = value;
	}

	async getHovotLocal() {
		if (!this.AllHovotHeaders?.length) {
			const hovot = await this.getAllHovotHeadersFromLocalDB();

			if (!hovot) {
				this.hovotStatus = 'ישנה תקלת תקשורת, לא ניתן לראות חובות';
				return;
			}

			this.AllHovotHeaders = hovot;
		}

		this._ss.OneClientInfoDebt = [];

		for (let x = 0; x < this.AllHovotHeaders.length; x++) {
			if (this.AllHovotHeaders[x].DebtCustCode === this.OneClientInfo.ClientId && this.AllHovotHeaders[x].Company === this.OneClientInfo.company) {
				this._ss.OneClientInfoDebt.push(this.AllHovotHeaders[x]);
			}
		}

		this.hovotStatus = 'לא ניתן להביא חובות חדשים בשל תקלת תקשורת';

		if (this._ss.AutoMoveHovot === 1) {
			this.router.navigate(['client-hovot'], { replaceUrl: true });
		}
	}
}
