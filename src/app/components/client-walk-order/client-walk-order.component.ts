import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, distinctUntilChanged, takeUntil, combineLatest, map, of, startWith } from 'rxjs';
import { Bizoim, BizoimClient, BizoimClientResponse, BizoimConcentrated } from 'src/app/Interfaces/agent-sales-quantities';
import { translateDateForSQLServer } from 'src/app/Utility/functions';
import { Users } from 'src/app/Interfaces/users';
import { StoreService } from 'src/app/services/store.service';
import { UtilService } from 'src/app/services/util.service';
import { ResponseFromExpress } from 'src/app/Interfaces/SQL-interfaces';
import { ClientWalkOrder, ClientWalkOrderPossibleDays, TDashDocSub } from 'src/app/Interfaces/reports';
import { MatDialog } from '@angular/material/dialog';
import { ClientWalkDialogComponent } from './dialog/dialog.component';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';

@Component({
	selector: 'app-client-walk-order',
	templateUrl: './client-walk-order.component.html',
	styleUrls: ['./client-walk-order.component.scss'],
})
export class ClientWalkOrderComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private dialog: MatDialog, private _bottomPopup: BottomPopupService) {}

	form = this._fb.nonNullable.group({
		Search: [''],
		Agent: [<string[]>[]],
	});

	mustPickDatePopup = true;
	hasPickedAtLeastOnce = false;

	AgentArray$ = new BehaviorSubject<Users[]>([]);
	AgentIDToName$ = this.AgentArray$.pipe(
		map(agents => {
			return agents.reduce((acc, curr) => {
				acc[curr.AgentID] = curr.UserName;
				return acc;
			}, {});
		}),
	);

	walkOrder$ = new BehaviorSubject<ClientWalkOrder[]>([]);
	walkOrderDisplay$ = combineLatest([this.walkOrder$, this.form.controls.Search.valueChanges.pipe(startWith('')), this.AgentIDToName$]).pipe(
		map(([walkOrder, search, agentName]) => {
			if (search) {
				const splitValue = search.split(' ').map(v => v.toLowerCase());
				const arr = [];

				for (let i = 0; i < walkOrder.length; i++) {
					let counter = 0;

					const { ClientID, ClientName, AgentID } = walkOrder[i];
					const AgentName = agentName[AgentID];

					const ClientIDWithoutSpaces = (ClientID || '').replace(/\s/g, '').toLowerCase(),
						ClientNameWithoutSpaces = (ClientName || '').replace(/\s/g, '').toLowerCase(),
						AgentNameWithoutSpaces = (AgentName || '').replace(/\s/g, '').toLowerCase(),
						allStrings = typeof ClientIDWithoutSpaces === 'string' && typeof ClientNameWithoutSpaces === 'string' && typeof AgentNameWithoutSpaces === 'string';

					if (allStrings) {
						for (let j = 0; j < splitValue.length; j++) {
							if (
								(ClientNameWithoutSpaces && ClientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
								(ClientIDWithoutSpaces && ClientIDWithoutSpaces.indexOf(splitValue[j]) > -1) ||
								(AgentNameWithoutSpaces && AgentNameWithoutSpaces.indexOf(splitValue[j]) > -1)
							) {
								counter++;
							}
						}
					}

					if (counter === splitValue.length) {
						arr.push(walkOrder[i]);
					}
				}
				walkOrder = arr;
			}

			return walkOrder;
		}),
	);

	BizoimCompany;

	toogleInputNew = false;
	ShowCompanys = null;
	HasMultipleCompanys;
	reportSearch = null;

	destroy$ = new Subject<void>();

	loadingMainQuery = false;

	windowWidth: number;

	isAdmin = location.pathname.includes('admin');

	loadingAgents = false;

	hasGetAgentSalesNextQuery = false;
	hasGetAgentOrdersNextQuery = false;

	First = true;
	FirstScrollY = 0;
	Second = false;
	Third = false;

	agentsToGet = [];

	productIDChosen = '';

	title$ = of('ניהול תכנון מסלול');

	ngOnInit(): void {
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

		if (this.isAdmin) {
			this.loadingAgents = true;

			this.getAgents();
		}

		window.scrollTo(0, 0);

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');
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

	handleFormSubmit() {
		this.loadingMainQuery = true;

		let { Agent } = this.form.value;

		let agents = [];

		if (!this.isAdmin) {
			agents.push(this._ss.AgentIdConnected);
		}

		if (this.isAdmin && Agent && Agent.length) {
			agents = Agent;
		}

		this._ss.getClientWalkOrder(agents).subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					this.handleError();
					return;
				}

				this.walkOrder$.next(res.recordset);

				this.mustPickDatePopup = false;
				this.hasPickedAtLeastOnce = true;

				this.loadingMainQuery = false;

				this.form.controls.Search.setValue(this.form.controls.Search.value);
			},
			error: err => {
				this.handleError();
			},
		});
	}

	updateAfterDialogClosed(input: { day: ClientWalkOrderPossibleDays; dayValue: string; newWalkOrder: string; ClientID: string }) {
		const { ClientID, day, dayValue, newWalkOrder } = input;

		this._ss.patchClientWalkOrder({ ClientID, walkOrder: newWalkOrder, day, dayValue }).subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					this.handleError();
					return;
				}

				this._bottomPopup.show('הפריט עודכן בהצלחה');

				this.handleFormSubmit();
			},
			error: err => {
				this.handleError();
			},
		});
	}

	handleError() {
		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		history.back();
		return;
	}

	SearchClear() {
		this.form.controls['Search'].reset();

		this.clearEverything();
	}

	//TODO refactor into two different methods

	clearEverything() {
		// this.form.reset();
	}

	public ChangeCompany() {}

	handleNavigation() {
		history.back();
		return;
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

				this.AgentArray$.next(res.recordset);
				this.loadingAgents = false;
			},
			error: err => {
				alert('אירעה שגיאה בקבלת נתונים מהשרת, אנא נסה שנית');
				history.back();
			},
		});
	}

	handleDayClick(row: ClientWalkOrder, day: ClientWalkOrderPossibleDays) {
		const body = {
			ClientID: row.ClientID,
			day,
		};
		const ref = this.dialog.open(ClientWalkDialogComponent, {
			data: {
				day,
				row,
			},
		});

		ref.afterClosed().subscribe((res: { dayValue: string; walkOrder: string }) => {
			if (res) {
				this.updateAfterDialogClosed({ ...body, newWalkOrder: res.walkOrder, dayValue: res.dayValue });
			}
		});
	}

	sortArr = [false, false, false, false];

	sort(valueToSortBy: string, arrayToSort: string) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };

		let bool: boolean, i: number;

		let arrOverride: Bizoim[] | BizoimClient[];

		if (this.form.controls.Search.value) {
		}

		switch (valueToSortBy) {
			case 'ProductId':
			case 'ClientId':
				i = 0;
				break;
			case 'Product_Name':
			case 'Client_Name':
				i = 1;
				break;
			case 'totqty':
				i = 2;
				break;
			case 'totsum':
				i = 3;
				break;

			default:
				console.log('I should never return');
				return;
		}
		bool = this.sortArr[i];
		this.sortArr = this.sortArr.map(_ => false);

		this.sortArr[0] = bool;

		const finalArr = arrOverride || this[arrayToSort];

		if (bool) {
			finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(b[String(valueToSortBy)], a[String(valueToSortBy)]));
		} else {
			finalArr.sort((a, b) => new Intl.Collator('he', opt).compare(a[String(valueToSortBy)], b[String(valueToSortBy)]));
		}

		this.sortArr[i] = !bool;
	}
}
