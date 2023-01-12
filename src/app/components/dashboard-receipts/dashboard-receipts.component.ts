import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { decompress } from 'lz-string';
// import jspdf from 'jspdf';
// import html2canvas from 'html2canvas';
import { debounceTime, distinctUntilChanged, fromEvent, Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { AllClients } from 'src/app/Interfaces/all-clients';
import { ReceiptsService } from 'src/app/services/receipts.service';
import mockReceiptsRes from './mockReceiptsRes';

@Component({
	selector: 'app-dashboard-receipts',
	templateUrl: './dashboard-receipts.component.html',
	styleUrls: ['./dashboard-receipts.component.scss'],
})
export class DashboardReceiptsComponent implements OnInit {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _receipt: ReceiptsService) {}

	public form: FormGroup;
	public Teudot;
	teudotOriginalResponse;
	public AllTeudotReset;
	public TeudotEach;
	public TeudotEachString;
	public Main = true;
	public Each = false;
	public Last = false;
	public Loading = true;
	public LoadingSeeTeuda = false;
	public SeeTeudaLoaded = false;
	public Agents;
	public TeudotTableEach;
	public LoaingConfirm = false;
	public TotalArrayChecked = 0;
	public TotalArray = 0;
	public ArrayChecked = [];
	public HasMultipleCompanys;
	public SeeTrucks = '0';
	public Admin;
	public LocalSaveTrucksSent = [];
	public LocalSaveTrucksSentHelp;

	public AgentsForAdminArray;
	public FilterTeudot = [];

	receipts: any[] = [];

	showLogoutPopup = false;

	today = new Date();
	windowWidth: number;
	movingOffset = { x: 0, y: 0 };
	document = document;

	agentsToGet = [];

	allTeudotAgents = [];

	LoadingBack = false;

	showFilterPopup = false;

	minDate = new Date();

	Doc: Set<string> = new Set();
	DocArr = [];

	AgentSet: Set<string> = new Set();
	AgentArray = [];

	statusSet: Set<string> = new Set();
	statusArray = [];

	destroy$: Subject<void> = new Subject();

	allClients: AllClients[] = [];

	scrollY = 0;

	history = history;

	isAdmin = !location.pathname.includes('agent');

	isReceiptPopupOpen = false;

	selectedReceipt: any;

	// @ViewChild('tableDivToScroll') tableDivToScroll: ElementRef<HTMLTableRowElement>

	ngOnInit(): void {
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
			this.router.navigate(['login']);
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		if (this.Admin !== 'true' && this.isAdmin && this._ss.CustomerInformation.CanProduceReceipts !== '1' && this._ss.CustomerInformation.CanProduceReceipt !== '2') {
			this.router.navigate(['clients']);
			return;
		}

		if (localStorage.getItem('CustNum') !== null) {
			this._ss.CustNum = localStorage.getItem('CustNum');
		}

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		this.form = this._fb.group({
			// Month: ['', Validators.required],
			// Day: ['', Validators.required],
			// AgentChosen: ['', Validators.required],
			// Truck: ['', [Validators.required, Validators.minLength(6)]],
			// TruckAll: ['', [Validators.required, Validators.minLength(6)]],
			// TeudaQuantity: [0, [Validators.required, Validators.min(0)]],
			// TeudaPackQuantity: [0, [Validators.required, Validators.min(0)]],
			// TeudaBonusQuantity: [0, [Validators.required, Validators.min(0)]],
			// TeudaItemDiscount: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
			// TeudaPrice: [0, [Validators.required, Validators.min(0)]],
			Search: [''],
			FromDate: ['', Validators.required],
			ToDate: ['', [Validators.required, Validators.min(this.minDate.getTime())]],
			DocType: [null],
			Agent: [null],
			Status: [null],
		});

		this.windowWidth = window.innerWidth;

		// TODO - check if this is needed, window width is changed only in development
		// fromEvent(window, 'resize')
		// 	.pipe(takeUntil(this.destroy$))
		// 	.subscribe((evt: any) => {
		// 		this.windowWidth = evt.currentTarget.innerWidth;
		// 	});

		window.scrollTo(0, 0);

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

						this.getAllReceipts();
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getAllReceipts();
			}
		} else {
			this.getAllReceipts();
		}

		this.form.controls['Search'].valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(val => {
			this.TotalArray = 0;
			this.TotalArrayChecked = 0;
			this.ArrayChecked = [];
			this.receipts = [];

			this.form.controls['Status'].reset();
			this.form.controls['DocType'].reset();
			this.form.controls['Agent'].reset();
			this.form.controls['FromDate'].reset();
			this.form.controls['ToDate'].reset();

			if (val) {

				const splitValue = val.split(' ');

				for (let i = 0; i < this._receipt.receipts.length; i++) {
					let counter = 0;

					const { Client_Name, DocNewNum, DocNum } = this._receipt.receipts[i];

					const Client_NameWithoutSpaces = (Client_Name || '').replace(/\s/g, '').toLowerCase(),
						DocNewNumWithoutSpaces = (DocNewNum || '').replace(/\s/g, '').toLowerCase(),
						DocNumWithoutSpaces = (DocNum || '').replace(/\s/g, '').toLowerCase(),
						allStrings =
							typeof Client_NameWithoutSpaces === 'string' &&
							typeof DocNewNumWithoutSpaces === 'string' &&
							typeof DocNumWithoutSpaces === 'string';

					// V8 optimizes this if statement, maybe
					if (allStrings) {
						for (let j = 0; j < splitValue.length; j++) {
							if (
								(Client_NameWithoutSpaces && Client_NameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
								(DocNewNumWithoutSpaces && DocNewNumWithoutSpaces.indexOf(splitValue[j]) > -1) ||
								(DocNumWithoutSpaces && DocNumWithoutSpaces.indexOf(splitValue[j]) > -1)
							) {
								counter++;
							}
						}
					}

					if (counter === splitValue.length) {
						this.receipts.push(this._receipt.receipts[i]);
					}
				}

				// this.receipts = this._receipt.receipts.filter(rcp =>
				// 	new RegExp(val.toLowerCase().replace(/[\/*\+\-\?,]/g, ''), 'g').test(('' + rcp[0].Client_Name + rcp[0].DocNum + rcp[0].DocNewNum).toLowerCase().replace(/[\/*\+\-\?,]/g, '')),
				// );

				for (let x = 0; x < this.receipts.length; x++) {
					this.TotalArray += this.receipts[x].TeudaTotalSum;
				}
				return;
			}

			this.receipts = this._receipt.receipts;

			for (let x = 0; x < this.receipts.length; x++) {
				this.TotalArray += this.receipts[x].TeudaTotalSum;
			}

			this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx => ((chckbx as HTMLInputElement).checked = false));
		});

		this.form.controls['FromDate'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
			this.form.controls['ToDate'].reset();

			this.minDate = new Date(val);
		});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
		this.document.body.classList.remove('no-scroll');
	}

	shouldClientCardPopupShow = false;

	openClientCardPopup(teuda) {
		this.scrollY = scrollY;

		const client = this.allClients.find(ac => ac.Client_Name == teuda.Client_Name);

		if (client) {
			document.body.classList.add('no-scroll');
			this.shouldClientCardPopupShow = true;
			this._ss.OneClientInfo = client;

			setTimeout(() => {
				window.scrollTo({ top: this.scrollY });
			}, 0);
		}
	}

	async getAllReceipts() {
		try {
			let response;
			await new Promise<void>((resolve, rej) => {
				// if (this._ss.isLocalhost) {
				// 	res = mockReceiptsRes
				// 	console.log({mockReceiptsRes});
				// 	return resolve()
				// }
				const options = { isAdmin: this.isAdmin };
				this._receipt.getAllReceipts(options).subscribe({
					next: (res: any) => {
						console.log(typeof res);
						if (typeof res === 'string') {
							return rej();
						}

						response = res;

						resolve();
					},
					error: err => {
						return rej();
					},
				});
			});

			console.log(response);

			this.receipts = this._receipt.receipts = Object.values(
				response.recordset.reduce((prev, curr) => {
					if (prev[curr.DocNum]) {
						prev[curr.DocNum].push(curr);
					} else {
						prev[curr.DocNum] = [curr];
					}

					return prev;
				}, {}),
			);

			for (let i = 0; i < this.receipts.length; i++) {
				const element = this.receipts[i];

				// cheque mark if at least one of the payments is cheque, otherwise cash
				element.cheque = element.find(el => el.Sug === 2);

				// Sets for search parameters
				this.Doc.add(element[0].TeudaTypeName);
				this.AgentSet.add(element[0].AgentID);
				this.statusSet.add(element[0].TeudaStatus);

				this.TotalArray += element[0].PayTotal;
			}

			this.DocArr = [...this.Doc];
			this.AgentArray = [...this.AgentSet];
			this.statusArray = [...this.statusSet];
		} catch (error) {
			alert('חלה תקלה בהבאת קבלות. נסו שנית מאוחר יותר ');
			console.log({ error });
			history.back();
		}
	}

	// dateInvalid = false;

	// handleDateChange(val) {
	// 	console.log(val);
	// 	if (val == 'from') {
	// 		this.dateInvalid = this.form.controls['FromDate'].invalid || this.form.controls['ToDate'].invalid;
	// 		console.log({ dateInvalid: this.dateInvalid, from: this.form.controls['FromDate'].invalid, to: this.form.controls['ToDate'].invalid });
	// 	} else {
	// 		if (!this.form.controls['FromDate'].value || new Date(this.form.controls['FromDate'].value).getTime() > new Date(this.form.controls['ToDate'].value).getTime()) {
	// 			const msg = !this.form.controls['FromDate'].value ? "ערך 'מתאריך' אינו תקין" : "ערך 'עד תאריך' אינו יכול להיות קטן מערך 'מתאריך'";
	// 			alert(msg);
	// 			this.dateInvalid = true;
	// 			this.form.controls['ToDate'].reset();
	// 		} else {
	// 			this.dateInvalid = false;
	// 		}
	// 	}
	// }

	// handleAdvancedSearch() {
	// 	// Make search input text disappear without triggering valueChanges()
	// 	(this.document.querySelector('#search-Input') as HTMLInputElement).value = '';

	// 	this.TotalArray = 0;
	// 	this.TotalArrayChecked = 0;
	// 	this.ArrayChecked = [];

	// 	const { FromDate, ToDate, DocType, Agent, Status } = this.form.value;

	// 	console.log({ FromDate, ToDate, DocType, Agent, Status });
	// 	console.log({ docarr: this.DocArr });

	// 	this.Teudot = this.teudotOriginalResponse;

	// 	const day = 1000 * 60 * 60 * 24;

	// 	//Can't submit without both, but whatever
	// 	if (FromDate && ToDate) {
	// 		// Changed from TeudaSupplyDate
	// 		const dateToSearch = this._ss.CustomerInformation.CustChange2 === '1' ? 'SupplyDate' : 'TeudaDate';

	// 		this.Teudot = this.Teudot.filter(td => new Date(td[dateToSearch]).getTime() >= new Date(FromDate).getTime() && new Date(td[dateToSearch]).getTime() <= new Date(ToDate).getTime() + day);
	// 	}

	// 	if (DocType) {
	// 		this.Teudot = this.Teudot.filter(td => DocType.includes(td.TeudaTypeName));
	// 	}

	// 	if (Agent) {
	// 		this.Teudot = this.Teudot.filter(td => Agent.includes(td.AgentID));
	// 	}

	// 	if (Status) {
	// 		this.Teudot = this.Teudot.filter(td => Status.includes(td.Status));
	// 	}

	// 	this.showFilterPopup = false;

	// 	for (let x = 0; x < this.Teudot.length; x++) {
	// 		this.TotalArray += this.Teudot[x].TeudaTotalSum;
	// 	}

	// 	this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx => ((chckbx as HTMLInputElement).checked = false));
	// }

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

	// public ProductsToEdit;
	// public EditTrueFalse = false;
	// public teudaProductsAfterEdit;
	// public TeudaNumToEdit;
	// public TDataOneStringChangeStatusTeudaNum;
	// public indexOfCurrentlyOpenedTeuda;
	// public shouldShowTeudaAlreadyChangedPopup;

	@ViewChild('receiptTableNames') rightSideOfReceiptTable: ElementRef<HTMLTableCellElement>;

	// public EditTeuda(value, valueOriginalNum, TeudaIndex) {
	// 	this.indexOfCurrentlyOpenedTeuda = TeudaIndex;
	// 	this.TDataOneStringChangeStatusTeudaNum = valueOriginalNum;
	// 	this.document.body.classList.add('no-scroll');

	// 	this.TeudaNumToEdit = value;

	// 	this._ss.GetProductsToEditTeuda(value).subscribe(
	// 		(res: any) => {
	// 			this.ProductsToEdit = res.recordset;

	// 			this.EditTrueFalse = true;
	// 			setTimeout(() => {
	// 				this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
	// 			}, 10);

	// 			const arrayOfKeysToAdd = ['TeudaPackQuantity', 'TeudaQuantity', 'TeudaPrice', 'TeudaItemDiscount', 'TeudaItemNetPrice', 'TeudaTotalRow', 'TeudaBonusQuantity', 'TeudaSupplyDate'];

	// 			for (const product of this.ProductsToEdit) {
	// 				for (const key of arrayOfKeysToAdd) {
	// 					product[key + 'Original'] = product[key];
	// 				}
	// 			}

	// 			console.log(res);
	// 			console.log('results');
	// 		},
	// 		err => {
	// 			console.log(err);
	// 			console.log('error');
	// 			alert('אירעה שגיאה בהבאת תעודה, אנא נסה שנית מאוחר יותר.');
	// 		},
	// 	);
	// }

	// public MyProductId = null;
	// public productIndex = null;
	// public openProductofTeudaToEdit(ProductId) {
	// 	this.productIndex = this.ProductsToEdit.findIndex(prd => prd.ProductId == ProductId);
	// 	this.selectedProductToEdit = this.ProductsToEdit[this.productIndex];

	// 	this.MyProductId = ProductId;

	// 	this.form.setValue({
	// 		...this.form.value,
	// 		TeudaPackQuantity: this.selectedProductToEdit.TeudaPackQuantity,
	// 		TeudaQuantity: this.selectedProductToEdit.TeudaQuantity,
	// 		TeudaPrice: this.selectedProductToEdit.TeudaPrice,
	// 		TeudaItemDiscount: this.selectedProductToEdit.TeudaItemDiscount,
	// 		TeudaBonusQuantity: this.selectedProductToEdit.TeudaBonusQuantity,
	// 	});

	// 	this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
	// 		if (
	// 			val.TeudaPackQuantity != this.selectedProductToEdit.TeudaPackQuantity ||
	// 			val.TeudaQuantity != this.selectedProductToEdit.TeudaQuantity ||
	// 			val.TeudaPrice != this.selectedProductToEdit.TeudaPrice ||
	// 			val.TeudaItemDiscount != this.selectedProductToEdit.TeudaItemDiscount ||
	// 			val.TeudaBonusQuantity != this.selectedProductToEdit.TeudaBonusQuantity
	// 		) {
	// 			this.shouldShowButtonRow = true;
	// 		} else {
	// 			this.shouldShowButtonRow = false;
	// 		}
	// 		this.sendEditedProductStatus = null;
	// 	});
	// }

	// public selectedProductToEdit;
	// public shouldShowButtonRow;

	// public sendEditedProductStatus;

	// public changesToTeudaMade = false;

	// public teudaStatusChangeMadeBoolean = false;

	// public shouldAllowClosingPopup = true;

	// //TODO Might be irrelevant, leftover from editting both onestring and teuda
	// public messageToShowAfterEdit = 'תעודה זו כבר נערכה ואושרה';

	// public SendEditedProduct() {
	// 	this._ss
	// 		.postTeudaProductEdits({
	// 			ProductId: this.MyProductId,
	// 			TeudaNum: this.TeudaNumToEdit,
	// 			TeudaQuantity: this.form.controls['TeudaQuantity'].value,
	// 			TeudaPackQuantity: this.form.controls['TeudaPackQuantity'].value,
	// 			TeudaBonusQuantity: this.form.controls['TeudaBonusQuantity'].value,
	// 			TeudaItemDiscount: this.form.controls['TeudaItemDiscount'].value,
	// 			TeudaPrice: this.form.controls['TeudaPrice'].value,
	// 			TeudaItemNetPrice: Number(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)).toFixed(2),
	// 			TeudaTotalRow: Number(
	// 				(this.form.controls['TeudaQuantity'].value + this.form.controls['TeudaPackQuantity'].value * this.selectedProductToEdit.TeudaUnitPerPack) *
	// 					(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)),
	// 			).toFixed(2),
	// 		})
	// 		.subscribe(
	// 			res => {
	// 				console.log(res);
	// 				this.ProductsToEdit[this.productIndex].TeudaQuantity = this.form.controls['TeudaQuantity'].value;
	// 				this.ProductsToEdit[this.productIndex].TeudaPackQuantity = this.form.controls['TeudaPackQuantity'].value;
	// 				this.ProductsToEdit[this.productIndex].TeudaBonusQuantity = this.form.controls['TeudaBonusQuantity'].value;
	// 				this.ProductsToEdit[this.productIndex].TeudaPrice = this.form.controls['TeudaPrice'].value;
	// 				this.ProductsToEdit[this.productIndex].TeudaItemDiscount = this.form.controls['TeudaItemDiscount'].value;
	// 				this.ProductsToEdit[this.productIndex].TeudaItemNetPrice = Number(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)).toFixed(2);
	// 				this.shouldShowButtonRow = null;
	// 				this.ProductsToEdit[this.productIndex].TeudaTotalRow = Number(
	// 					(this.form.controls['TeudaQuantity'].value + this.form.controls['TeudaPackQuantity'].value * this.selectedProductToEdit.TeudaUnitPerPack) *
	// 						Math.round(this.form.controls['TeudaPrice'].value * (1 - this.form.controls['TeudaItemDiscount'].value / 100)),
	// 				).toFixed(2);

	// 				this.sendEditedProductStatus = 'שינויים נקלטו בהצלחה!';
	// 				this.changesToTeudaMade = true;
	// 				this.shouldAllowClosingPopup = false;
	// 			},
	// 			err => {
	// 				console.log(err);
	// 				alert('ארעה שגיאה,אנא נסה שנית');
	// 			},
	// 		);
	// }

	// shouldSupplyDateEditPopupShow = false;

	// supplyDate: Date;
	// supplyDateOriginal: Date;

	// supplyDateForm: FormGroup;

	// teudaCreateDate: Date;

	// dateEdittedSuccessfullyMsg = null;

	// handleSupplyDateEditPopupOpen() {
	// 	this.shouldSupplyDateEditPopupShow = true;
	// 	this.supplyDate = this.ProductsToEdit[0].TeudaSupplyDate;
	// 	this.supplyDateOriginal = this.ProductsToEdit[0].TeudaSupplyDateOriginal;
	// 	const createDate = (this.teudaCreateDate = new Date(new Date(this.ProductsToEdit[0].TeudaCreateDate).setHours(0)));
	// 	console.log(this.teudaCreateDate);

	// 	console.log(createDate);

	// 	function dateValidator(c: AbstractControl): { [key: string]: boolean } | null {
	// 		const twoYearsFromToday = new Date(new Date().valueOf() + 1000 * 60 * 60 * 24 * 730);
	// 		if (c.pristine) {
	// 			return null;
	// 		}
	// 		const value = new Date(c.value);
	// 		if (value < new Date(createDate) || value > twoYearsFromToday) {
	// 			return { illegal: true };
	// 		}
	// 		return null;
	// 	}
	// 	this.supplyDateForm = this._fb.group({
	// 		TeudaSupplyDate: [this.supplyDate, [Validators.required, dateValidator]],
	// 	});

	// 	this.supplyDateForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
	// 		console.log(val);
	// 		if (val.TeudaSupplyDate != this.supplyDateOriginal) this.shouldShowButtonRow = true;
	// 		this.dateEdittedSuccessfullyMsg = null;
	// 	});
	// }

	// handleSupplyDateEditSubmit() {
	// 	const TeudaSupplyDate = new Date(this.supplyDateForm.value.TeudaSupplyDate).toISOString();

	// 	console.log(TeudaSupplyDate);

	// 	console.log(this.TDataOneStringChangeStatusTeudaNum);

	// 	const body = { TeudaSupplyDate, TeudaNum: this.TeudaNumToEdit };

	// 	this._ss.changeSupplyDateTeudaTable(body).subscribe(
	// 		(res: any) => {
	// 			if (res == 'RequestError') {
	// 				alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר');
	// 			} else {
	// 				const jsond = JSON.parse(res);
	// 				if (!jsond?.rowsAffected[0]) {
	// 					alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר');
	// 				} else {
	// 					this.shouldShowButtonRow = false;
	// 					// this.shouldAllowClosingPopup = false
	// 					this.dateEdittedSuccessfullyMsg = 'נתונים עודכנו בהצלחה!';
	// 					// body.TeudaNum = this.TDataOneStringChangeStatusTeudaNum
	// 					//   this._ss.changeSupplyDateTDataOneString(body).subscribe((res:any)=>{
	// 					//     if (res == "RequestError"){throw new Error("");}else {

	// 					//       const jsond = JSON.parse(res)
	// 					//       if (!jsond?.rowsAffected[0]){
	// 					//         alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר')
	// 					//       } else {
	// 					//         for (const prd of this.ProductsToEdit) {
	// 					//           prd.TeudaSupplyDate = prd.TeudaSupplyDateOriginal = TeudaSupplyDate
	// 					//         }
	// 					//       }
	// 					//     }},
	// 					//   err=>{
	// 					//     this._ss.changeSupplyDateTDataOneString(body).subscribe((res:any)=>{
	// 					//       if (!res?.rowsAffected[0]){
	// 					//         alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר')
	// 					//       } else {
	// 					//         this.shouldShowButtonRow = false
	// 					//       this.shouldAllowClosingPopup = false
	// 					//       this.dateEdittedSuccessfullyMsg = 'נתונים עודכנו בהצלחה!'
	// 					//       for (const prd of this.ProductsToEdit) {
	// 					//         prd.TeudaSupplyDate = prd.TeudaSupplyDateOriginal = TeudaSupplyDate
	// 					//     }
	// 					//   }}, err=>{
	// 					//     alert('ישנה תקלה בשרת, אנא נסו שנית מאוחר יותר')
	// 					//   })
	// 					// })
	// 				}
	// 			}
	// 		},
	// 		err => {
	// 			alert('תקלה בעת העברת נתונים. אנא וודאו שהנכם מחוברים לאינטרנט');
	// 		},
	// 	);
	// }

	// public ChangeTeudaStatusAfterFinishEditting() {
	// 	this._ss.postTeudaStatusChange(this.TeudaNumToEdit).subscribe(
	// 		res => {
	// 			this._ss.postTeudaStatusChangeOnestring(this.TDataOneStringChangeStatusTeudaNum).subscribe(
	// 				res => {
	// 					this.messageToShowAfterEdit = 'תעודה אושרה בהצלחה. ניתן לסגור את החלון.';
	// 					this.shouldShowTeudaAlreadyChangedPopup = true;
	// 					const teuda = this.Teudot.find(td => td.TeudaNewNum == this.TeudaNumToEdit);
	// 					teuda.TeudaStatus = 3;
	// 					teuda.Status = 3;
	// 				},
	// 				err => {},
	// 			);
	// 		},
	// 		err => {
	// 			console.log(err);
	// 			alert('ארעה שגיאה,אנא נסה שנית');
	// 		},
	// 	);
	// }

	// public teudaDeletePopupConfirmation = false;
	// public messageToShowAfterDelete = 'מחיקת תעודה הינה בלתי הפיכה. להמשיך?';

	// public deleteTeudaFromTeudaTable() {
	// 	this._ss.deleteTeudaFromTeudaTable(this.TeudaNumToEdit).subscribe(
	// 		res => {
	// 			this._ss.deleteTeudaFromOnestring(this.TDataOneStringChangeStatusTeudaNum).subscribe(
	// 				res => {
	// 					this.EditTrueFalse = this.shouldShowTeudaAlreadyChangedPopup = false;
	// 					this.shouldAllowClosingPopup = true;
	// 					const teuda = this.Teudot.find(td => td.TeudaNewNum != this.TeudaNumToEdit);
	// 					teuda.TeudaStatus = 0;
	// 					teuda.Status = 0;
	// 					this.messageToShowAfterDelete = 'תעודה נמחקה, ניתן לסגור את החלון.';
	// 				},
	// 				err => {
	// 					this._ss.deleteTeudaFromOnestring(this.TDataOneStringChangeStatusTeudaNum).subscribe(
	// 						res => {},
	// 						err => {
	// 							console.log(err);
	// 							alert('ארעה שגיאה,אנא נסה שנית');
	// 						},
	// 					);
	// 				},
	// 			);
	// 		},
	// 		err => {
	// 			console.log(err);
	// 			alert('ארעה שגיאה,אנא נסה שנית');
	// 		},
	// 	);
	// }

	// public deleteProductFromTeuda(e: Event, ProductId) {
	// 	e.stopPropagation();
	// 	const decision = confirm('פעולה זו תנטרל את הפריט. האם להמשיך?');
	// 	if (decision) {
	// 		const productToEdit = this.ProductsToEdit.find(prd => prd.ProductId == ProductId);
	// 		console.log(this.ProductsToEdit);
	// 		console.log(productToEdit);
	// 		this._ss
	// 			.postTeudaProductEdits({
	// 				ProductId,
	// 				TeudaNum: this.TeudaNumToEdit,
	// 				TeudaQuantity: 0,
	// 				TeudaPackQuantity: 0,
	// 				TeudaBonusQuantity: 0,
	// 				TeudaItemDiscount: productToEdit.TeudaItemDiscount,
	// 				TeudaPrice: productToEdit.TeudaPrice,
	// 				TeudaItemNetPrice: Number(productToEdit.TeudaPrice * (1 - productToEdit.TeudaItemDiscount / 100)).toFixed(2),
	// 				TeudaTotalRow: 0,
	// 			})
	// 			.subscribe(
	// 				res => {
	// 					this.shouldAllowClosingPopup = false;
	// 					console.log(res);
	// 					alert('נא לאשר תעודה בסיום העריכה');
	// 					// this.TotalArray -= Number(Number(productToEdit.TeudaTotalRow).toFixed(2))
	// 					this.changesToTeudaMade = true;
	// 					productToEdit.TeudaTotalRow = productToEdit.TeudaQuantity = productToEdit.TeudaPackQuantity = productToEdit.TeudaBonusQuantity = 0;
	// 					productToEdit.TeudaItemNetPrice = Number(productToEdit.TeudaPrice * (1 - productToEdit.TeudaItemDiscount / 100)).toFixed(2);
	// 					// for (let x = 0; x < this.Teudot.length; x++) {
	// 					//   this.TotalArray += this.Teudot[x].TeudaTotalSum
	// 					// }
	// 				},
	// 				err => {
	// 					alert('שגיאת שרת, אנא נסו שנית.');
	// 				},
	// 			);
	// 	}
	// }

	// public handleProductEditPopupClose() {
	// 	this.selectedProductToEdit = this.MyProductId = this.sendEditedProductStatus = this.productIndex = null;
	// }

	// public ChooseTruckPop = false;
	// public TeudaNumChoosen;
	// public ConfirmTruckPop = false;
	// public ErrorTruckPop = false;
	// public ShowConformButtonTruck = true;

	// public ChooseTruck(TeudaNum) {
	// 	this.form.controls['Truck'].reset();

	// 	this.ShowConformButtonTruck = true;
	// 	this.ChooseTruckPop = true;

	// 	this.TeudaNumChoosen = TeudaNum;

	// 	setTimeout(() => {
	// 		document.getElementById('TruckInput').focus();
	// 	}, 50);
	// }

	// public ChooseTruckClose() {
	// 	this.ChooseTruckPop = false;
	// 	this.ErrorTruckPop = false;
	// 	this.ConfirmTruckPop = false;
	// 	this.ShowConformButtonTruck = true;
	// }

	// public SubmitTruck() {
	// 	if (this.form.controls['Truck'].value.length > 0) {
	// 		this.ErrorTruckPop = false;
	// 		this.ConfirmTruckPop = false;
	// 		this.ShowConformButtonTruck = false;

	// 		this._ss.UpdateTDataOneStringTruck({ TeudaNum: this.TeudaNumChoosen, Truck: this.form.controls['Truck'].value }).subscribe(
	// 			res => {
	// 				if (res === 'RequestError' || res === 'ConnectionError') {
	// 					this.ErrorTruckPop = true;
	// 					this.ShowConformButtonTruck = true;
	// 				} else {
	// 					this.ConfirmTruckPop = true;
	// 					this.LocalSaveTrucksSent.push({ TruckNum: this.form.controls['Truck'].value, TeudaNum: this.TeudaNumChoosen });
	// 					localStorage.setItem('LocalSaveTrucksSent', JSON.stringify(this.LocalSaveTrucksSent));
	// 					this.Teudot[this.Teudot.indexOf(this.Teudot.find(ob => ob.TeudaNum === this.TeudaNumChoosen))].TruckNum = this.form.controls['Truck'].value;
	// 				}
	// 			},
	// 			err => {
	// 				this.ErrorTruckPop = true;
	// 				this.ShowConformButtonTruck = true;
	// 			},
	// 		);
	// 	} else {
	// 		alert('אנא הזן פרטים');
	// 	}
	// }

	// public ClosePops() {
	// 	this.ErrorTruckPop = false;
	// 	this.ConfirmTruckPop = false;
	// }

	// public StatusChoosen() {
	// 	this.Teudot = [];

	// 	for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 		if (this.AllTeudotReset[x].Status === JSON.parse(this.form.controls['Status'].value)) {
	// 			this.Teudot.push(this.AllTeudotReset[x]);
	// 		}
	// 	}
	// }

	// public ShortAgents = true;

	// public ShortAgentOrders() {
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

	public Restart() {
		window.location.reload();
	}

	public selectedTeudaToOpenPopup = null;
	public seeTeuda(index) {
		this.isReceiptPopupOpen = true;
		this.selectedReceipt = this.receipts[index]

		console.log({object: this.selectedReceipt});


		setTimeout(() => {
			this.rightSideOfReceiptTable.nativeElement.scrollIntoView();
		}, 10);

		// return;

		// this.selectedTeudaToOpenPopup = this.Teudot[index];
		// console.log(this.selectedTeudaToOpenPopup);
		// this.LoadingSeeTeuda = true;
		// this._ss.GetTeudotFirst(TeudaNum).subscribe(
		// 	(res: any) => {
		// 		this.TeudotTableEach = res.recordset;

		// 		setTimeout(() => {
		// 			if (!this.TeudotTableEach.length) {
		// 				this._ss.GetTeudotEach(TeudaNum).subscribe(
		// 					(res: any) => {
		// 						this.TeudotEach = res.recordset;
		// 						this.TeudotEachString = this.TeudotEach[0].DATAString;
		// 						this.TeudotEach = JSON.parse(this.TeudotEach[0].DATAString);

		// 						this.SeeTeudaLoaded = true;
		// 						this.LoadingSeeTeuda = false;
		// 						setTimeout(() => {
		// 							this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
		// 						}, 10);
		// 					},
		// 					err => {
		// 						alert('שגיאת שרת, אנא נסו שנית');
		// 						this.LoadingSeeTeuda = false;
		// 						this.document.body.classList.remove('no-scroll');
		// 					},
		// 				);
		// 			} else {
		// 				this.SeeTeudaLoaded = true;
		// 				this.LoadingSeeTeuda = false;
		// 				setTimeout(() => {
		// 					this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
		// 				}, 10);
		// 			}
		// 		}, 200);
		// 	},
		// 	err => {
		// 		alert('שגיאת שרת, אנא נסו שנית');
		// 		this.LoadingSeeTeuda = false;
		// 		this.document.body.classList.remove('no-scroll');
		// 	},
		// );
	}

	// public PdfName;
	// public DownLoadPdf = false;

	// showHideLogoutPopup(value: boolean): void {
	// 	this.showLogoutPopup = value;
	// }

	// onMoving({ y }): void {
	// 	const newHeight = y - this.movingOffset.y;
	// 	const firstTable = document.getElementById('first-table');
	// 	const secondTable = document.getElementById('second-table');

	// 	firstTable.style.height = (firstTable.offsetHeight + newHeight).toString() + 'px';
	// 	secondTable.style.height = (secondTable.offsetHeight - newHeight).toString() + 'px';

	// 	this.movingOffset.y = y;
	// }

	// public Back() {
	// 	if (this.Each === true || this.Last === true) {
	// 		this.Main = true;
	// 		this.Each = false;
	// 		this.Last = false;
	// 	} else {
	// 		this.showLogoutPopup = true;
	// 		// this.router.navigate(['dohot'])
	// 	}
	// }

	// public OneAgent(AgentID) {
	// 	this.Teudot = [];
	// 	for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 		if (this.AllTeudotReset[x].AgentID === AgentID) {
	// 			this.Teudot.push(this.AllTeudotReset[x]);
	// 		}
	// 	}
	// }

	// public SeeAll() {
	// 	this.Teudot = this.AllTeudotReset;
	// }

	// public exitdashbord() {
	// 	this.router.navigate(['admin']);
	// }

	// public closepopup() {
	// 	this.showLogoutPopup = false;
	// }

	public AdminConfirmOrder(num) {
		this.LoaingConfirm = true;

		this._receipt.changeStatusOfReceipt(num, 3).subscribe({
			next: res => {
				if (typeof res === 'object') {
					this.receipts = this._receipt.receipts = this.receipts.map(receipt => {
						if (receipt[0].DocNum === num) {
							for (let i = 0; i < receipt.length; i++) {
								const element = receipt[i];
								element.TeudaStatus = 3;
							}
						}
						return receipt;
					});
					alert('אישור קבלה בוצע בהצלחה');

					return;
				}
				alert('שגיאת שרת');
				this.LoaingConfirm = false;
			},
			error: err => {
				alert('שגיאת שרת');
				this.LoaingConfirm = false;
			},
		});
	}

	adminDeleteReceipt(DocNum) {
		const decision = confirm('מחיקת קבלה הינה בלתי הפיכה, האם להמשיך?');
		if (!decision) return

		this.LoaingConfirm = true;

		this._receipt.deleteReceipt(DocNum).subscribe({
			next: res => {
				this.LoaingConfirm = false;

				if (typeof res === 'object') {
					this.receipts = this._receipt.receipts = this.receipts.filter(receipt => receipt[0].DocNum !== DocNum);
					alert('מחיקת קבלה בוצעה בהצלחה');


					return;
				}
				alert('שגיאת שרת');
			},
			error: err => {
				alert('שגיאת שרת');
				this.LoaingConfirm = false;

			},
		});

	}

	// public MonthCondition = false;
	// public ChangeMonth() {
	// 	window.scrollTo(0, 0);
	// 	this.MonthCondition = true;
	// 	this.Teudot = [];
	// 	this.TotalArray = 0;
	// 	this.TotalArrayChecked = 0;
	// 	this.ArrayChecked = [];

	// 	setTimeout(() => {
	// 		for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 			if (this.AllTeudotReset[x].TeudaShowDate.toString().slice(3, 5) === this.form.controls['Month'].value) {
	// 				this.Teudot.push(this.AllTeudotReset[x]);
	// 			}
	// 		}

	// 		for (let x = 0; x < this.Teudot.length; x++) {
	// 			this.TotalArray += this.Teudot[x].TeudaTotalSum;
	// 		}
	// 	}, 100);
	// }

	// public ChangeDay() {
	// 	window.scrollTo(0, 0);
	// 	this.MonthCondition = true;
	// 	this.Teudot = [];
	// 	this.TotalArray = 0;
	// 	this.TotalArrayChecked = 0;
	// 	this.ArrayChecked = [];

	// 	setTimeout(() => {
	// 		for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 			if (this.AllTeudotReset[x].TeudaShowDate.toString().slice(0, 2) === this.form.controls['Day'].value) {
	// 				this.Teudot.push(this.AllTeudotReset[x]);
	// 			}
	// 		}

	// 		for (let x = 0; x < this.Teudot.length; x++) {
	// 			this.TotalArray += this.Teudot[x].TeudaTotalSum;
	// 		}
	// 	}, 100);
	// }

	// public ChangeAgent() {
	// 	this.Teudot = [];
	// 	this.TotalArray = 0;
	// 	this.TotalArrayChecked = 0;
	// 	this.ArrayChecked = [];

	// 	setTimeout(() => {
	// 		if (this.MonthCondition === true) {
	// 			for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 				if (this.AllTeudotReset[x].AgentID === this.form.controls['AgentChosen'].value && this.AllTeudotReset[x].TeudaShowDate.toString().slice(3, 5) === this.form.controls['Month'].value) {
	// 					this.Teudot.push(this.AllTeudotReset[x]);
	// 				}
	// 			}
	// 		} else {
	// 			for (let x = 0; x < this.AllTeudotReset.length; x++) {
	// 				if (this.AllTeudotReset[x].AgentID === this.form.controls['AgentChosen'].value) {
	// 					this.Teudot.push(this.AllTeudotReset[x]);
	// 				}
	// 			}
	// 		}

	// 		for (let x = 0; x < this.Teudot.length; x++) {
	// 			this.TotalArray += this.Teudot[x].TeudaTotalSum;
	// 		}
	// 	}, 100);
	// }

	// public OrderChecked(TeudaNum, TeudaTotalSum) {
	// 	let data = this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum);

	// 	if (data !== undefined) {
	// 		this.ArrayChecked.splice(this.ArrayChecked.indexOf(this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum)), 1);

	// 		this.TotalArrayChecked = 0;
	// 		for (let x = 0; x < this.ArrayChecked.length; x++) {
	// 			this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum;
	// 		}
	// 	} else {
	// 		this.TotalArrayChecked = 0;

	// 		this.ArrayChecked.push({ TeudaNum: TeudaNum, TeudaTotalSum: TeudaTotalSum });
	// 		for (let x = 0; x < this.ArrayChecked.length; x++) {
	// 			this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum;
	// 		}
	// 	}
	// }
}
