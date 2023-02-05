import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { Router, ActivatedRoute } from '@angular/router';
import { decompress } from 'lz-string';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { Invoices, InvoicesDisplay, InvoicesDisplay2 } from 'src/app/Interfaces/invoices';
import { StoreService } from 'src/app/services/store.service';

@Component({
	selector: 'app-daily-invoices',
	templateUrl: './daily-invoices.component.html',
	styleUrls: ['./daily-invoices.component.scss'],
})
export class DailyInvoicesComponent implements OnInit {
	constructor(
		public _ss: StoreService,
		public router: Router,
		public _fb: FormBuilder,
		private _date: DateAdapter<any, 'he-IL'>, //  private _acr:ActivatedRoute
	) {}

	public AdminSeeAgents;
	public AgentPerDate;
	public AgentPerDateOne;
	public AdminSeeAgentsMain;
	public form = this._fb.group({
		Date: [Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-')],
	});
	public TodayDate = new Date();

	invoices: Invoices[] = [];

	invoicesMapped: { [DocDocNum: string]: Invoices[] } = {};

	invoicesDisplay: InvoicesDisplay[] = [];
	invoicesDisplay$ = new BehaviorSubject<InvoicesDisplay[]>(this.invoicesDisplay);

	secondPage: InvoicesDisplay2[] = [];
	secondPage$ = new BehaviorSubject<InvoicesDisplay2[]>(this.secondPage);

	shouldShowCompanies = 0;

	agentsToGet = [];

	datesFilter = [new Date().toISOString().slice(0, 10)];

	dateFilterFunction = (date: Date): boolean => {
		const dates = this.datesFilter;

		return date ? dates.includes(date.toISOString().slice(0, 10)) : false;
	};

	destroy$ = new Subject<void>();

	goToDateOfAgent: { agent?: string; date?: string } = {};

	isAdmin = location.pathname.includes('admin');

	agents = [];

	loading = true;

	//==============================================================================================================================================>

	ngOnInit(): void {
		this._date.setLocale('he-IL');

		//  this._acr.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
		// 		for (const key in params) {
		// 			if (Object.prototype.hasOwnProperty.call(params, key)) {
		// 				this.goToDateOfAgent[key] = params[key];
		// 			}
		// 		}

		// 		this.form.controls.Date.setValue(this.goToDateOfAgent.date);

		// 		// console.log(this.goToDateOfAgent);
		// 	})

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

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');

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

							this.getInvoices();
						},
						error: err => {
							alert('שגיאת שרת');
						},
					});
				} else {
					this.agentsToGet = this._ss.agentsOfSubmanager;
					this.getInvoices();
				}
			} else {
				this.getInvoices();
			}
		} else {
			this.router.navigate(['login']);
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	//==============================================================================================================================================>
	public Total = 0;

	// public ChooseDate() {
	// 	this.Total = 0;

	// 	this.AdminSeeAgents = [];

	// 	let fixedDate;

	// 	if (!this.goToDateOfAgent.date) {
	// 		fixedDate = new Date(this.form.controls['Date'].value);
	// 		fixedDate.setHours(+2);
	// 	} else {
	// 		fixedDate = new Date(this.goToDateOfAgent.date);
	// 	}

	// 	for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
	// 		if (this.AdminSeeAgentsMain[x].td.toString().slice(0, 10) === fixedDate.toISOString().slice(0, 10)) {
	// 			this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
	// 			this.Total += this.AdminSeeAgentsMain[x].sum1;
	// 		}
	// 	}
	// }

	// public ResetDate() {
	// 	this.AdminSeeAgents = this.AdminSeeAgentsMain;
	// 	this.form.controls['Date'].reset();
	// 	this.Total = this.AdminSeeAgents.reduce((a, b) => a + b.sum1, 0);
	// }

	public First = true;
	public Second = false;
	public Third = false;
	public Fourth = false;

	public BackToAdmin() {
		if (this.First === true) {
			// this.router.navigate(['admin'])
			history.back();
		}

		if (this.Second === true) {
			this.First = true;
			this.Second = false;
		}

		if (this.Third === true) {
			this.Second = true;
			this.Third = false;
		}

		if (this.Fourth === true) {
			this.Third = true;
			this.Fourth = false;
		}
	}
	//==============================================================================================================================================>

	// public GetSpecificAgentAndDay(ag, td, cm) {
	// 	this.First = false;
	// 	this.Second = true;
	// 	this.AgentPerDate = [];

	// 	this._ss.GetSpecificAgentAndDayService(ag, td, cm).subscribe({
	// 		next: (res: any) => {
	// 			if (!res.recordset || !res.recordset.length) {
	// 				alert('לא נמצאו נתונים לתאריך זה');
	// 				this.First = true;
	// 				this.Second = false;
	// 				return;
	// 			}

	// 			this.AgentPerDate = res;
	// 			this.AgentPerDate = this.AgentPerDate.recordset;
	// 		},
	// 		error: err => {
	// 			alert('שגיאת שרת');
	// 			this.First = true;
	// 			this.Second = false;
	// 			return;
	// 		},
	// 	});
	// }
	//==============================================================================================================================================>
	// public GetOneAzmanaAgentAdmonDate(tn) {
	// 	this.Second = false;
	// 	this.Third = true;
	// 	this.AgentPerDateOne = [];

	// 	this._ss.GetOneAzmanaAgentAdmonDateService(tn).subscribe(res => {
	// 		this.AgentPerDateOne = res;
	// 		this.AgentPerDateOne = this.AgentPerDateOne.recordset;
	// 	});
	// }

	getInvoices() {
		this._ss.getDailyInvoices(this.agentsToGet).subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') {
					alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
					history.back();
					return;
				}

				this.invoices = res.recordset;

				const agentsSet = new Set();

				this.invoices.reduce((acc, invoice) => {
					agentsSet.add(invoice.AgentID);

					if (agentsSet.size > this.agents.length) {
						this.agents.push({ agentid: invoice.AgentID, agentname: invoice.AgentName });
					}

					const key = invoice.DocDocNum + '-' + invoice.DocDocType + '-' + invoice.AgentID;
					acc[key] ||= [];
					acc[key].push(invoice);
					return acc;
				}, this.invoicesMapped);

				console.log(this.agents);

				this.invoicesDisplay = Object.entries(this.invoicesMapped).map(([key, entry]) => ({
					ID: key,
					Invoice: entry,
					date: entry[0].DocCreateDate,
					agent: entry[0].AgentID,
					agentname: entry[0].AgentName,
					sum: entry.reduce((a, b) => a + b.DocTotalRow, 0),
				}));

				console.log(this.invoicesDisplay);

				const date = new Date().toISOString().slice(0, 10);

				const next: InvoicesDisplay[] = Object.values(
					this.invoicesDisplay
						.filter(invoice => invoice.date.toString().slice(0, 10) === date)
						.reduce((acc, invoice) => {
							if (!acc[invoice.agent]) {
								acc[invoice.agent] = {};
								acc[invoice.agent].sum = 0 + invoice.sum;
								acc[invoice.agent].date = invoice.date.toString().slice(0, 10).split('-').reverse().join('/');
								acc[invoice.agent].agent = invoice.agent;
								acc[invoice.agent].agentname = invoice.agentname;
							} else {
								acc[invoice.agent].sum += invoice.sum;
							}
							return acc;
						}, {}),
				);

				this.Total = next.reduce((a, b) => a + b.sum, 0);

				console.log({ next });

				this.invoicesDisplay$.next(next);

				this.loading = false;
			},
			error: err => {
				alert('ישנה תקלת תקשורת, נסו שנית מאוחר יותר');
				console.log(err);
				history.back();
			}
		});

		return;
		this._ss.GetAgentsList(this.agentsToGet).subscribe({
			next: (res: any) => {
				const companiesSet: Set<number> = new Set();
				const datesSet: Set<string> = new Set();

				const todayCutDate = Intl.DateTimeFormat('en-IL', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date()).split('/').reverse().join('-');

				for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
					// Boy do I love Set. Much faster than .filter
					companiesSet.add(this.AdminSeeAgentsMain[x].cm);

					const fixedDate = new Date(this.AdminSeeAgentsMain[x].td);
					fixedDate.setHours(-2);

					const cutDate = fixedDate.toISOString().slice(0, 10);

					datesSet.add(fixedDate.toISOString().slice(0, 10));

					const unchangedDate = new Date(this.AdminSeeAgentsMain[x].td).toISOString().slice(0, 10);

					if (unchangedDate === todayCutDate) {
						this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
					}
				}
				this.Total = this.AdminSeeAgents.reduce((a, b) => a + b.sum1, 0);

				this.datesFilter = [...datesSet];

				this.shouldShowCompanies = [...companiesSet].length;

				if (this.goToDateOfAgent.agent && this.goToDateOfAgent.date) {
					// this.ChooseDate();
					// this.GetSpecificAgentAndDay(this.goToDateOfAgent.agent, new Date(this.goToDateOfAgent.date).toISOString(), 1);
				}
			},
			error: err => {
				alert('ישנה תקלת תקשורת. נסו שנית מאוחר יותר');
				history.back();
			},
		});
	}

	showInvoices(agent: string) {
		const date = new Date().toISOString().slice(0, 10);

		console.log({ agent });

		this.secondPage = this.invoicesDisplay
			.filter(invoice => invoice.agent === agent && invoice.date.toString().slice(0, 10) === date)
			.map(invoice => ({
				...invoice,
				clientID: invoice.Invoice[0].ClientId,
				clientName: invoice.Invoice[0].Client_Name,
				invoiceID: invoice.Invoice[0].DocDocNum,
				invoiceType: invoice.Invoice[0].DocDocType,
				invoiceTypeName: invoice.Invoice[0].DocName,
				totalSum: invoice.Invoice[0].DocTotalSum,
			}));

		this.First = false;
		this.Second = true;

		console.log(this.secondPage);

		this.secondPage$.next(this.secondPage);
	}
}
