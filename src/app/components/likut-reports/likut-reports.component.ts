import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, fromEvent, takeUntil, debounceTime, distinctUntilChanged, catchError, throwError, map } from 'rxjs';
import { AllClients } from 'src/app/Interfaces/all-clients';
import { LikutFromSql, LikutStatus } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { TEUDA_TYPES } from '../clients/clients.component';

type LikutDisplay = { teudot: LikutFromSql[]; TeudaNum: string; Client_Name: string; Client_Id: string; User_Name: string; LikutDate: string; LikutStatus: LikutStatus; TotalLines: number };

@Component({
	selector: 'app-likut-reports',
	templateUrl: './likut-reports.component.html',
	styleUrls: ['./likut-reports.component.scss'],
})
export class LikutReportsComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, private _router: Router, private _fb: FormBuilder, public _likut: LikutService, private _loading: LoadingService) {}

	minDate = new Date();

	form = this._fb.nonNullable.group({
		Month: ['', Validators.required],
		Day: ['', Validators.required],
		AgentChosen: ['', Validators.required],
		Truck: ['', [Validators.required, Validators.minLength(6)]],
		TruckAll: ['', [Validators.required, Validators.minLength(6)]],
		TeudaQuantity: [0, [Validators.required, Validators.min(0)]],
		TeudaPackQuantity: [0, [Validators.required, Validators.min(0)]],
		TeudaBonusQuantity: [0, [Validators.required, Validators.min(0)]],
		TeudaItemDiscount: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
		TeudaPrice: [0, [Validators.required, Validators.min(0)]],
		Search: [''],
		FromDate: ['', Validators.required],
		ToDate: ['', [Validators.required, Validators.min(this.minDate.getTime())]],
		DocType: [null],
		Agent: [null],
		Status: [null],
		ClientSearch: [''],
	});
	Teudot;
	teudotOriginalResponse;
	AllTeudotReset;
	TeudotEach;
	TeudotEachString;
	Main = true;
	Each = false;
	Last = false;
	Loading = true;
	LoadingSeeTeuda = false;
	SeeTeudaLoaded = false;
	Agents;
	TeudotTableEach;
	LoaingConfirm = false;
	TotalArrayChecked = 0;
	TotalArray = 0;
	ArrayChecked = [];
	HasMultipleCompanys;
	SeeTrucks = '0';
	Admin;
	LocalSaveTrucksSent = [];
	LocalSaveTrucksSentHelp;

	AgentsForAdminArray;
	FilterTeudot = [];

	showLogoutPopup = false;

	today = new Date();
	windowWidth: number;
	movingOffset = { x: 0, y: 0 };
	document = document;
	history = history;

	agentsToGet = [];

	allTeudotAgents = [];

	LoadingBack = false;

	showFilterPopup = false;

	Doc: Set<string> = new Set();
	DocArr = [];

	AgentSet: Set<string> = new Set();
	AgentArray = [];

	statusSet: Set<string> = new Set();
	statusArray = [];

	destroy$: Subject<void> = new Subject();

	AllClients: Record<string, { Client_Name: string; Client_Id: string }> = {};

	AllProducts;
	hasReports = false;

	allTeudot: LikutFromSql[] = [];
	allTeudotObject$: BehaviorSubject<Record<string, LikutFromSql[]>> = new BehaviorSubject({});
	teudotDisplay$: BehaviorSubject<LikutDisplay[]> = new BehaviorSubject([]);

	scrollY = 0;

	isB2BPage = location.pathname.includes('B2B');
	isAutoluxb2bDashboard = location.pathname.includes('mobilitydashbord-B2B-autolux');

	hasTeudaProfitColumn = false;

	hasTeudaSupplyDateColumn = false;
	hasTeudaDeliveryCityColumn = false;

	autoluxDisplayArray: any[] = [];
	autoluxDisplayArray$ = new BehaviorSubject(this.autoluxDisplayArray);

	tableHeight: string | number = '';

	canDeleteTeudaInOneQueryAndPermanently = false;

	openedLikut$ = new BehaviorSubject<LikutFromSql[]>([]);
	isLikutViewPopupOpen$ = this.openedLikut$.pipe(map(value => value.length));

	showQuantity = this._ss.CustomerInformation.LikutType === '0' || this._ss.CustomerInformation.LikutType === '1';
	showPackQuantity = this._ss.CustomerInformation.LikutType === '0' || this._ss.CustomerInformation.LikutType === '2';

	async ngOnInit() {
		this._ss.OneClientInfoDebt = null;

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
			this._router.navigate(['login']);
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		this.windowWidth = window.innerWidth;

		// TODO - check if this is needed, window width is changed only in development
		fromEvent(window, 'resize')
			.pipe(takeUntil(this.destroy$))
			.subscribe((evt: any) => {
				this.windowWidth = evt.currentTarget.innerWidth;
			});

		window.scrollTo(0, 0);

		// if (this._ss.CustomerInformation.Submanagers == '1') {
		// 	if (!this._ss.agentsOfSubmanager.length) {
		// 		this._ss.getAdminAgents().subscribe({
		// 			next: res => {
		// 				if (typeof res == 'string') {
		// 					alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
		// 					return;
		// 				}

		// 				this.agentsToGet = res.recordset.map(obj => obj.Agent);
		// 				this.agentsToGet.push(this._ss.AgentIdConnected);

		// 				this.getAllTeudot();
		// 			},
		// 			error: err => {
		// 				alert('שגיאת שרת');
		// 			},
		// 		});
		// 	} else {
		// 		this.agentsToGet = this._ss.agentsOfSubmanager;
		// 		this.getAllTeudot();
		// 	}
		// } else {
		// 	this.getAllTeudot();
		// }

		await this.updateLikut();

		// this.form.controls['Search'].valueChanges.pipe(debounceTime(100), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(val => {
		// 	this.TotalArray = 0;
		// 	this.TotalArrayChecked = 0;
		// 	this.ArrayChecked = [];
		// 	this.Teudot = [];

		// 	this.form.controls['Status'].reset();
		// 	this.form.controls['DocType'].reset();
		// 	this.form.controls['Agent'].reset();
		// 	this.form.controls['FromDate'].reset();
		// 	this.form.controls['ToDate'].reset();

		// 	if (val) {
		// 		const splitValue = val.split(' ');

		// 		for (let i = 0; i < this.teudotOriginalResponse.length; i++) {
		// 			let counter = 0;

		// 			const { Client_Name, TeudaNum, TeudaNewNum, TuedaErpDocNum } = this.teudotOriginalResponse[i];

		// 			const Client_NameWithoutSpaces = (Client_Name || '').replace(/\s/g, '').toLowerCase(),
		// 				TeudaNumWithoutSpaces = (TeudaNum || '').replace(/\s/g, '').toLowerCase(),
		// 				TeudaNewNumWithoutSpaces = (TeudaNewNum || '').replace(/\s/g, '').toLowerCase(),
		// 				TuedaErpDocNumWithoutSpaces = (TuedaErpDocNum || '').replace(/\s/g, '').toLowerCase(),
		// 				allStrings =
		// 					typeof Client_NameWithoutSpaces === 'string' &&
		// 					typeof TeudaNumWithoutSpaces === 'string' &&
		// 					typeof TeudaNewNumWithoutSpaces === 'string' &&
		// 					typeof TuedaErpDocNumWithoutSpaces === 'string';

		// 			// V8 optimizes this if statement, maybe
		// 			if (allStrings) {
		// 				for (let j = 0; j < splitValue.length; j++) {
		// 					if (
		// 						(Client_NameWithoutSpaces && Client_NameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
		// 						(TeudaNumWithoutSpaces && TeudaNumWithoutSpaces.indexOf(splitValue[j]) > -1) ||
		// 						(TeudaNewNumWithoutSpaces && TeudaNewNumWithoutSpaces.indexOf(splitValue[j]) > -1) ||
		// 						(TuedaErpDocNumWithoutSpaces && TuedaErpDocNumWithoutSpaces.indexOf(splitValue[j]) > -1)
		// 					) {
		// 						counter++;
		// 					}
		// 				}
		// 			}

		// 			if (counter === splitValue.length) {
		// 				this.Teudot.push(this.teudotOriginalResponse[i]);
		// 			}
		// 		}

		// 		for (let x = 0; x < this.Teudot.length; x++) {
		// 			this.TotalArray += this.Teudot[x].TeudaTotalSum;
		// 		}
		// 		return;
		// 	}

		// 	this.Teudot = this.teudotOriginalResponse;

		// 	for (let x = 0; x < this.Teudot.length; x++) {
		// 		this.TotalArray += this.Teudot[x].TeudaTotalSum;
		// 	}

		// 	this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx => ((chckbx as HTMLInputElement).checked = false));
		// });

		this.form.controls['FromDate'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
			this.form.controls['ToDate'].reset();

			this.minDate = new Date(val);
		});

		setTimeout(() => {
			const [header, filterRow] = document.querySelectorAll('header, .filter-row');

			let height = header.getBoundingClientRect().height;

			if (filterRow) {
				height += filterRow.getBoundingClientRect().height;
			}

			// zoom: 1.2
			if (this.windowWidth > 767 && this.windowWidth < 1099) {
				height *= 2.2;
			}
			this.tableHeight = height + 'px';
		}, 0);
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
		this.document.body.classList.remove('no-scroll');
		this._loading.changeLoadingStatuses({ isLoading: false });
	}

	shouldClientCardPopupShow = false;

	openClientCardPopup(teuda) {
		// this.scrollY = scrollY;
		// const client = this.allClients.find(ac => ac.Client_Name == teuda.Client_Name);
		// if (client) {
		// 	document.body.classList.add('no-scroll');
		// 	this.shouldClientCardPopupShow = true;
		// 	this._ss.OneClientInfo = client;
		// 	setTimeout(() => {
		// 		window.scrollTo({ top: this.scrollY });
		// 	}, 0);
		// }
	}

	companies = [];

	getAllTeudot() {
		this._ss.GetTeudotDashbord(this.agentsToGet).subscribe(
			async (res: any) => {
				if (typeof res === 'string') return;

				const companiesSet = new Set();

				for (let x = 0; x < this.Teudot.length; x++) {
					const teuda = this.Teudot[x];
					companiesSet.add(teuda.Company);

					teuda.TeudaTypeName = TEUDA_TYPES[teuda.TeudaType];

					this.Doc.add(teuda.TeudaTypeName);
					this.AgentSet.add(teuda.AgentID);
					this.statusSet.add(teuda.Status);
				}

				this.DocArr = [...this.Doc];
				this.AgentArray = [...this.AgentSet];
				this.statusArray = [...this.statusSet];

				this.AllTeudotReset = this.Teudot;

				const hasCompanies = this.companies.length > 0;

				for (let x = 0; x < this.Teudot.length; x++) {
					if (hasCompanies) {
						this.Teudot[x].CompanyName = this.companies.find(c => c.Company === this.Teudot[x].Company)?.CompanyName;
					}
					this.TotalArray += this.Teudot[x].TeudaTotalSum;
				}
			},
			err => {
				alert('שגיאת שרת');
			},
		);
	}

	dateInvalid = false;

	handleDateChange(val) {
		if (val == 'from') {
			this.dateInvalid = this.form.controls['FromDate'].invalid || this.form.controls['ToDate'].invalid;
			console.log({ dateInvalid: this.dateInvalid, from: this.form.controls['FromDate'].invalid, to: this.form.controls['ToDate'].invalid });
		} else {
			if (!this.form.controls['FromDate'].value || new Date(this.form.controls['FromDate'].value).getTime() > new Date(this.form.controls['ToDate'].value).getTime()) {
				const msg = !this.form.controls['FromDate'].value ? "ערך 'מתאריך' אינו תקין" : "ערך 'עד תאריך' אינו יכול להיות קטן מערך 'מתאריך'";
				alert(msg);
				this.dateInvalid = true;
				this.form.controls['ToDate'].reset();
			} else {
				this.dateInvalid = false;
			}
		}
	}

	handleAdvancedSearch() {
		// Make search input text disappear without triggering valueChanges()
		(this.document.querySelector('#search-Input') as HTMLInputElement).value = '';

		this.TotalArray = 0;
		this.TotalArrayChecked = 0;
		this.ArrayChecked = [];

		const { FromDate, ToDate, DocType, Agent, Status } = this.form.value;

		console.log({ FromDate, ToDate, DocType, Agent, Status });

		this.Teudot = this.teudotOriginalResponse;

		const day = 1000 * 60 * 60 * 24;

		//Can't submit without both, but whatever
		if (FromDate && ToDate) {
			// Changed from TeudaSupplyDate
			const dateToSearch = this._ss.CustomerInformation.CustChange2 === '1' ? 'SupplyDate' : 'TeudaDate';

			this.Teudot = this.Teudot.filter(td => new Date(td[dateToSearch]).getTime() >= new Date(FromDate).getTime() && new Date(td[dateToSearch]).getTime() <= new Date(ToDate).getTime() + day);
		}

		if (DocType?.length) {
			this.Teudot = this.Teudot.filter(td => DocType.includes(td.TeudaTypeName));
		}

		if (Agent?.length) {
			this.Teudot = this.Teudot.filter(td => Agent.includes(td.AgentID));
		}

		if (Status?.length) {
			this.Teudot = this.Teudot.filter(td => Status.includes(td.Status));
		}

		this.showFilterPopup = false;

		for (let x = 0; x < this.Teudot.length; x++) {
			this.TotalArray += this.Teudot[x].TeudaTotalSum;
		}

		this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx => ((chckbx as HTMLInputElement).checked = false));
	}

	SearchClear() {
		if (this.form.controls['Search'].value) {
			this.form.controls['Search'].reset();
		} else {
			this.form.controls['Status'].reset();
			this.form.controls['DocType'].reset();
			this.form.controls['Agent'].reset();
			this.form.controls['FromDate'].reset();
			this.form.controls['ToDate'].reset();

			this.clearEverything();
		}
	}

	//TODO refactor into two different methods

	clearEverything() {
		this.TotalArray = 0;
		this.TotalArrayChecked = 0;
		this.ArrayChecked = [];
		this.Teudot = [];

		this.Teudot = this.teudotOriginalResponse;

		for (let x = 0; x < this.Teudot.length; x++) {
			this.TotalArray += this.Teudot[x].TeudaTotalSum;
		}

		this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx => ((chckbx as HTMLInputElement).checked = false));
	}

	ChooseTruckPopAll = false;
	TeudaNumChoosenAll;
	ConfirmTruckPopAll = false;
	ErrorTruckPopAll = false;
	ShowConformButtonTruckAll = true;

	SendTrucks = [];
	SendTrucksSendOnly = [];

	ChooseTruckCloseAll() {
		this.ChooseTruckPopAll = false;
		this.ErrorTruckPopAll = false;
		this.ConfirmTruckPopAll = false;
		this.ShowConformButtonTruckAll = true;
	}

	SubmitTruckAll() {
		if (this.ArrayChecked.length < 51) {
			this.SendTrucks = [];
			this.SendTrucksSendOnly = [];

			if (this.form.controls['TruckAll'].value !== null) {
				if (this.ArrayChecked.length > 0) {
					if (this.form.controls['TruckAll'].value.length > 0) {
						this.ErrorTruckPopAll = false;
						this.ConfirmTruckPopAll = false;
						this.ShowConformButtonTruckAll = false;

						for (let x = 0; x < this.ArrayChecked.length; x++) {
							this.SendTrucks.push({ TruckNum: this.form.controls['TruckAll'].value, TeudaNum: this.ArrayChecked[x].TeudaNum });
							this.SendTrucksSendOnly.push({ TeudaNum: this.ArrayChecked[x].TeudaNum });
						}

						setTimeout(() => {
							this._ss
								.UpdateTDataOneStringTruckAll({ DataString: JSON.stringify(this.SendTrucksSendOnly), TruckNum: this.form.controls['TruckAll'].value, UserID: this._ss.UserIdConnected })
								.subscribe(
									res => {
										if (res === 'RequestError' || res === 'ConnectionError') {
											this.ErrorTruckPopAll = true;
											this.ShowConformButtonTruckAll = true;
										} else {
											this.form.controls['TruckAll'].reset();
											this.ConfirmTruckPopAll = true;
											for (let x = 0; x < this.SendTrucks.length; x++) {
												this.LocalSaveTrucksSent.push({ TruckNum: this.SendTrucks[x].TruckNum, TeudaNum: this.SendTrucks[x].TeudaNum });
												for (let y = 0; y < this.Teudot.length; y++) {
													if (this.Teudot[y].TeudaNum === this.SendTrucks[x].TeudaNum) {
														this.Teudot[y].TruckNum = this.SendTrucks[x].TruckNum;
													}
												}
											}

											localStorage.setItem('LocalSaveTrucksSent', JSON.stringify(this.LocalSaveTrucksSent));

											console.log(this.LocalSaveTrucksSent);

											this.ArrayChecked = [];
										}
									},
									err => {
										this.ErrorTruckPopAll = true;
										this.ShowConformButtonTruckAll = true;
									},
								);
						}, 1000);
					} else {
						alert('אנא הזן פרטים');
					}
				} else {
					alert('חייב לסמן תעודות לבחירת משאית');
				}
			}
		} else {
			alert('ניתן לשייך עד 50 תעודות בבת אחת');
		}
	}

	ClosePopsAll() {
		this.ErrorTruckPopAll = false;
		this.ConfirmTruckPopAll = false;
	}

	ProductsToEdit;
	EditTrueFalse = false;
	teudaProductsAfterEdit;
	TeudaNumToEdit;
	TDataOneStringChangeStatusTeudaNum;
	indexOfCurrentlyOpenedTeuda;
	shouldShowTeudaAlreadyChangedPopup;

	@ViewChild('teudotTableNames') rightSideOfTeudaProducts: ElementRef<HTMLTableCellElement>;

	EditTeuda(value, valueOriginalNum, TeudaIndex) {
		this.indexOfCurrentlyOpenedTeuda = TeudaIndex;
		this.TDataOneStringChangeStatusTeudaNum = valueOriginalNum;
		this.document.body.classList.add('no-scroll');

		this.TeudaNumToEdit = value;

		this._ss.GetProductsToEditTeuda(value).subscribe(
			(res: any) => {
				this.ProductsToEdit = res.recordset;

				this.EditTrueFalse = true;
				setTimeout(() => {
					this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
				}, 10);

				const arrayOfKeysToAdd = ['TeudaPackQuantity', 'TeudaQuantity', 'TeudaPrice', 'TeudaItemDiscount', 'TeudaItemNetPrice', 'TeudaTotalRow', 'TeudaBonusQuantity', 'TeudaSupplyDate'];

				for (const product of this.ProductsToEdit) {
					for (const key of arrayOfKeysToAdd) {
						product[key + 'Original'] = product[key];
					}
				}

				console.log(res);
				console.log('results');
			},
			err => {
				console.log(err);
				console.log('error');
				alert('אירעה שגיאה בהבאת תעודה, אנא נסה שנית מאוחר יותר.');
			},
		);
	}

	MyProductId = null;
	productIndex = null;
	openProductofTeudaToEdit(ProductId) {
		// this.productIndex = this.ProductsToEdit.findIndex(prd => prd.ProductId == ProductId);
		// this.selectedProductToEdit = this.ProductsToEdit[this.productIndex];
		// this.MyProductId = ProductId;
		// this.form.setValue({
		// 	...this.form.value,
		// 	TeudaPackQuantity: this.selectedProductToEdit.TeudaPackQuantity,
		// 	TeudaQuantity: this.selectedProductToEdit.TeudaQuantity,
		// 	TeudaPrice: this.selectedProductToEdit.TeudaPrice,
		// 	TeudaItemDiscount: this.selectedProductToEdit.TeudaItemDiscount,
		// 	TeudaBonusQuantity: this.selectedProductToEdit.TeudaBonusQuantity,
		// });
		// this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
		// 	if (
		// 		val.TeudaPackQuantity != this.selectedProductToEdit.TeudaPackQuantity ||
		// 		val.TeudaQuantity != this.selectedProductToEdit.TeudaQuantity ||
		// 		val.TeudaPrice != this.selectedProductToEdit.TeudaPrice ||
		// 		val.TeudaItemDiscount != this.selectedProductToEdit.TeudaItemDiscount ||
		// 		val.TeudaBonusQuantity != this.selectedProductToEdit.TeudaBonusQuantity
		// 	) {
		// 		this.shouldShowButtonRow = true;
		// 	} else {
		// 		this.shouldShowButtonRow = false;
		// 	}
		// 	this.sendEditedProductStatus = null;
		// });
	}

	selectedProductToEdit;
	shouldShowButtonRow;

	sendEditedProductStatus;

	changesToTeudaMade = false;

	teudaStatusChangeMadeBoolean = false;

	shouldAllowClosingPopup = true;

	//TODO Might be irrelevant, leftover from editting both onestring and teuda
	messageToShowAfterEdit = 'תעודה זו כבר נערכה ואושרה';

	SendEditedProduct() {
		this._ss
			.postTeudaProductEdits({
				ProductId: this.MyProductId,
				TeudaNum: this.TeudaNumToEdit,
				TeudaQuantity: this.form.controls['TeudaQuantity'].value,
				TeudaPackQuantity: this.form.controls['TeudaPackQuantity'].value,
				TeudaBonusQuantity: this.form.controls['TeudaBonusQuantity'].value,
				TeudaItemDiscount: this.form.controls['TeudaItemDiscount'].value,
				TeudaPrice: this.form.controls['TeudaPrice'].value,
				TeudaItemNetPrice: Number(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)).toFixed(2),
				TeudaTotalRow: Number(
					(this.form.controls['TeudaQuantity'].value + this.form.controls['TeudaPackQuantity'].value * this.selectedProductToEdit.TeudaUnitPerPack) *
						(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)),
				).toFixed(2),
			})
			.subscribe(
				res => {
					console.log(res);
					this.ProductsToEdit[this.productIndex].TeudaQuantity = this.form.controls['TeudaQuantity'].value;
					this.ProductsToEdit[this.productIndex].TeudaPackQuantity = this.form.controls['TeudaPackQuantity'].value;
					this.ProductsToEdit[this.productIndex].TeudaBonusQuantity = this.form.controls['TeudaBonusQuantity'].value;
					this.ProductsToEdit[this.productIndex].TeudaPrice = this.form.controls['TeudaPrice'].value;
					this.ProductsToEdit[this.productIndex].TeudaItemDiscount = this.form.controls['TeudaItemDiscount'].value;
					this.ProductsToEdit[this.productIndex].TeudaItemNetPrice = Number(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)).toFixed(2);
					this.shouldShowButtonRow = null;
					this.ProductsToEdit[this.productIndex].TeudaTotalRow = Number(
						(this.form.controls['TeudaQuantity'].value + this.form.controls['TeudaPackQuantity'].value * this.selectedProductToEdit.TeudaUnitPerPack) *
							Math.round(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)),
					).toFixed(2);

					this.sendEditedProductStatus = 'שינויים נקלטו בהצלחה!';
					this.changesToTeudaMade = true;
					this.shouldAllowClosingPopup = false;
				},
				err => {
					console.log(err);
					alert('ארעה שגיאה,אנא נסה שנית');
				},
			);
	}

	shouldSupplyDateEditPopupShow = false;

	supplyDate: Date;
	supplyDateOriginal: Date;

	supplyDateForm: FormGroup;

	teudaCreateDate: Date;

	dateEdittedSuccessfullyMsg = null;

	handleSupplyDateEditPopupOpen() {
		this.shouldSupplyDateEditPopupShow = true;
		this.supplyDate = this.ProductsToEdit[0].TeudaSupplyDate;
		this.supplyDateOriginal = this.ProductsToEdit[0].TeudaSupplyDateOriginal;
		const createDate = (this.teudaCreateDate = new Date(new Date(this.ProductsToEdit[0].TeudaCreateDate).setHours(0)));
		console.log(this.teudaCreateDate);

		console.log(createDate);

		function dateValidator(c: AbstractControl): { [key: string]: boolean } | null {
			const twoYearsFromToday = new Date(new Date().valueOf() + 1000 * 60 * 60 * 24 * 730);
			if (c.pristine) {
				return null;
			}
			const value = new Date(c.value);
			if (value < new Date(createDate) || value > twoYearsFromToday) {
				return { illegal: true };
			}
			return null;
		}
		this.supplyDateForm = this._fb.group({
			TeudaSupplyDate: [this.supplyDate, [Validators.required, dateValidator]],
		});

		this.supplyDateForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
			console.log(val);
			if (val.TeudaSupplyDate != this.supplyDateOriginal) this.shouldShowButtonRow = true;
			this.dateEdittedSuccessfullyMsg = null;
		});
	}

	handleSupplyDateEditSubmit() {
		const TeudaSupplyDate = new Date(this.supplyDateForm.value.TeudaSupplyDate).toISOString();

		console.log(TeudaSupplyDate);

		console.log(this.TDataOneStringChangeStatusTeudaNum);

		const body = { TeudaSupplyDate, TeudaNum: this.TeudaNumToEdit };

		this._ss.changeSupplyDateTeudaTable(body).subscribe(
			(res: any) => {
				if (res == 'RequestError') {
					alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר');
				} else {
					const jsond = JSON.parse(res);
					if (!jsond?.rowsAffected[0]) {
						alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר');
					} else {
						this.shouldShowButtonRow = false;
						this.dateEdittedSuccessfullyMsg = 'נתונים עודכנו בהצלחה!';
					}
				}
			},
			err => {
				alert('תקלה בעת העברת נתונים. אנא וודאו שהנכם מחוברים לאינטרנט');
			},
		);
	}

	ChangeTeudaStatusAfterFinishEditting() {
		this._ss.postTeudaStatusChange(this.TeudaNumToEdit).subscribe(
			res => {
				this._ss.postTeudaStatusChangeOnestring(this.TDataOneStringChangeStatusTeudaNum).subscribe(
					res => {
						this.messageToShowAfterEdit = 'תעודה אושרה בהצלחה. ניתן לסגור את החלון.';
						this.shouldShowTeudaAlreadyChangedPopup = true;
						const teuda = this.Teudot.find(td => td.TeudaNewNum == this.TeudaNumToEdit);
						teuda.TeudaStatus = 3;
						teuda.Status = 3;
					},
					err => {},
				);
			},
			err => {
				console.log(err);
				alert('ארעה שגיאה,אנא נסה שנית');
			},
		);
	}

	teudaDeletePopupConfirmation = false;
	messageToShowAfterDelete = 'מחיקת תעודה הינה בלתי הפיכה. להמשיך?';

	deleteTeudaFromTeudaTable() {
		if (this.canDeleteTeudaInOneQueryAndPermanently) {
			this.permanentlyDeleteTeuda();
			return;
		}
		this._ss.deleteTeudaFromTeudaTable(this.TeudaNumToEdit).subscribe(
			res => {
				this._ss.deleteTeudaFromOnestring(this.TDataOneStringChangeStatusTeudaNum).subscribe(
					res => {
						this.EditTrueFalse = this.shouldShowTeudaAlreadyChangedPopup = false;
						this.shouldAllowClosingPopup = true;
						const teuda = this.Teudot.find(td => td.TeudaNewNum != this.TeudaNumToEdit);
						teuda.TeudaStatus = 0;
						teuda.Status = 0;
						this.messageToShowAfterDelete = 'תעודה נמחקה, ניתן לסגור את החלון.';
					},
					err => {
						this._ss.deleteTeudaFromOnestring(this.TDataOneStringChangeStatusTeudaNum).subscribe(
							res => {},
							err => {
								console.log(err);
								alert('ארעה שגיאה,אנא נסה שנית');
							},
						);
					},
				);
			},
			err => {
				console.log(err);
				alert('ארעה שגיאה,אנא נסה שנית');
			},
		);
	}

	permanentlyDeleteTeuda() {
		this._ss.permanentlyDeleteTeudaFromBothOneStringAndTeuda(this.TDataOneStringChangeStatusTeudaNum, this.TeudaNumToEdit).subscribe({
			next: res => {
				this.EditTrueFalse = this.shouldShowTeudaAlreadyChangedPopup = false;
				this.shouldAllowClosingPopup = true;
				this.Teudot = this.Teudot.filter(td => td.TeudaNewNum != this.TeudaNumToEdit);
				this.messageToShowAfterDelete = 'תעודה נמחקה, ניתן לסגור את החלון.';
			},
			error: err => {},
		});
	}

	deleteProductFromTeuda(e: Event, ProductId) {
		e.stopPropagation();
		const decision = confirm('פעולה זו תנטרל את הפריט. האם להמשיך?');
		if (decision) {
			const productToEdit = this.ProductsToEdit.find(prd => prd.ProductId == ProductId);
			console.log(this.ProductsToEdit);
			console.log(productToEdit);
			this._ss
				.postTeudaProductEdits({
					ProductId,
					TeudaNum: this.TeudaNumToEdit,
					TeudaQuantity: 0,
					TeudaPackQuantity: 0,
					TeudaBonusQuantity: 0,
					TeudaItemDiscount: productToEdit.TeudaItemDiscount,
					TeudaPrice: productToEdit.TeudaPrice,
					TeudaItemNetPrice: Number(productToEdit.TeudaPrice * (1 - productToEdit.TeudaItemDiscount / 100)).toFixed(2),
					TeudaTotalRow: 0,
				})
				.subscribe(
					res => {
						this.shouldAllowClosingPopup = false;
						console.log(res);
						alert('נא לאשר תעודה בסיום העריכה');
						// this.TotalArray -= Number(Number(productToEdit.TeudaTotalRow).toFixed(2))
						this.changesToTeudaMade = true;
						productToEdit.TeudaTotalRow = productToEdit.TeudaQuantity = productToEdit.TeudaPackQuantity = productToEdit.TeudaBonusQuantity = 0;
						productToEdit.TeudaItemNetPrice = Number(productToEdit.TeudaPrice * (1 - productToEdit.TeudaItemDiscount / 100)).toFixed(2);
						// for (let x = 0; x < this.Teudot.length; x++) {
						//   this.TotalArray += this.Teudot[x].TeudaTotalSum
						// }
					},
					err => {
						alert('שגיאת שרת, אנא נסו שנית.');
					},
				);
		}
	}

	handleProductEditPopupClose() {
		this.selectedProductToEdit = this.MyProductId = this.sendEditedProductStatus = this.productIndex = null;
	}

	ChooseTruckPop = false;
	TeudaNumChoosen;
	ConfirmTruckPop = false;
	ErrorTruckPop = false;
	ShowConformButtonTruck = true;

	ChooseTruck(TeudaNum) {
		this.form.controls['Truck'].reset();

		this.ShowConformButtonTruck = true;
		this.ChooseTruckPop = true;

		this.TeudaNumChoosen = TeudaNum;

		setTimeout(() => {
			document.getElementById('TruckInput').focus();
		}, 50);
	}

	ChooseTruckClose() {
		this.ChooseTruckPop = false;
		this.ErrorTruckPop = false;
		this.ConfirmTruckPop = false;
		this.ShowConformButtonTruck = true;
	}

	SubmitTruck() {
		if (this.form.controls['Truck'].value.length > 0) {
			this.ErrorTruckPop = false;
			this.ConfirmTruckPop = false;
			this.ShowConformButtonTruck = false;

			this._ss.UpdateTDataOneStringTruck({ TeudaNum: this.TeudaNumChoosen, Truck: this.form.controls['Truck'].value }).subscribe(
				res => {
					if (res === 'RequestError' || res === 'ConnectionError') {
						this.ErrorTruckPop = true;
						this.ShowConformButtonTruck = true;
					} else {
						this.ConfirmTruckPop = true;
						this.LocalSaveTrucksSent.push({ TruckNum: this.form.controls['Truck'].value, TeudaNum: this.TeudaNumChoosen });
						localStorage.setItem('LocalSaveTrucksSent', JSON.stringify(this.LocalSaveTrucksSent));
						this.Teudot[this.Teudot.indexOf(this.Teudot.find(ob => ob.TeudaNum === this.TeudaNumChoosen))].TruckNum = this.form.controls['Truck'].value;
					}
				},
				err => {
					this.ErrorTruckPop = true;
					this.ShowConformButtonTruck = true;
				},
			);
		} else {
			alert('אנא הזן פרטים');
		}
	}

	ClosePops() {
		this.ErrorTruckPop = false;
		this.ConfirmTruckPop = false;
	}

	// StatusChoosen() {
	// 	this.Teudot = [];

	// 	for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 		if (this.AllTeudotReset[x].Status === JSON.parse(this.form.controls['Status'].value)) {
	// 			this.Teudot.push(this.AllTeudotReset[x]);
	// 		}
	// 	}
	// }

	// ShortAgents = true;

	// ShortAgentOrders() {
	// 	if (this.ShortAgents === true) {
	// 		this.Teudot.sort(function (a, b) {
	// 			return b.AgentID - a.AgentID;
	// 		});

	// 		this.ShortAgents = false;
	// 	} else {
	// 		this.Teudot.sort(function (a, b) {
	// 			return a.AgentID - b.AgentID;
	// 		});
	// 		this.ShortAgents = true;
	// 	}
	// }

	Restart() {
		window.location.reload();
	}

	selectedTeudaToOpenPopup = null;
	selectedTeudaToOpenPopupRemarks = [];
	seeTeuda(TeudaNum, index) {
		const teudaRemarkProperties = ['TeudaRemark1', 'TeudaRemark2', 'TeudaRemark3', 'TeudaRemark4', 'TeudaRemark5'];
		this.selectedTeudaToOpenPopup = (this.isAutoluxb2bDashboard ? this.autoluxDisplayArray$.value : this.Teudot)[index];
		console.log(this.selectedTeudaToOpenPopup);
		this.LoadingSeeTeuda = true;
		this._ss.GetTeudotFirst(TeudaNum).subscribe(
			(res: any) => {
				this.TeudotTableEach = res.recordset;

				setTimeout(() => {
					if (!this.TeudotTableEach.length) {
						this._ss.GetTeudotEach(TeudaNum).subscribe(
							(res: any) => {
								this.TeudotEach = res.recordset;
								this.TeudotEachString = this.TeudotEach[0].DATAString;
								this.TeudotEach = JSON.parse(this.TeudotEach[0].DATAString);

								for (const key of Object.keys(this.TeudotEach[0])) {
									if (teudaRemarkProperties.includes(key)) {
										this.selectedTeudaToOpenPopupRemarks.push(this.TeudotEach[0][key]);
									}
								}
								console.log(this.selectedTeudaToOpenPopupRemarks);

								this.SeeTeudaLoaded = true;
								this.LoadingSeeTeuda = false;
								setTimeout(() => {
									this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
								}, 10);
							},
							err => {
								alert('שגיאת שרת, אנא נסו שנית');
								this.LoadingSeeTeuda = false;
								this.document.body.classList.remove('no-scroll');
							},
						);
					} else {
						for (const key of Object.keys(this.TeudotTableEach[0])) {
							if (teudaRemarkProperties.includes(key)) {
								this.selectedTeudaToOpenPopupRemarks.push(this.TeudotTableEach[0][key]);
							}
						}
						console.log(this.selectedTeudaToOpenPopupRemarks);
						this.SeeTeudaLoaded = true;
						this.LoadingSeeTeuda = false;
						setTimeout(() => {
							this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
						}, 10);
					}
				}, 200);
			},
			err => {
				alert('שגיאת שרת, אנא נסו שנית');
				this.LoadingSeeTeuda = false;
				this.document.body.classList.remove('no-scroll');
			},
		);
	}

	// PdfName;
	// DownLoadPdf = false;

	// showHideLogoutPopup(value: boolean): void {
	// 	this.showLogoutPopup = value;
	// }

	seeLikut(likut: LikutFromSql[]) {}

	handleCloseTeudaPopup() {
		this.SeeTeudaLoaded = false;
		this.LoadingSeeTeuda = false;
		this.TeudotTableEach = [];
		this.TeudotEach = [];
		document.body.classList.remove('no-scroll');
		this.selectedTeudaToOpenPopupRemarks = [];
	}

	// onMoving({ y }): void {
	// 	const newHeight = y - this.movingOffset.y;
	// 	const firstTable = document.getElementById('first-table');
	// 	const secondTable = document.getElementById('second-table');

	// 	firstTable.style.height = (firstTable.offsetHeight + newHeight).toString() + 'px';
	// 	secondTable.style.height = (secondTable.offsetHeight - newHeight).toString() + 'px';

	// 	this.movingOffset.y = y;
	// }

	// Back() {
	// 	if (this.Each === true || this.Last === true) {
	// 		this.Main = true;
	// 		this.Each = false;
	// 		this.Last = false;
	// 	} else {
	// 		this.showLogoutPopup = true;
	// 		// this.router.navigate(['dohot'])
	// 	}
	// }

	// AdminAgentLoggout(AgentID) {
	// 	this.Loading = true;
	// 	this._ss.UpdateUserLogged({ AgentID: AgentID }).subscribe(
	// 		res => {
	// 			this.Loading = false;
	// 		},
	// 		err => {
	// 			alert('שגיאת שרת');
	// 		},
	// 	);
	// }

	// OneAgent(AgentID) {
	// 	this.Teudot = [];
	// 	for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 		if (this.AllTeudotReset[x].AgentID === AgentID) {
	// 			this.Teudot.push(this.AllTeudotReset[x]);
	// 		}
	// 	}
	// }

	// AdminAgent(AgentID) {
	// 	this.Loading = true;
	// 	this._ss.UpdateAdminOn({ AgentID: AgentID }).subscribe(
	// 		res => {
	// 			this.Loading = false;
	// 		},
	// 		err => {
	// 			alert('שגיאת שרת');
	// 		},
	// 	);
	// }

	// AdminAgentFalse(AgentID) {
	// 	this.Loading = true;
	// 	this._ss.UpdateAdminOff({ AgentID: AgentID }).subscribe(
	// 		res => {
	// 			this.Loading = false;
	// 		},
	// 		err => {
	// 			alert('שגיאת שרת');
	// 		},
	// 	);
	// }

	// SeeAll() {
	// 	this.Teudot = this.AllTeudotReset;
	// }

	exitdashbord() {
		this._router.navigate(['admin']);
	}

	closepopup() {
		this.showLogoutPopup = false;
	}

	AdminConfirmOrder(num) {
		this.LoaingConfirm = true;
		this._ss.ConfirmOrderAdmin({ num: num }).subscribe(
			res => {
				this.LoaingConfirm = false;

				if (res !== 'RequestError') {
					let data = this.Teudot.find(ob => ob.TeudaNum === num);

					if (data !== undefined) {
						this.Teudot[this.Teudot.indexOf(this.Teudot.find(ob => ob.TeudaNum === num))].Status = '0';
					}
					alert('אישור הזמנה בוצע בהצלחה');
				} else {
					alert('ישנה בעיה באישור ההזמנה');
				}
			},
			err => {
				alert('ישנה בעיה באישור ההזמנה');
				this.LoaingConfirm = false;
			},
		);
	}

	changeTeudaPrintStatus(TeudaNewNum: string) {}

	OrderChecked(TeudaNum, TeudaTotalSum) {
		let data = this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum);

		if (data !== undefined) {
			this.ArrayChecked.splice(this.ArrayChecked.indexOf(this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum)), 1);

			this.TotalArrayChecked = 0;
			for (let x = 0; x < this.ArrayChecked.length; x++) {
				this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum;
			}
		} else {
			this.TotalArrayChecked = 0;

			this.ArrayChecked.push({ TeudaNum: TeudaNum, TeudaTotalSum: TeudaTotalSum });
			for (let x = 0; x < this.ArrayChecked.length; x++) {
				this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum;
			}
		}
	}

	checkAllOrders() {
		const checkboxes = [...document.querySelectorAll('input[type=checkbox]')] as HTMLInputElement[];

		for (const chkbx of checkboxes) {
			chkbx.click();
		}
	}

	async updateLikut() {
		this._ss.closeMenu();
		await new Promise<void>((resolve, reject) => {
			this._loading.changeLoadingStatuses({ newMessage: `${this._likut.text.updatingLikut}...` });
			this._ss
				.getAllTeudotForLikut({ from: 2 })
				.pipe(
					catchError(() => throwError(() => resolve())),
					takeUntil(this.destroy$),
				)
				.subscribe({
					next: res => {
						if (typeof res === 'string') return resolve();

						this.allTeudot = res.recordset;

						console.log(res.recordset);

						resolve();
					},
					error: () => {
						alert(this._likut.text.taskConnectionError);
						this._router.navigate(['home'], { replaceUrl: true });
					},
				});
		});

		this.buildAllTeudotObject();

		this.refreshSubject('teudotDisplay');

		this.refreshSubject('totalLikut');
	}

	refreshSubject(type: 'teudotDisplay' | 'totalLikut') {
		const displayTheseStatusesSet = new Set<string>();

		if (this._likut.isLikutManager) {
			displayTheseStatusesSet.add('0');
			displayTheseStatusesSet.add('1');
			displayTheseStatusesSet.add('2');
			displayTheseStatusesSet.add('3');
			displayTheseStatusesSet.add('4');
			displayTheseStatusesSet.add('5');
			displayTheseStatusesSet.add('6');
		}
		const values = Object.values(this.allTeudotObject$.value).map(teudot => {
			const innerValues = teudot[0];
			const { Client_Id, LikutStatus, Client_Name, LikutDate, User_Name, TeudaNum, TotalLines } = innerValues;

			return { Client_Id, LikutStatus, Client_Name, LikutDate, User_Name, TeudaNum, TotalLines, teudot };
		});

		if (type === 'teudotDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const filteredValues = (
				!len
					? values
					: values.filter(teuda => {
							if (len && len <= 2) {
								if (
									(teuda.Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
									(teuda.Client_Id ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
									(teuda.TeudaNum ?? '').toLowerCase().slice(0, len) === clientSearchValue
								) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = teuda.Client_Name.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = teuda.Client_Id.replace(/\s/g, '').toLowerCase(),
									teudaNum = teuda.TeudaNum.toLowerCase();

								// V8 optimizes this if statement
								if (typeof clientNameWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string' && typeof teudaNum === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if (
											(clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1) ||
											(teudaNum && teudaNum.indexOf(splitValue[j]) > -1)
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
			).reduce((p, c) => {
				p[c.TeudaNum] = c;
				return p;
			}, {});

			this.teudotDisplay$.next(
				values.filter(cl => {
					return filteredValues[cl.TeudaNum] && displayTheseStatusesSet.has(cl.LikutStatus);
				}),
			);
		}

		if (type === 'totalLikut') {
			// const filtered = values.filter(cl => displayTheseStatusesSet.has(cl.LikutStatus));
			// // this.totalLikut$.next(filtered.length);
			// const completedStatusArray = new Set();
			// if (this._likut.isMelaketAgent) {
			// 	completedStatusArray.add('2');
			// }
			// if (this._likut.isCheckerAgent) {
			// 	completedStatusArray.add('3');
			// }
			// // this.totalLikutCompleted$.next(filtered.filter(likut => completedStatusArray.has(likut.status)).length);
		}
	}

	ClearClientSearch() {
		this.form.controls.ClientSearch.reset();
		this.refreshSubject('teudotDisplay');
	}

	SearchClient() {
		this.refreshSubject('teudotDisplay');
	}

	buildAllTeudotObject() {
		this.allTeudotObject$.next(
			this.allTeudot.reduce((p, c) => {
				p[c.TeudaNum] ||= [];
				p[c.TeudaNum].push(c);
				return p;
			}, {}),
		);
	}
}
