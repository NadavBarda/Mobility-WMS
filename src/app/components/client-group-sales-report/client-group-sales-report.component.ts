import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, map, Subject, combineLatest, takeUntil, Observable } from 'rxjs';
import { Bizoim, BizoimClientResponse, BizoimClient, BizoimConcentrated, BizoimConcentratedClients } from 'src/app/Interfaces/agent-sales-quantities';
import { ClientGoals, ClientGoalsWithGroups } from 'src/app/Interfaces/goals';
import { TDashDocSub } from 'src/app/Interfaces/reports';
import { ResponseFromExpress } from 'src/app/Interfaces/SQL-interfaces';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { translateDateForSQLServer } from 'src/app/Utility/date_functions/SQL_ISO_adapter';

const currentYear = new Date().getFullYear();

type ClientGroupData = {
	total: number;
	lastYearTotal: number;
	advancementPercentage: number;
	growthPercentage: number;
	currentYearGoal: number;
};

type ClientGoalsMainDisplay = ClientGroupData & {
	groupName: string;
	groupId: string;
	isOpen: boolean;
};
type ClientsWithGroupsExpansionDisplay = ClientGoalsMainDisplay & {
	clientId: string;
	clientName: string;
};

@Component({
	selector: 'app-client-group-sales-report',
	templateUrl: './client-group-sales-report.component.html',
	styleUrls: ['./client-group-sales-report.component.scss'],
})
export class ClientGroupSalesReportComponent implements OnInit, OnDestroy {
	private _ss = inject(StoreService);
	private router = inject(Router);
	private _loading = inject(LoadingService);

	constructor() {}

	mustPickDatePopup = true;
	hasPickedAtLeastOnce = false;

	AllProducts;
	AllProductsSearch;

	allClientGoals$ = new BehaviorSubject<ClientGoalsWithGroups[]>([]);
	clientGroupChosen$ = new BehaviorSubject<string | null>(null);

	allClientsGoalsGrouped$: Observable<ClientsWithGroupsExpansionDisplay[]> = combineLatest([this.allClientGoals$, this.clientGroupChosen$]).pipe(
		map(([goals, groupChosen]) =>
			Object.values<ClientsWithGroupsExpansionDisplay>(
				goals
					.filter(goal => goal.Yy1 === currentYear)
					.reduce((acc, goal) => {
						acc[goal.Cl] ||= {
							total: 0,
							lastYearTotal: 0,
							advancementPercentage: 0,
							growthPercentage: 0,
							currentYearGoal: 0,
							groupName: goal.gn,
							groupId: goal.cg,
							isOpen: groupChosen === goal.cg,
							clientId: goal.Cl,
							clientName: goal.Cn,
						};
						const group = acc[goal.Cl];
						group.total += goal.Tot;
						group.lastYearTotal += goal.Ltot;
						group.currentYearGoal += goal.Yaad2 || goal.Yaad1 || 0;
						const { total, lastYearTotal, currentYearGoal } = group;
						if (total && currentYearGoal) {
							group.advancementPercentage = (total / currentYearGoal) * 100;
						}

						if (total && lastYearTotal) {
							group.growthPercentage = (total / lastYearTotal) * 100;
						}
						return acc;
					}, {}),
			).filter(group => group.total && group.lastYearTotal),
		),
	);
	allClientGoalsDisplay$: Observable<ClientGoalsMainDisplay[]> = combineLatest([this.allClientsGoalsGrouped$, this.clientGroupChosen$]).pipe(
		map(([goals]) =>
			Object.values<ClientGoalsMainDisplay>(
				goals.reduce((acc, goal) => {
					acc[goal.groupId] ||= {
						total: 0,
						lastYearTotal: 0,
						advancementPercentage: 0,
						growthPercentage: 0,
						currentYearGoal: 0,
						groupName: goal.groupName,
						groupId: goal.groupId,
						isOpen: goal.isOpen,
					};
					const group = acc[goal.groupId];
					group.total += goal.total;
					group.lastYearTotal += goal.lastYearTotal;
					group.currentYearGoal += goal.currentYearGoal;
					const { total, lastYearTotal, currentYearGoal } = group;
					if (total && currentYearGoal) {
						group.advancementPercentage = (total / currentYearGoal) * 100;
					}

					if (total && lastYearTotal) {
						group.growthPercentage = (total / lastYearTotal) * 100;
					}
					return acc;
				}, {}),
			).filter(group => group.total && group.lastYearTotal),
		),
	);

	clientSelected$ = new BehaviorSubject<string | null>(null);

	clientsUnderGroup$: Observable<ClientsWithGroupsExpansionDisplay[]> = combineLatest([this.allClientsGoalsGrouped$, this.clientGroupChosen$, this.clientSelected$]).pipe(
		map(([goals, groupId, clientId]) => goals.filter(goal => goal.groupId === groupId).map(client => ({ ...client, isOpen: client.clientId === clientId }))),
	);

	monthlyGoalsOfSelectedClient$ = combineLatest([this.allClientGoals$, this.clientSelected$]).pipe(
		map(([goals, clientId]) =>
			goals
				.filter(goal => goal.Cl === clientId && goal.Yy1 === currentYear)
				.map(goal => {
					const value = {
						total: goal.Tot,
						lastYearTotal: goal.Ltot,
						advancementPercentage: 0,
						growthPercentage: 0,
						currentYearGoal: goal.Yaad2 || goal.Yaad1 || 0,
						month: goal.Mm1,
					};
					if (value.total && value.currentYearGoal) {
						value.advancementPercentage = (value.total / value.currentYearGoal) * 100;
					}
					if (value.total && value.lastYearTotal) {
						value.growthPercentage = (value.total / value.lastYearTotal) * 100;
					}
					return value;
				}),
		),
	);

	BizoimCompany;

	toogleInputNew = false;
	ShowCompanys = null;
	HasMultipleCompanys;
	reportSearch = null;
	history = history;

	destroy$ = new Subject<void>();

	loadingMainQuery = false;

	windowWidth: number;

	isAdmin = location.pathname.includes('admin');

	AgentArray = [];

	loadingAgents = false;

	hasGetAgentSalesNextQuery = false;
	hasGetAgentOrdersNextQuery = false;
	hasGetAgentSalesNextQueryConcentrated = false;

	First = true;
	FirstScrollY = 0;
	Second = false;
	Third = false;

	isConcentrated = location.pathname.includes('concentrated');

	isOrders = location.pathname.includes('orders');

	agentsToGet = [];

	productIDChosen = '';
	clientIDChosen = '';

	ngOnInit(): void {
		// this.BizoimTeudotDisplay$.pipe(takeUntil(this.destroy$)).subscribe(({ length }) => {

		// 	this.bizoimAverageSum$.next(length ? this.bizoimTotalSum$.value / length : 0);
		// });

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		this.windowWidth = window.innerWidth;

		if (this.HasMultipleCompanys === '2') {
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
		}

		window.scrollTo(0, 0);

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.getInitialData();

		// this.form.controls['Search'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
		// 	if (val) {
		// 		const splitValue = val.split(' ').map(v => v.toLowerCase());
		// 		const arr = [];

		// 		for (let i = 0; i < this.Bizoim.length; i++) {
		// 			let counter = 0;

		// 			const { ProductId, Product_Name } = this.Bizoim[i];

		// 			const ProductIdWithoutSpaces = (ProductId || '').replace(/\s/g, '').toLowerCase(),
		// 				Product_NameWithoutSpaces = (Product_Name || '').replace(/\s/g, '').toLowerCase(),
		// 				allStrings = typeof ProductIdWithoutSpaces === 'string' && typeof Product_NameWithoutSpaces === 'string';

		// 			// V8 optimizes this if statement, maybe
		// 			if (allStrings) {
		// 				for (let j = 0; j < splitValue.length; j++) {
		// 					if ((ProductIdWithoutSpaces && ProductIdWithoutSpaces.indexOf(splitValue[j]) > -1) || (Product_NameWithoutSpaces && Product_NameWithoutSpaces.indexOf(splitValue[j]) > -1)) {
		// 						counter++;
		// 					}
		// 				}
		// 			}

		// 			if (counter === splitValue.length) {
		// 				arr.push(this.Bizoim[i]);
		// 			}
		// 		}

		// 		this.Bizoim$.next(arr);
		// 		this.refreshSubjects('Bizoim');
		// 		return;
		// 	}

		// 	this.Bizoim$.next(this.Bizoim);
		// 	this.refreshSubjects('Bizoim');
		// });
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleClosePopup() {
		this.mustPickDatePopup = false;
		if (!this.hasPickedAtLeastOnce) {
			history.back();
			return;
		}
	}

	getInitialData() {
		this._loading.changeLoadingStatuses({ isLoading: true });

		this._ss.getGoalsClientsWithGroups().subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					this.handleError();
					return;
				}

				this.allClientGoals$.next(res.recordset);

				this._loading.changeLoadingStatuses({ isLoading: false });
			},
			error: err => {
				this.handleError();
			},
		});
	}

	handleError() {
		this._loading.changeLoadingStatuses({ isLoading: false });
		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		history.back();
		return;
	}

	handleNavigation() {
		history.back();
	}

	async getAgents(): Promise<void> {
		if (this._ss.CustomerInformation.Submanagers === '1') {
			this.agentsToGet = await this.getSubmanagerAgentsFirst();
		}

		this.getAgentUsers();
	}

	async getSubmanagerAgentsFirst(): Promise<string[]> {
		return await new Promise(resolve => {
			if (!this._ss.agentsOfSubmanager.length) {
				this._ss.getAdminAgents().subscribe({
					next: res => {
						if (typeof res === 'string') {
							alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
							resolve([]);
							history.back();
							return;
						}

						const agents = res.recordset.map(obj => obj.Agent);
						agents.push(this._ss.AgentIdConnected);
						this._ss.agentsOfSubmanager = agents;

						return resolve(agents);
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				resolve(this._ss.agentsOfSubmanager);
			}
		});
	}

	getAgentUsers() {
		this._ss.GetAllAgents(this.agentsToGet).subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
					history.back();
					return;
				}

				this.AgentArray = res.recordset;
				this.loadingAgents = false;
			},
			error: err => {
				alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
				history.back();
			},
		});
	}

	toggleGroup(groupId: string) {
		this.clientGroupChosen$.next(this.clientGroupChosen$.value === groupId ? null : groupId);
		if (this.clientGroupChosen$.value === groupId) {
			this.clientSelected$.next(null);
		}
	}

	toggleClient(clientId: string) {
		this.clientSelected$.next(this.clientSelected$.value === clientId ? null : clientId);
	}
}
