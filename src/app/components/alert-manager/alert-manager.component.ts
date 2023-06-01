import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, NgModel, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatButtonToggleChange } from '@angular/material/button-toggle';
import { DateAdapter } from '@angular/material/core';
import { MatInput } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, Observable, Subject, startWith, map, takeUntil, filter } from 'rxjs';
import { Alert, AlertPostBody, MsgType, MsgTypeOptions } from 'src/app/Interfaces/alerts';
import { AllClients } from 'src/app/Interfaces/all-clients';
import { Users } from 'src/app/Interfaces/users';
import { AllProducts } from 'src/app/Interfaces/SQL-morning-responses';
import { Special, SpecialObjectHash, specialPostBody, specialPatchBodyEdit } from 'src/app/Interfaces/special';
import { text } from 'src/app/Pipes/msg-type-text.pipe';
import { AlertService } from 'src/app/services/alert.service';
import { ResponseFromExpress, StoreService } from 'src/app/services/store.service';

type MsgText = typeof text[number];
const activeArray = ['0', '1', '2'] as const;

const formDefaultValue = {
	Name: '',
	Msg: '',
	Active: <typeof activeArray[number]>'0',
	time: '',
	clients: [],
	clientsSearch: '',
	agents: [],
	agentsSearch: '',
	shouldAffectAllClients: true,
	shouldAffectAllAgents: true,
};

@Component({
	selector: 'app-alert-manager',
	templateUrl: './alert-manager.component.html',
	styleUrls: ['./alert-manager.component.scss'],
})
export class AlertManagerComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, private router: Router, private _fb: FormBuilder, public _date: DateAdapter<any, 'he-il'>, private _snackBar: MatSnackBar, public _alert: AlertService) {}

	allAlerts: Alert[] = this._alert.Alerts;
	allAlerts$ = new BehaviorSubject<Alert[]>(this.allAlerts);

	inputControls = new Array(this.allAlerts.length).fill(null);

	loading = true;

	alertSuccess = false;

	MsgType = MsgType;
	MsgTypeOptions = MsgTypeOptions;

	year = 31_104_000_000;

	dates = { min: new Date(), max: new Date(new Date().getTime() + this.year * 10) }; // 10 years max

	// agents: Users[] = [];

	destroy$: Subject<void> = new Subject();

	msgTypes: MsgText[] = text.filter(t => t.text);

	allClients: AllClients[] = [];
	allClients$ = new Observable<AllClients[]>();

	allAgents: Users[] = [];
	allAgents$ = new Observable<Users[]>();

	agentsToGet = [];

	// clients = new FormControl<string[]>([], Validators.required);
	// products = new FormControl<Product | string>('');

	// selectedProducts = new FormControl<Product[]>([], { nonNullable: true, validators: ValidateArrayLength });
	alertStatusControl = new FormControl<typeof activeArray[number]>('0', { nonNullable: true, validators: Validators.required });

	isEdittingAlert = false;

	isProductsPopupOpen = false;

	allowedCompanies = [1, 2];

	companyNum: number = 1;

	multiCompany = false;

	form = this._fb.nonNullable.group({
		Name: ['', Validators.required],
		MsgType: [<MsgType>this.msgTypes[0].val, Validators.required],
		Msg: ['', Validators.required],
		Active: this.alertStatusControl,
		time: [''],
		clients: [<AllClients[]>[]],
		clientsSearch: [''],
		agents: [<Users[]>[]],
		agentsSearch: [''],
		shouldAffectAllClients: [true, Validators.required],
		shouldAffectAllAgents: [true, Validators.required],
		// Company: [this.companyNum, [Validators.required, isCompanyValid(this.allowedCompanies)]],
		// MaxInCart: [0, Validators.min(0)],
	});

	showClientAutocomplete$ = this.form.controls.shouldAffectAllClients.valueChanges.pipe(map(value => value));
	showAgentAutocomplete$ = this.form.controls.shouldAffectAllAgents.valueChanges.pipe(map(value => value));

	shouldAllowClientSelection$ = this.form.controls.MsgType.valueChanges.pipe(map(value => MsgTypeOptions[value].clients));
	shouldAllowAgentSelection$ = this.form.controls.MsgType.valueChanges.pipe(map(value => MsgTypeOptions[value].agents));
	shouldAllowTimeSelection$ = this.form.controls.MsgType.valueChanges.pipe(map(value => MsgTypeOptions[value].timeSensitive));

	addProductPressed = false;

	shouldShowNoProductsError = false;

	currentlyEdittedSpecial: Special[] | null = null;

	isLoadingProgressBarShowing = false;

	isAlertDrawerOpen = false;

	// isAllocationPage = location.pathname.includes('allocation');
	// allocationPopupOpen = false;
	// selectedAllocationProduct = new FormControl<Product | string>('');

	ngOnInit(): void {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation')) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			} else {
				this.router.navigate(['login']);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (this._ss.CustomerInformation.HasMultipleCompanies === '1') {
			this.multiCompany = true;
			this.companyNum = 0;
		}

		const clients = localStorage.getItem('AllClients');
		//const 	products = localStorage.getItem('AllProducts');

		if (
			!clients
			// || !products
		) {
			alert('אנא עדכן נתונים');
			this.router.navigate(['home']);
		}

		this.allClients = JSON.parse(decompress(clients));

		// this.allProducts = JSON.parse(decompress(products));

		// this.allProducts = this.allProducts.filter(product => product.company === this._ss.AdminCompanyChosen);

		// console.log({ products: this.allProducts });

		this.allClients$ = this.form.controls.clientsSearch.valueChanges.pipe(
			startWith(''),
			map(value => (value && typeof value === 'string' ? this._filterClients(value) : this.allClients.slice(0, 50))),
			map(value => value.filter(client => this.form.controls.clients.value.includes(client))),
		);

		this.allAgents$ = this.form.controls.agentsSearch.valueChanges.pipe(
			startWith(''),
			map(value => {
				return this._filterAgents(value);
			}),
		);

		// this.form.controls.Status.valueChanges.pipe(takeUntil(this.destroy$)).subscribe({
		// 	next: val => {
		// 		if (val === 2) {
		// 			this.form.controls.StartDate.reset();
		// 			this.form.controls.StartDate.disable();
		// 			this.form.controls.EndDate.reset();
		// 			this.form.controls.EndDate.disable();
		// 			return;
		// 		}

		// 		this.form.controls.StartDate.enable();
		// 		this.form.controls.EndDate.enable();
		// 	},
		// });

		// this._ss.GetAllAgents().subscribe({
		// 	next: res => {
		// 		if (res === 'ConnectionError' || res === 'RequestError') {
		// 			alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		// 			history.back();
		// 			return;
		// 		}

		// 		this.agents = res.recordset;
		// 	},
		// 	error: err => {
		// 		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		// 		history.back();
		// 	},
		// });

		this.setFormInteractivity();

		// if (!this.allAlerts.length) {
		this.getAllAlerts();
		// }

		// this.form.controls.Company.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
		// 	this.selectedProducts.setValue([]);
		// });

		// if (this.isAllocationPage) {
		// 	this.allAllocations$.next(this.allAllocations);
		// }

		this._ss.CompanyNumForDuplicate = null;

		window.scrollTo(0, 0);

		this._ss.Betipul = 0;
		this._ss.TeudotDetailsEach = [];
		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}

		this.refreshAlerts();
	}

	private _filterClients(name: string): AllClients[] {
		const filterValue = name.toLowerCase();

		return this.allClients.filter(client => client.Client_Name.toLowerCase().includes(filterValue) || client.ClientId.toLowerCase().includes(filterValue));
	}

	private _filterAgents(name: string): Users[] {
		const filterValue = name.toLowerCase();

		return this.allAgents.filter(ag => ag.UserName.toLowerCase().includes(filterValue) || ag.AgentID.toLowerCase().includes(filterValue));
	}

	displayFnClients(client: AllClients): string {
		return client && client.Client_Name && client.ClientId ? `${client.ClientId} - ${client.Client_Name}` : '';
	}

	displayFnAgents(agent: Users): string {
		return agent?.UserId && agent?.UserName ? `${agent.UserId} - ${agent.UserName}` : '';
	}

	chipClicked(i) {
		console.log('chip clicked', i);
	}

	handleClientSelect(event: MatAutocompleteSelectedEvent): void {
		console.log('client selected!', event);
		this.form.controls.clients.setValue([...this.form.controls.clients.value, event.option.value]);
		this.form.controls.clientsSearch.reset();
		// event.source.
		// this.selectedProducts.setValue([
		// 	...this.selectedProducts.value,
		// 	{ ...event.option.value, TeudaBonusQuantity: 0, TeudaPackQuantity: 0, TeudaQuantity: 0, TeudaItemNetPrice: event.option.value.Price },
		// ]);
		// this.products.reset();
		// this.addProductPressed = false;
	}

	// productsForm = new FormGroup({})

	// productInputsChanged(origin: 'TeudaQuantity' | 'TeudaPackQuantity' | 'TeudaBonusQuantity' | 'TeudaItemNetPrice', event: KeyboardEvent, i) {
	// 	const isNum = /\d/.test(event.key);
	// 	console.log(isNum);
	// 	if (!isNum && event.key !== '.') {
	// 		if (event.target instanceof HTMLInputElement) {
	// 			event.target.value = null;
	// 			this.selectedProducts.updateValueAndValidity({ onlySelf: true, emitEvent: false });
	// 		}
	// 		return;
	// 	}

	// 	this.selectedProducts.value[i][origin] = +(event.target as HTMLInputElement).value;

	// 	this.selectedProducts.updateValueAndValidity({ onlySelf: true, emitEvent: false });
	// }

	getAllAlerts() {
		this.loading = true;

		this._ss.getAlerts().subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('ישנה תקלת תקשורת');
					return;
				}

				this.allAlerts = res.recordset;
				console.log(res);
				this.refreshAlerts();
			},
		});
	}

	handleGetSubmanagersFirst() {
		if (this._ss.CustomerInformation.Submanagers === '1') {
			if (!this._ss.agentsOfSubmanager.length) {
				this._ss.getAdminAgents().subscribe({
					next: res => {
						if (typeof res == 'string') {
							alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
							return;
						}

						this._ss.agentsOfSubmanager = this.agentsToGet = res.recordset.map(obj => obj.Agent);
						this.agentsToGet.push(this._ss.AgentIdConnected);
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getAllUsers();
			}
		} else {
			this.getAllUsers();
		}
	}

	getAllUsers() {
		this._ss
			.GetAllAgents(this.agentsToGet)
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string') {
						alert('ישנה תקלה בהבאת סוכנים, אנא נסו שנית מאוחר יותר');
						history.back();
						return;
					}
					this.allAgents = res.recordset;
				},
			});
	}

	// handleDateChange(val: 'month' | 'year') {
	// 	const start = new Date(this.form.controls.StartDate.value);

	// 	if (val === 'month') {
	// 		start.setMonth(start.getMonth() + 1);
	// 	}

	// 	const date = val === 'month' ? start : new Date(new Date(this.form.controls.StartDate.value).getTime() + 1000 * 60 * 60 * 24 * 365);
	// 	this.form.controls.EndDate.setValue(date);
	// }

	// removeItem(i: number) {
	// 	this.selectedProducts.value.splice(i, 1);
	// 	this.selectedProducts.setValue(this.selectedProducts.value);
	// }

	// removeItemFromDB(product:any){
	// 	this.loading = true;

	// 	this._ss.deleteItemFromSpecial(product.ID).subscribe({next:res=>{},error:err=>{}})
	// }

	handleProductSubmit() {
		this.isProductsPopupOpen = false;
	}

	closeDrawer() {
		this.isEdittingAlert = false;
		this.form.reset();
		// this.selectedProducts.reset();
		this.alertSuccess = false;
		this.form.enable();
		this.showHideFilterPopup(false);
	}

	activateSpecial(id: number) {
		// this.allSpecials = specialMock.map(item => {
		// 	if (item.SpecialID == id) {
		// 		item.SpecialStatus = !item.SpecialStatus;
		// 	}
		// 	return item;
		// });
	}

	refreshAlerts() {
		this.loading = true;
		// const hash: SpecialObjectHash<Special> = this.allSpecials.reduce((acc, item) => {
		// 	acc[item.SpecialID] = item;
		// 	return acc;
		// }, {});

		this.allAlerts$.next(this.allAlerts);

		this.loading = false;
	}

	// handleCloseProductsPopup() {
	// 	console.log(this.selectedProducts.value);
	// 	if (this.selectedProducts.value?.length) {
	// 		const allZero = this.selectedProducts.value.filter(prd => prd.TeudaBonusQuantity < 1 && prd.TeudaPackQuantity < 1 && prd.TeudaQuantity < 1);
	// 		let msg = 'אחד או יותר מהפריטים  ';
	// 		let originMsg = msg;

	// 		if (allZero.length) {
	// 			msg += 'בכמות 0. ';
	// 		}
	// 		const illegalQuantity = this.selectedProducts.value.filter(prd => prd.TeudaBonusQuantity < 0 || prd.TeudaPackQuantity < 0 || prd.TeudaQuantity < 0);

	// 		if (illegalQuantity.length) {
	// 			msg += 'בכמות שלילית. ';
	// 		}

	// 		const illegalNumber = this.selectedProducts.value.filter(prd => isNaN(+prd.TeudaBonusQuantity) || isNaN(+prd.TeudaItemNetPrice) || isNaN(+prd.TeudaPackQuantity) || isNaN(+prd.TeudaQuantity));

	// 		if (illegalNumber.length) {
	// 			msg += 'בעייתי';
	// 			console.log(illegalNumber);
	// 		}

	// 		if (msg !== originMsg) {
	// 			alert(msg + 'אנא הכניסו כמות או הורידו את הפריט');
	// 			return;
	// 		}
	// 	}
	// 	this.isProductsPopupOpen = false;
	// }

	// handleProductPopupOpen() {
	// 	this.shouldShowNoProductsError = false;
	// 	if (this.form.controls.Company.invalid) {
	// 		this.form.controls.Company.setErrors({ needsValueForProductPopup: true });
	// 		this.form.controls.Company.markAsTouched();
	// 		return;
	// 	}
	// 	this.isProductsPopupOpen = true;
	// }

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	showHideFilterPopup(value): void {
		this.isAlertDrawerOpen = value;
	}

	getDate(val: 'min' | 'max') {
		if (val === 'min') {
			return new Date(this.dates.min);
		}
		return new Date(this.dates.max);
	}

	setFormInteractivity() {
		this._date.setLocale('he-il');

		const { MsgType: MsgTypeControl, clients, time, shouldAffectAllClients } = this.form.controls;

		// this.form.controls.time.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(v => console.log(v))

		MsgTypeControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(type => {
			if (MsgTypeOptions[type].clients) {
				clients.setValidators(Validators.required);
				if (!clients.value.length) {
					clients.setErrors({ required: true });
				}
			} else {
				clients.clearValidators();
				shouldAffectAllClients.clearValidators();
				clients.setErrors(null);
			}

			if (type === MsgType.enterProductsFromHour) {
				time.setValidators(Validators.required);
				if (!time.value) {
					time.setErrors({ required: true });
				}
			} else {
				time.clearValidators();
				time.setErrors(null);
			}
		});

		shouldAffectAllClients.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(boolean => {
			if (boolean) {
				shouldAffectAllClients.clearValidators();
			} else {
				shouldAffectAllClients.setValidators(Validators.required);
			}
		});
	}

	async handleFormSubmit() {
		this.form.markAllAsTouched();
		// if (!this.selectedProducts.value.length) {
		// 	this.shouldShowNoProductsError = true;
		// 	return;
		// }
		if (this.form.invalid) return;

		this.loading = true;

		// if (this.isEdittingSpecial) {
		// 	await this.handlePostEditSpecial();
		// 	return;
		// }

		// let lastID;

		// if (!this.isEdittingSpecial) {
		// 	lastID = await this.getLastID();
		// }

		const { Active, Msg, MsgType, time, Name, agents, clients } = this.form.value;

		const body: AlertPostBody = {
			Name,
			Msg,
			Active,
			MsgType,
		};

		if (MsgType === this.MsgType.enterProductsFromHour) {
			body.Extra1 = time;
		}

		this._ss.postNewAlert(body).subscribe({
			next: res => {
				this.loading = false;

				if (res === 'ConnectionError' || res === 'RequestError') {
					console.log(res);
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					this.alertSuccess = false;
					return;
				}

				this.alertSuccess = true;

				this.allAlerts = this._alert.Alerts = res.recordset;
				this.form.reset();
				this.refreshAlerts();
				localStorage.setItem('Alerts', compress(JSON.stringify(this.allAlerts)));
			},
			error: err => {
				console.log(err);
				alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
				this.alertSuccess = this.loading = false;
			},
		});
	}
	// handleAllocationFormSubmit() {
	// 	alert('Form submitted successfully');
	// 	console.log(this.allocationForm.value);
	// }

	// handleAdvancedSearch() {}

	async handlePatchAlert(alertID: number, postBody: Partial<Alert>) {
		return new Promise<void>((resolve, reject) => {
			this._ss.patchAlert(alertID, postBody).subscribe({
				next: res => {
					this.handleAfterHttpRequest(res, resolve, reject);
				},
				error: err => {
					console.log(err);
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					// this.alertSuccess = this.loading = false;
					reject();
				},
			});
		});
	}

	handleDeleteAlert(alertID: number) {
		return new Promise<void>((resolve, reject) => {
			this._ss.deleteAlert(alertID).subscribe({
				next: async res => {
					await this.handleAfterHttpRequest(res, resolve, reject);
				},
				error: err => {
					console.log(err);
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					// this.alertSuccess = this.loading = false;
					reject();
				},
			});
		});
	}

	openEditPopup() {
		this.isAlertDrawerOpen = this.isEdittingAlert = true;
	}

	openNewAlertDrawer() {
		this.showHideFilterPopup(true);
		setTimeout(() => {
			this.form.setValue({ ...formDefaultValue, MsgType: this.msgTypes[0].val as MsgType });
		}, 0);
	}

	async handleAfterHttpRequest(res: ResponseFromExpress<Alert>, resolve: (value: void | PromiseLike<void>) => void, reject: (reason?: any) => void) {
		this.loading = false;

		if (res === 'ConnectionError' || res === 'RequestError') {
			console.log(res);
			alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
			return reject();
		}

		this.alertSuccess = true;

		this.allAlerts = this._alert.Alerts = res.recordset;
		this.refreshAlerts();
		localStorage.setItem('Alerts', compress(JSON.stringify(this.allAlerts)));
		resolve();
	}

	async handleChangeAlert(
		e: MatButtonToggleChange | MouseEvent | PointerEvent | Event,
		alertID: number,
		action: 'patch' | 'delete' | 'patch-msg',
		options: { status?: string; input?: NgModel; i?: number } = {},
	) {
		if (this.isLoadingProgressBarShowing) return;

		const { status, i, input } = options;

		this.isLoadingProgressBarShowing = true;

		let msg = 'קרתה תקלה בתקשורת נתונים, אנא נסו שנית';

		if (action === 'patch' && e instanceof MatButtonToggleChange) {
			const newStatus = e.value;
			e.source.buttonToggleGroup.value = status;
			try {
				await this.handlePatchAlert(alertID, { Active: newStatus });
				e.source.buttonToggleGroup.value = newStatus;
				msg = 'סטטוס התראה הוחלף בהצלחה';
				this.alertSuccess = false;
			} catch (error) {}
		}

		if (action === 'delete' && !(e instanceof MatButtonToggleChange)) {
			try {
				await this.handleDeleteAlert(alertID);
				msg = 'התראה נמחקה בהצלחה';
				this.alertSuccess = false;
			} catch (error) {}
		}

		if (action === 'patch-msg' && !(e instanceof MatButtonToggleChange)) {
			const newMsg = input.value;
			const alert = this.allAlerts$.value[i];
			console.log(alert);
			if (!newMsg || newMsg === alert.Msg) {
				return;
			}

			try {
				await this.handlePatchAlert(alert.ID, { Msg: newMsg });

				input.reset();

				this.alertSuccess = false;

				msg = 'מלל התראה הוחלף בהצלחה';
			} catch (error) {}
		}

		this._snackBar.open(msg, undefined, {
			duration: 3000,
			direction: 'rtl',
			panelClass: ['snack-bar'],
		});

		this.isLoadingProgressBarShowing = false;
	}

	BackToDohot() {
		history.back();
	}

	// async getLastID() {
	// 	return await new Promise<void | number>(resolve => {
	// 		this._ss.getLastSpecial().subscribe({
	// 			next: (res: any) => {
	// 				console.log(res);
	// 				return resolve(res.recordset[0].SpecialID);
	// 			},
	// 			error: err => {
	// 				console.log(err);
	// 				return resolve();
	// 			},
	// 		});
	// 	});
	// }
}

function ValidateArrayLength(control: AbstractControl<any[]>) {
	if (!control.value.length) {
		return { invalidArray: true };
	}
	return null;
}

function isCompanyValid(allowedCompanies: number[]) {
	return (control: AbstractControl<number | null>) => {
		// No 0 company should exist
		if (!control.value) {
			return null;
		}

		if (!allowedCompanies.includes(control.value)) {
			return { companyNotInAllowedValues: true };
		}

		return null;
	};
}
