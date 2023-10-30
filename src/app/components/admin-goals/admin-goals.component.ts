import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, fromEvent, Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { ClientGoals, ClientGoalsDisplay } from 'src/app/Interfaces/goals';
import { ToNormalNumberPipe } from 'src/app/Pipes/to-normal-number.pipe';
import { StoreService } from 'src/app/services/store.service';
import { UtilService } from 'src/app/services/util.service';
import { normalizeNumber } from 'src/app/Utility/functions';

const toNormalNumber = ToNormalNumberPipe.prototype.transform;

@Component({
	selector: 'app-admin-goals',
	templateUrl: './admin-goals.component.html',
	styleUrls: ['./admin-goals.component.scss'],
})
export class AdminGoalsComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _acr: ActivatedRoute, private _util: UtilService) {}

	goalsArrayDisplay;

	goals = [];
	goalsClientFormatted: ClientGoalsDisplay[] = [];
	goalsAgent$ = new BehaviorSubject(this.goals);
	goalsClient$ = new BehaviorSubject<ClientGoalsDisplay[]>(this.goals);
	year = new Date().getFullYear();
	shouldShowEditPopup = false;
	goalsForm: FormGroup;
	windowWidth;
	resizeObservable$: Observable<Event>;
	resizeSubscription$: Subscription = new Subscription();

	selectedToEdit;
	totalYaad = 0;
	totalLastYearSales = 0;
	totalYaad2 = 0;

	isFirstTime = true;

	isSendingInfo = false;
	infoSendingMessage = 'מעדכן';

	agentsToGet = [];

	isAgents = location.pathname.includes('agents');
	isClients = location.pathname.includes('clients');

	Months = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

	history = history;

	Loading = true;

	searchControl = new FormControl<string>('', { nonNullable: true });

	destroy$ = new Subject<void>();

	percentageInputControl = new FormControl<number>(null, [Validators.min(1), Validators.max(99)]);
	yearlyInputControl = new FormControl<number>(null, [Validators.min(12)]);

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

	ngOnInit(): void {
		this.isAgents = this._acr.snapshot.queryParamMap.get('type') === 'agents';
		this.isClients = this._acr.snapshot.queryParamMap.get('type') === 'clients';

		if (this._ss.CustomerInformation === null) {
			const CI = localStorage.getItem('CustomerInformation');
			if (CI === null) {
				alert('קרתה שגיאה בקריאת נתונים');
				history.back();
				return;
			}

			this._ss.CustomerInformation = JSON.parse(decompress(localStorage.getItem('CustomerInformation')));
		}

		const [username, agentid] = ['UserName', 'AgentId'].map(key => localStorage.getItem(key));

		if (username === null || agentid === null) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = username;
		this._ss.AgentIdConnected = agentid;

		this.windowWidth = window.innerWidth;
		this.resizeObservable$ = fromEvent(window, 'resize');
		this.resizeSubscription$ = this.resizeObservable$.pipe(takeUntil(this.destroy$)).subscribe((evt: UIEvent) => {
			if (evt.currentTarget instanceof Window) {
				this.windowWidth = evt.currentTarget.innerWidth;
			}
		});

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

						this.getGoalsAndUpdate();
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getGoalsAndUpdate();
			}
		} else {
			this.getGoalsAndUpdate();
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleEditButton(identifier: string) {
		document.body.classList.add('no-scroll');

		let column = '';
		if (this.isAgents) {
			column = 'AgentCode';
		}
		if (this.isClients) {
			column = 'Cl';
		}

		this.selectedToEdit = this.goals.filter(gl => gl[column] == identifier);

		this.totalLastYearSales = this.selectedToEdit.reduce((a, b) => a + b.Ltot, 0);
		this.totalYaad2 = this.selectedToEdit.reduce((a, b) => a + b.Yaad2, 0);
		this.shouldShowEditPopup = true;

		if (this.isAgents) {
			this.handleEditAgent();
			return;
		}

		this.handleClientEdit();
	}

	handleEditAgent() {
		this.isFirstTime = this.selectedToEdit.filter(selected => selected.Year == this.year && selected.Yaad).length !== 12;

		// column name different so its inside a function
		this.totalYaad = this.selectedToEdit.reduce((a, b) => a + b.Yaad, 0);

		const controlsObject: Record<string, FormControl> = {};

		console.log(this.selectedToEdit[0].Month);

		for (const agent of this.selectedToEdit) {
			if (!agent.Yaad) {
				controlsObject[agent.Month] = new FormControl(['', [Validators.required, Validators.min(0)]]);
			} else {
				if (!this.isFirstTime) {
					controlsObject[agent.Month] = new FormControl([agent.Yaad2 || 0, [Validators.min(0)]]);
				}
			}
			this.goalsForm = this._fb.group(controlsObject);
		}

		this.setupListeners();
	}

	handleClientEdit() {
		console.log(this.selectedToEdit);
		this.isFirstTime = (this.selectedToEdit as ClientGoals[]).filter(selected => selected.Yy1 == this.year && selected.Yaad1).length !== 12;

		// column name different so inside function
		this.totalYaad = this.selectedToEdit.reduce((a, b) => a + b.Yaad1, 0);

		const controlsObject: Record<string, FormControl> = {};

		console.log(this.selectedToEdit);

		for (const client of this.selectedToEdit) {
			if (!client.Yaad1) {
				controlsObject[client.Mm1] = new FormControl([null, [Validators.required, Validators.min(0)]]);
			} else {
				if (!this.isFirstTime) {
					controlsObject[client.Mm1] = new FormControl([null, [Validators.min(0)]]);
				}
			}
			this.goalsForm = this._fb.group(controlsObject);
		}

		this.goalsForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((val: null | number) => {
			if (this.isFirstTime) {
				this.totalYaad = Object.values(val).reduce((prev: number, curr: null | number) => prev + +curr, 0);
				return;
			}
			this.totalYaad2 = Object.values(val).reduce((prev: number, curr: null | number, i: number) => prev + +(curr || this.selectedToEdit[i].Yaad2 || this.selectedToEdit[i].Yaad1), 0);

			return;
		});
	}

	async handleGoalsSubmit() {
		this.isSendingInfo = true;

		for (const val of Object.entries(this.goalsForm.value)) {
			if (val[1]) {
				try {
					let custServer = this._ss.CustomerInformation.CustServer;
					let url = this.isFirstTime ? '/mobil/admin-goals' : '/mobil/admin-goals-update';
					let identifier = 'AgentCode';
					if (this.isClients) {
						url += `-clients/${this.year}`;
						identifier = 'Cl';
					}
					custServer = custServer + url;

					const res = await fetch(`${custServer}/${val[0].trim()}/${val[1]}/${this.selectedToEdit[0][identifier]}`);
					const data = await res.json();
					if (!data?.rowsAffected[0]) throw Error();
					this.infoSendingMessage = this.infoSendingMessage.length < 9 ? this.infoSendingMessage + '.' : 'מעדכן';
				} catch (error) {
					this.isSendingInfo = false;
					alert('אירעה שגיאה בעת שליחת נתונים, אנא נסו שנית מאוחר יותר.');
					return;
				}
			}
		}

		this.infoSendingMessage = 'נתונים עודכנו בהצלחה! ניתן לסגור את החלון כעת.';
		this.getGoalsAndUpdate();
	}

	getGoalsAndUpdate() {
		if (this.isAgents) {
			this.getAgentGoals();
			return;
		}

		this.getClientsGoals();
	}

	getAgentGoals() {
		this._ss.getAgentsGoals(this.agentsToGet).subscribe({
			next: (res: any) => {
				this.goals = res.recordset;
				const arr = this.getAgentsGoalsFormatted();

				this.Loading = false;
				this.goalsAgent$.next(arr);
			},
			error: err => {
				alert('שגיאת תקשורת, אנא נסה שנית מאוחר יותר.');
				this.history.back();
			},
		});
	}

	getAgentsGoalsFormatted() {
		return this.goals
			.reduce((prev, curr) => {
				const agent = prev.find(arr => arr?.AgentCode == curr.AgentCode);
				if (agent) {
					agent.currentYearGoal += curr.Year == this.year ? curr.Yaad2 || curr.Yaad : null;
					agent.previousYearGoal += curr.Year == this.year ? null : curr.Yaad2 || curr.Yaad;
					agent.total += curr.Tot || 0;
					agent.lastYearTotal += curr.Ltot || 0;
				} else {
					prev.push({
						AgentCode: curr.AgentCode,
						AgentName: curr.AgentName,
						currentYearGoal: curr.Year == this.year ? curr.Yaad2 || curr.Yaad : 0,
						previousYearGoal: curr.Year == this.year ? 0 : curr.Yaad2 || curr.Yaad,
						total: curr.Tot || 0,
						lastYearTotal: curr.Ltot || 0,
					});
				}
				return prev;
			}, [])
			.map(gl => {
				if (gl.total && gl.currentYearGoal) {
					gl.advancementPercentage = (gl.total / gl.currentYearGoal) * 100;
				}
				if (gl.total && gl.lastYearTotal) {
					gl.growthPercentage = (gl.total / gl.lastYearTotal) * 100;
				}
				return gl;
			});
	}

	getClientsGoals() {
		this._ss.getGoalsClients().subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('ישנה תקלת תקשורת, אנא נסו שנית מאוחר יותר');
					return this.history.back();
				}

				this.goals = res.recordset;

				this.goalsClientFormatted = Object.values(
					res.recordset.reduce((prev: { [key: string]: ClientGoalsDisplay }, curr) => {
						const { Cl, Yy1, Cn, Tot, Ltot, Yaad1, Yaad2 } = curr;

						const client = prev[Cl];
						if (client) {
							client.currentYearGoal += Yy1 == this.year ? +Yaad2 || +Yaad1 : 0;
							client.previousYearGoal += Yy1 == this.year ? 0 : +Yaad2 || +Yaad1;
							client.total += Tot || 0;
							client.lastYearTotal += Ltot || 0;
							return prev;
						}

						prev[Cl] = {
							Cl,
							Cn,
							total: Tot,
							lastYearTotal: Ltot,
							currentYearGoal: Yy1 == this.year ? +Yaad2 || +Yaad1 : 0,
							previousYearGoal: Yy1 == this.year ? 0 : +Yaad2 || +Yaad1,
							advancementPercentage: 0,
							growthPercentage: 0,
						};

						return prev;
					}, {}),
				).map((gl: ClientGoalsDisplay) => {
					const { total, currentYearGoal, lastYearTotal } = gl;
					if (total && currentYearGoal) {
						gl.advancementPercentage = (total / currentYearGoal) * 100;
					}

					if (total && lastYearTotal) {
						gl.growthPercentage = (total / lastYearTotal) * 100;
					}

					return gl;
				});

				console.log(this.goalsClientFormatted);
				this.Loading = false;
				this.goalsClient$.next(this.goalsClientFormatted);
			},
		});
	}

	search() {
		if (this.isClients) this.virtualScroll.scrollToIndex(0);

		const value = this.searchControl.value?.toLowerCase?.();

		if (!value) {
			if (this.isClients) {
				this.goalsClient$.next(this.goalsClientFormatted);
				return;
			}

			this.goalsAgent$.next(this.getAgentsGoalsFormatted());
		} else {
			const pattern = new RegExp(value.replace(/[\/*\+\-\?,]/g, ''), 'i');

			if (this.isClients) {
				this.goalsClient$.next(this.goalsClientFormatted.filter(client => pattern.test(client.Cn || '') || pattern.test(client.Cl || '')));
				return;
			}

			this.goalsAgent$.next(this.getAgentsGoalsFormatted().filter(agent => pattern.test(agent.AgentName || '')));
		}
	}

	SearchClear() {
		this.searchControl.reset();
		this.search();
	}

	affectAllInputs(by: 'percentage' | 'yearly') {
		if (by === 'percentage') {
			this.yearlyInputControl.reset();

			const val = this.percentageInputControl.value;

			if (this.percentageInputControl.invalid) return;

			for (const selected of this.selectedToEdit) {
				this.goalsForm.controls[this.isAgents ? selected.Month : selected.Mm1].setValue(this._util.formatAsNormalNumber(selected.Ltot * (1 + val / 100), false));
			}
		}

		if (by === 'yearly') {
			this.percentageInputControl.reset();

			const val = this.yearlyInputControl.value;

			if (isNaN(+val) || val < 12) return;

			for (const selected of this.selectedToEdit) {
				this.goalsForm.controls[this.isAgents ? selected.Month : selected.Mm1].setValue(this._util.formatAsNormalNumber(val / 12, false));
			}
		}
	}

	closeEditPopup() {
		this.shouldShowEditPopup = this.isSendingInfo = false;

		this.selectedToEdit = null;

		document.body.classList.remove('no-scroll');

		this.yearlyInputControl.reset();
		this.percentageInputControl.reset();
	}

	setupListeners() {
		this._util.pipeASubjectDestoryer(this.goalsForm.valueChanges, this.destroy$).subscribe(() => {
			const inputs = document.querySelectorAll('input[type="number"]');
			for (const input of [...inputs]) {
				const inp = input as HTMLInputElement;
				inp.value = toNormalNumber(inp.value);
			}
		});
	}

	valuesObject = {
		isAgents: ['AgentCode', 'AgentName', 'currentYearGoal', 'total', 'advancementPercentage', 'lastYearTotal', 'growthPercentage'],
		isClients: ['Cl', 'currentYearGoal', 'total', 'advancementPercentage', 'lastYearTotal', 'growthPercentage'],
	} as const;

	translateForSort(value: typeof this.valuesObject[typeof screen][number], screen: keyof typeof this.valuesObject = Object.keys(this.valuesObject)[0] as keyof typeof this.valuesObject): void {
		let i: number, arrayToSort: any[];

		i = this.valuesObject[screen].findIndex(arr => arr === value);

		if (screen === 'isAgents') {
			arrayToSort = this.goalsAgent$.value;
		}

		if (screen === 'isClients') {
			arrayToSort = this.goalsClient$.value;
		}

		if (i === undefined || i === -1) {
			console.log('i should never show');
			return;
		}

		this._util.sortWithIndex(value, i, arrayToSort);

		if (screen === 'isClients') {
			this.goalsClient$.next([...this.goalsClient$.value]);
		}
	}
}
