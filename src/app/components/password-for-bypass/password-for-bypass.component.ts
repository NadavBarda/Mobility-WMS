import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, Observable, Subscription, Subject, fromEvent, takeUntil } from 'rxjs';
import { ClientGoalsDisplay, ClientGoals } from 'src/app/Interfaces/goals';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-password-for-bypass',
  templateUrl: './password-for-bypass.component.html',
  styleUrls: ['./password-for-bypass.component.scss']
})
export class PasswordForBypassComponent implements OnInit,OnDestroy {


	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _acr: ActivatedRoute) {}

	allClients = [];
	allClients$ = new BehaviorSubject<ClientGoalsDisplay[]>(this.allClients);
	year = new Date().getFullYear();
  month = new Date().getMonth();
  shouldShowAgentSelectPopup = false;
	windowWidth = innerWidth;
	resizeObservable$: Observable<Event>;
	resizeSubscription$: Subscription = new Subscription();

  form = new FormGroup({
    agents: new FormControl(''),
    action: new FormControl(0),
  })

	selectedToEdit;

	isSendingInfo = false;
	infoSendingMessage = 'מעדכן';

	agents = [];

	document = document;

	history = history;

	Loading = true;

	searchControl = new FormControl<string>('', { nonNullable: true });

	destroy$ = new Subject<void>();

  company

  actions = [{value:1,text:'פתח לקוח להזמנה'},{value:2,text:'פתח אפשרות לשנות מחיר'}]

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

  passwordObject:{[agentid:string]:string} = {}

	ngOnInit(): void {

    this.company = this._acr.snapshot.queryParamMap.get('company');

		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			} else {
				alert('קרתה שגיאה בקריאת נתונים');
				this.router.navigate(['admin']);
			}
		}

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}

    const clientsFromStorage = localStorage.getItem('AllClients');

    if (!clientsFromStorage){
      this._ss.GetAllClients().subscribe({next:(res:any)=>{
        this.allClients = res.recordset
        this.allClients$.next(this.allClients)
        this.Loading = false;
        console.log(this.allClients);
      }})
    } else {
      this.allClients = JSON.parse(decompress(clientsFromStorage))
      this.allClients$.next(this.allClients)
      this.Loading = false;
      console.log(this.allClients);
    }

    this._ss.GetAllAgents().subscribe({next:(res:any)=>{
      this.agents = res.recordset

      for (const ag of this.agents) {

        const control = new FormControl('')

        control.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(async val => {
          const pass = await this.getPasswordPin(ag.AgentID, this._ss.CustomerInformation.CustNum,this._ss.AdminCompanyChosen,+val)
          this.passwordObject[ag.AgentID] = pass

          console.log(val);
        })

        this.form.addControl(ag.AgentID, control)



      }
    }})

	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleEditButton(client) {

    this.shouldShowAgentSelectPopup = true;
    this.selectedToEdit = client;

		// document.body.classList.add('no-scroll');

		// const column = this.isAgents ? 'AgentCode' : 'Cl';

		// this.selectedToEdit = this.goals.filter(gl => gl[column] == identifier);

		// this.totalLastYearSales = this.selectedToEdit.reduce((a, b) => a + b.Ltot, 0);
		// this.totalYaad2 = this.selectedToEdit.reduce((a, b) => a + b.Yaad2, 0);
		// this.shouldShowEditPopup = true;

		// if (this.isAgents) {
		// 	this.handleEditAgent();
		// 	return;
		// }

		// this.handleClientEdit();
	}

	handleEditAgent() {
		// this.isFirstTime = this.selectedToEdit.filter(selected => selected.Year == this.year && selected.Yaad).length !== 12;

		// // column name different so its inside a function
		// this.totalYaad = this.selectedToEdit.reduce((a, b) => a + b.Yaad, 0);

		// const controlsObject: any = {};

		// console.log(this.selectedToEdit[0].Month);

		// for (const agent of this.selectedToEdit) {
		// 	if (!agent.Yaad) {
		// 		controlsObject[agent.Month] = ['', [Validators.required, Validators.min(0)]];
		// 	} else {
		// 		if (!this.isFirstTime) {
		// 			controlsObject[agent.Month] = [agent.Yaad2 || 0, [Validators.min(0)]];
		// 		}
		// 	}
		// 	this.goalsForm = this._fb.group(controlsObject);
		// }

		// this.goalsForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
		// 	console.log(val);
		// });
		// console.log(controlsObject);
	}

	handleClientEdit() {
		// console.log(this.selectedToEdit);
		// this.isFirstTime = (this.selectedToEdit as ClientGoals[]).filter(selected => selected.Yy1 == this.year && selected.Yaad1).length !== 12;

		// // column name different so inside function
		// this.totalYaad = this.selectedToEdit.reduce((a, b) => a + b.Yaad1, 0);

		// const controlsObject: any = {};

		// console.log(this.selectedToEdit);

		// for (const client of this.selectedToEdit) {
		// 	if (!client.Yaad1) {
		// 		controlsObject[client.Mm1] = [null, [Validators.required, Validators.min(0)]];
		// 	} else {
		// 		if (!this.isFirstTime) {
		// 			controlsObject[client.Mm1] = [null, [Validators.min(0)]];
		// 		}
		// 	}
		// 	this.goalsForm = this._fb.group(controlsObject);
		// }

		// this.goalsForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((val: null | number) => {
		// 	if (this.isFirstTime) {
		// 		this.totalYaad = Object.values(val).reduce((prev: number, curr: null | number) => prev + +curr, 0);
		// 		return;
		// 	}
		// 	this.totalYaad2 = Object.values(val).reduce((prev: number, curr: null | number, i: number) => prev + +(curr || this.selectedToEdit[i].Yaad2 || this.selectedToEdit[i].Yaad1), 0);

		// 	return;
		// });
		// console.log(controlsObject);
	}

	async handleGoalsSubmit() {
		// this.isSendingInfo = true;

		// for (const val of Object.entries(this.goalsForm.value)) {
		// 	if (val[1]) {
		// 		try {
		// 			let custServer = this._ss.CustomerInformation.CustServer;
		// 			let url = this.isFirstTime ? '/mobil/admin-goals' : '/mobil/admin-goals-update';
		// 			let identifier = 'AgentCode';
		// 			if (this.isClients) {
		// 				url += `-clients/${this.year}`;
		// 				identifier = 'Cl';
		// 			}
		// 			custServer = custServer + url;

		// 			const res = await fetch(`${custServer}/${val[0].trim()}/${val[1]}/${this.selectedToEdit[0][identifier]}`);
		// 			const data = await res.json();
		// 			if (!data?.rowsAffected[0]) throw Error();
		// 			this.infoSendingMessage = this.infoSendingMessage.length < 9 ? this.infoSendingMessage + '.' : 'מעדכן';
		// 		} catch (error) {
		// 			this.isSendingInfo = false;
		// 			alert('אירעה שגיאה בעת שליחת נתונים, אנא נסו שנית מאוחר יותר.');
		// 			return;
		// 		}
		// 	}
		// }

		// this.infoSendingMessage = 'נתונים עודכנו בהצלחה! ניתן לסגור את החלון כעת.';
		// this.getGoalsAndUpdate();
	}

	getGoalsAndUpdate() {

		// this.getClientsGoals();
	}

	getAgentsGoalsFormatted() {
		// return this.goals
		// 	.reduce((prev, curr) => {
		// 		const agent = prev.find(arr => arr?.AgentCode == curr.AgentCode);
		// 		if (agent) {
		// 			agent.currentYearGoal += curr.Year == this.year ? curr.Yaad2 || curr.Yaad : null;
		// 			agent.previousYearGoal += curr.Year == this.year ? null : curr.Yaad2 || curr.Yaad;
		// 			agent.total += curr.Tot || 0;
		// 			agent.lastYearTotal += curr.Ltot || 0;
		// 		} else {
		// 			prev.push({
		// 				AgentCode: curr.AgentCode,
		// 				AgentName: curr.AgentName,
		// 				currentYearGoal: curr.Year == this.year ? curr.Yaad2 || curr.Yaad : 0,
		// 				previousYearGoal: curr.Year == this.year ? 0 : curr.Yaad2 || curr.Yaad,
		// 				total: curr.Tot || 0,
		// 				lastYearTotal: curr.Ltot || 0,
		// 			});
		// 		}
		// 		return prev;
		// 	}, [])
		// 	.map(gl => {
		// 		if (gl.total && gl.currentYearGoal) {
		// 			gl.advancementPercentage = (gl.total / gl.currentYearGoal) * 100;
		// 		}
		// 		if (gl.total && gl.lastYearTotal) {
		// 			gl.growthPercentage = (gl.total / gl.lastYearTotal) * 100;
		// 		}
		// 		return gl;
		// 	});
	}

	getClientsGoals() {
		// this._ss.getGoalsClients().subscribe({
		// 	next: res => {
		// 		if (res === 'ConnectionError' || res === 'RequestError') {
		// 			alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
		// 			return this.history.back();
		// 		}

		// 		this.goals = res.recordset;

		// 		this.goalsClientFormatted = Object.values(
		// 			res.recordset.reduce((prev: { [key: string]: ClientGoalsDisplay }, curr) => {
		// 				const { Cl, Yy1, Cn, Tot, Ltot, Yaad1, Yaad2 } = curr;

		// 				const client = prev[Cl];
		// 				if (client) {
		// 					client.currentYearGoal += Yy1 == this.year ? +Yaad2 || +Yaad1 : 0;
		// 					client.previousYearGoal += Yy1 == this.year ? 0 : +Yaad2 || +Yaad1;
		// 					client.total += Tot || 0;
		// 					client.lastYearTotal += Ltot || 0;
		// 					return prev;
		// 				}

		// 				prev[Cl] = {
		// 					Cl,
		// 					Cn,
		// 					total: Tot,
		// 					lastYearTotal: Ltot,
		// 					currentYearGoal: Yy1 == this.year ? +Yaad2 || +Yaad1 : 0,
		// 					previousYearGoal: Yy1 == this.year ? 0 : +Yaad2 || +Yaad1,
		// 					advancementPercentage: 0,
		// 					growthPercentage: 0,
		// 				};

		// 				return prev;
		// 			}, {}),
		// 		).map((gl: ClientGoalsDisplay) => {
		// 			const { total, currentYearGoal, lastYearTotal } = gl;
		// 			if (total && currentYearGoal) {
		// 				gl.advancementPercentage = (total / currentYearGoal) * 100;
		// 			}

		// 			if (total && lastYearTotal) {
		// 				gl.growthPercentage = (total / lastYearTotal) * 100;
		// 			}

		// 			return gl;
		// 		});

		// 		console.log(this.goalsClientFormatted);
		// 		this.Loading = false;
		// 		this.goalsClient$.next(this.goalsClientFormatted);
		// 	},
		// });
	}

	search() {
	this.virtualScroll.scrollToIndex(0);

		const value = this.searchControl.value?.toLowerCase?.();

		// if (!value) {
		// 	if (this.isClients) {
		// 		this.goalsClient$.next(this.goalsClientFormatted);
		// 		return;
		// 	}

		// 	this.goalsAgent$.next(this.getAgentsGoalsFormatted());
		// } else {
		// 	const pattern = new RegExp(value.replace(/[\/*\+\-\?,]/g, ''), 'i');

		// 	if (this.isClients) {
		// 		this.goalsClient$.next(this.goalsClientFormatted.filter(client => pattern.test(client.Cn || '') || pattern.test(client.Cl || '')));
		// 		return;
		// 	}

		// 	this.goalsAgent$.next(this.getAgentsGoalsFormatted().filter(agent => pattern.test(agent.AgentName || '')));
		// }
	}

	SearchClear() {
		this.searchControl.reset();
		this.search();
	}

	affectAllInputs(by: 'percentage' | 'yearly') {
		// if (by === 'percentage') {
		// 	this.yearlyInputControl.reset();

		// 	const val = this.percentageInputControl.value;

		// 	if (this.percentageInputControl.invalid) return;

		// 	for (const selected of this.selectedToEdit) {
		// 		this.goalsForm.controls[this.isAgents ? selected.Month : selected.Mm1].setValue(
		// 			Intl.NumberFormat('en-IL', { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: false }).format(selected.Ltot * (1 + val / 100)),
		// 		);
		// 	}
		// }

		// if (by === 'yearly') {
		// 	this.percentageInputControl.reset();

		// 	const val = this.yearlyInputControl.value;

		// 	if (isNaN(+val) || val < 12) return;

		// 	for (const selected of this.selectedToEdit) {
		// 		this.goalsForm.controls[this.isAgents ? selected.Month : selected.Mm1].setValue(
		// 			Intl.NumberFormat('en-IL', { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: false }).format(val / 12),
		// 		);
		// 	}
		// }
	}

	closeEditPopup() {
		this.shouldShowAgentSelectPopup = this.isSendingInfo = false;

		this.selectedToEdit = null;

		// document.body.classList.remove('no-scroll');

		// this.yearlyInputControl.reset();
		// this.percentageInputControl.reset();
	}

  async getPasswordPin(AgentID:string,CompanyNumber:string,company:number,action:number){

      // Convert date to UTC YYYYMMDD format
      const date = new Date();
      const dateStr = date.getUTCFullYear().toString() + (date.getUTCMonth() + 1).toString().padStart(2, '0') + date.getUTCDate().toString().padStart(2, '0');

      // Combine variables into a single string
      const inputStr = AgentID + CompanyNumber + company.toString() + dateStr + action

      // Calculate a hash value using SHA-256 algorithm
      const msgUint8 = new TextEncoder().encode(inputStr);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Extract first 6 digits from the hash value
      const pin = parseInt(hashHex.substr(0, 4), 16);

      // Return the pin as a string with leading zeros
      return pin.toString().padStart(6, '0');
  }

}
