import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Subject, Observable, takeUntil, catchError, of, from, mergeMap } from 'rxjs';
import { ReturnMonthHebrewPipe } from 'src/app/Pipes/return-month-hebrew.pipe';
import { AppStyleService } from 'src/app/services/app-style.service';
import { StorageService } from 'src/app/services/storage.service';
import { StoreService } from 'src/app/services/store.service';
import { UserService } from 'src/app/services/user.service';
import { UtilService, ExcelObject } from 'src/app/services/util.service';
import { utils, writeFile } from 'xlsx';

const SecondValues = ['ag', 'cm', 'tot', 'ltot', 'ahuz', 'AgentCode', 'total', 'currentYearGoal', 'growthPercentage', 'lastYearTotal', 'advancementPercentage', 'CompanyName'] as const;
const ThirdValues = ['mm', 'tot', 'ltot', 'ahuz', 'cm', 'MM', 'Tot', 'currentYearGoal', 'Ltot', 'Ahuz'] as const;
const FourthValues = ['Cl', 'cn', 'tot', 'ltot', 'ahuz', 'cm'] as const;
const FifthValues = ['dd', 'dn', 'tsum'] as const;
const SixthValues = ['pr', 'pn', 'prc', 'qu', 'ds'] as const;
// const dummyValue = [''] as const;

const valuesObject = {
	Second: SecondValues,
	Third: ThirdValues,
	Fourth: FourthValues,
	Fifth: FifthValues,
	Sixth: SixthValues,
} as const;

@Component({
	selector: 'app-dynamic-report',
	templateUrl: './dynamic-report.component.html',
	styleUrls: ['./dynamic-report.component.scss'],
})
export class DynamicReportComponent implements OnInit, OnDestroy, AfterViewInit {
	constructor(
		private _user: UserService,
		private _storage: StorageService,
		public _router: Router,
		public _fb: FormBuilder,
		public _util: UtilService,
		public _ss: StoreService,
		private _acr: ActivatedRoute,
		private _style: AppStyleService,
	) {}

	public form: FormGroup;
	public AllClientsSearch;
	public AgentsSalesAll;
	public AgentsSalesAllSecond;
	public AgentsSalesAllThird;
	public AgentsSalesAllFourth;
	public AgentsSalesAllFifth = [];
	public OneTeudaInfo = [];

	public HasMultipleCompanys;
	public ShowCompanys;

	public First = true;
	public Second = false;
	public Third = false;
	public Fourth = false;
	public Fifth = false;
	public Sixth = false;

	loading = true;

	destroy$ = new Subject<void>();

	displayTotal$ = new BehaviorSubject<number>(0);
	displayAverage$ = new BehaviorSubject<number>(0);

	windowWidth = innerWidth;

	reportEndpoint: string | undefined = this._acr.snapshot.params['report'];

	headers = [];
	displayValues = [];

	reportName = 'דוח BI';

	@ViewChild('secondTable') secondTable: ElementRef<HTMLTableElement>;
	@ViewChild('header') header: ElementRef<HTMLHeadingElement>;

	async ngOnInit() {
		const isLogged = this._user.updateUserAndRouteIfNotLoggedIn();
		if (!isLogged) return;
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.HasMultipleCompanys = this._storage.getAndParseFromLocalstorage('HasMultipleCompanys', { parseJSON: false });

		if (this._ss.CustomerInformation.HasMultipleCompanies !== '0') {
			this.HasMultipleCompanys = Number(this._ss.CustomerInformation.HasMultipleCompanies) + 1;
		}

		if (!this.reportEndpoint) {
			this._router.navigate(['home']);
		}
		this.handlePopulateName();
		this.handleGetInfo();
	}

	ngOnDestroy(): void {
		this._ss.openDohotThirdOnAgent = this._ss.openDohotFourthOnAgent = undefined;

		this.destroy$.next();
		this.destroy$.complete();
	}

	ngAfterViewInit(): void {
		let height = 0;
		const buttonRowHeight = 48;

		const zoomFactor = window.innerWidth > 768 ? 1.5 : 1;

		if (this.header.nativeElement) {
			height += this.header.nativeElement.getBoundingClientRect().height;
		}

		console.log({ height });

		this._style.updateCSSVariable({ variable: '--table-body-height', newValue: document.body.offsetHeight - height * zoomFactor * 2 + 'px' });
	}

	handleGetInfo() {
		if (!this.reportEndpoint) return;
		this._ss
			.getBIReport(this.reportEndpoint)
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string') {
						alert('ישנה תקלת בשרת, לא ניתן להביא נתונים');
						history.back();
						return;
					}

					this.headers = Object.keys(res.recordset[0]);

					console.log({ headers: this.headers });
					this.displayValues = res.recordset;
					this.loading = false;
				},
				error: () => {
					this.loading = false;
					alert('ישנה תקלת בשרת, לא ניתן להביא נתונים');
					history.back();
					return;
				},
			});
	}

	handlePopulateName() {
		console.log({ reports: this._ss.biUserAvailableReports, endpoint: this.reportEndpoint });
		const report = this._ss.biUserAvailableReports.find(report => report.ID === this.reportEndpoint.split('report')[this.reportEndpoint.split('report').length - 1]);

		if (report) {
			this.reportName = report.Name;
		}
	}

	refreshSubjects(mode: 'agentsSalesAll' | 'agentsSalesAllSecond' | 'agentsSalesAllThird' | 'agentsSalesAllFourth' | 'agentsSalesAllFifth') {
		let t = this._ss.CustomerInformation.CustChange3 == '1' || this._ss.CustomerInformation.YaadAgents == '1';

		if (mode === 'agentsSalesAll') {
			const byMonth = this.openedCompanyIndex !== null;
			const arr = this.AgentsSalesAll.filter(sale => (byMonth ? sale.isMonth : !sale.isMonth));
			this.displayTotal$.next(arr.reduce((p, c) => p + (c.tot ?? c.Tot), 0));
			this.displayAverage$.next(arr.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (byMonth ? new Date().getMonth() + 1 : arr.length));
			return;
		}

		// if (mode === 'agentsSalesAllSecond') {
		// 	const arr = this.AgentsSalesAllSecondWithGoals$.value.length ? this.AgentsSalesAllSecondWithGoals$.value : this.AgentsSalesAllSecond;
		// 	if (!arr) return;
		// 	this.displayTotal$.next(arr.reduce((p, c) => p + (c.total ?? c.Tot ?? c.tot), 0));
		// 	this.displayAverage$.next(arr.reduce((p, c) => p + (c.total ?? c.Tot ?? c.tot), 0) / (arr.length || 1));
		// 	return;
		// }

		if (mode === 'agentsSalesAllThird') {
			if (!this.AgentsSalesAllThird) return;

			this.displayTotal$.next(this.AgentsSalesAllThird.reduce((p, c) => p + (c.tot ?? c.Tot), 0));
			this.displayAverage$.next(this.AgentsSalesAllThird.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (this.AgentsSalesAllThird.length ? new Date().getMonth() + 1 : 1));
			return;
		}

		if (mode === 'agentsSalesAllFourth') {
			this.displayTotal$.next(this.AgentsSalesAllFourth.reduce((p, c) => p + (c.tot ?? c.Tot), 0));
			this.displayAverage$.next(this.AgentsSalesAllFourth.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (this.AgentsSalesAllFourth.length || 1));
			return;
		}

		if (mode === 'agentsSalesAllFifth') {
			this.displayTotal$.next(this.AgentsSalesAllFifth.reduce((p, c) => p + c.tsum, 0));
			this.displayAverage$.next(this.AgentsSalesAllFifth.reduce((p, c) => p + c.tsum, 0) / (this.AgentsSalesAllFifth.length || 1));
			return;
		}
	}

	goBack() {
		history.back();
	}

	getFirstPage() {
		if (this._ss.CustomerInformation.CustChange3 === '1' || this._ss.CustomerInformation.YaadAgents == '1') {
			const cm = this.ShowCompanys && this.ShowCompanys.length ? this.ShowCompanys.length : 1;
		}
	}

	public SecondPageAdminAgentsSales(company, month?) {
		this.First = false;
		this.Second = true;

		this.loading = true;
		if (typeof month === 'number') {
			this.SecondPageAdminAgentsSalesMonth(month);
			return;
		}

		let cm;

		if (this.ShowCompanys && this.ShowCompanys.length > 1) {
			cm = this.ShowCompanys.find(c => c.Company === company);
		}

		if (this._ss.CustomerInformation.CustChange3 !== '1' && this._ss.CustomerInformation.YaadAgents !== '1') {
		} else {
			this.refreshSubjects('agentsSalesAllSecond');
			this.loading = false;
		}
	}

	SecondPageAdminAgentsSalesMonth(month) {
		this.loading = false;
		this.refreshSubjects('agentsSalesAllSecond');
	}

	SecondPageAdminAgentsSalesMonthWithGoals(month) {
		this.loading = false;
		this.refreshSubjects('agentsSalesAllSecond');
	}

	selectedAgent = null;
	agentName = '';

	public ThirdPageAdminAgentsSales(ag, company, name = '') {
		this.Second = false;
		this.loading = true;
		console.log(company);
		this.AgentsSalesAllThird = [];
		this.Third = true;
		this.selectedAgent = ag;
		this.agentName = name;

		if (this._ss.CustomerInformation.CustChange3 !== '1' && this._ss.CustomerInformation.YaadAgents !== '1') {
			this._ss.AdminAgentsSalesThird(ag, company).subscribe(
				res => {
					if (typeof res === 'string') {
						alert('ישנה תקלה בשרת');
						return history.back();
					}
					this.AgentsSalesAllThird = res.recordset;

					this.refreshSubjects('agentsSalesAllThird');

					this.loading = false;
				},
				err => {
					alert('ישנה תקלה בשרת');
					history.back();
				},
			);
		} else {
			this._ss.getBizoimOfAgent(ag, company).subscribe({
				next: (res: any) => {
					this.AgentsSalesAllThird = res.recordset.map(goal => ({
						...goal,
						currentYearGoal: goal.Yaad2 || goal.Yaad || 0,
						growthPercentage: (goal.Yaad2 || goal.Yaad) && goal.Tot ? (goal.Tot / (goal.Yaad2 || goal.Yaad)) * 100 : 0,
					}));
					this.refreshSubjects('agentsSalesAllThird');
					this.loading = false;
				},
				error: err => {
					alert('ישנה תקלה בשרת');
					history.back();
				},
			});
		}
	}

	public DayArray = [];
	public FourthPageAdminAgentsSales(mm, YY, ag, cm) {
		this.AgentsSalesAllFourth = [];
		this.DayArray = [{ ag }, { mm }, { YY }, { cm }];

		console.log(this.DayArray);

		this.Third = false;
		this.Fourth = true;

		this.loading = true;

		this._ss.AdminAgentsSalesFourth(mm, YY, ag, cm).subscribe({
			next: res => {
				this.AgentsSalesAllFourth = res;
				this.AgentsSalesAllFourth = this.AgentsSalesAllFourth.recordset.filter(cl => cl.tot || cl.ltot);
				for (let x = 0; x < this.AgentsSalesAllFourth.length; x++) {
					const element = this.AgentsSalesAllFourth[x];
					element.Client_Name = element.cn;
					element.ClientId = element.Cl;
					if (this.ShowCompanys && this.ShowCompanys[element.cm - 1]) {
						element.CompanyName = this.ShowCompanys[element.cm - 1].CompanyName;
					}
				}
				this.AllClientsSearch = this.AgentsSalesAllFourth;

				this.refreshSubjects('agentsSalesAllFourth');

				this.loading = false;
			},
			error: err => {
				alert('ישנה תקלה בשרת');
				history.back();
			},
		});
	}

	teudaNum = '';

	public OneTeuda(number) {
		this.loading = true;

		this.teudaNum = number;

		this.Fifth = false;
		this.Sixth = true;

		try {
			this._ss.GetOneTeudaDohot(number).subscribe({
				next: (res: any) => {
					if (!res.recordset) {
						throw new Error('No recordset');
					}

					this.OneTeudaInfo = res.recordset;

					this.loading = false;
				},
				error: err => {
					throw new Error(err);
				},
			});
		} catch (error) {
			alert('ישנה תקלה בשרת, אנא נסה שנית מאוחר יותר');
			this.Fifth = true;
			this.Sixth = false;
			this.loading = false;
		}
	}

	Loading = false;
	clientName = '';

	public MoveToDohotBizoimLekohotEach(ClientId, Company, name) {
		this.clientName = name;

		console.log(this.DayArray);

		const Month = this.DayArray.find(d => d.mm)
			.mm.toString()
			.padStart(2, '0');
		const Year = this.DayArray.find(d => d.YY).YY;

		const ag = this.DayArray.find(d => d.ag).ag;

		this.Loading = this.loading = true;
		this.Fourth = false;
		this.Fifth = true;
		this._ss.EachClientDohot(ClientId, Company, Month, Year, ag).subscribe({
			next: (res: any) => {
				this.AgentsSalesAllFifth = res.recordset;

				this.refreshSubjects('agentsSalesAllFifth');

				this.Loading = this.loading = false;
			},
			error: err => {
				alert('ישנה תקלה בשרת');
				history.back();
			},
		});
	}

	public SearchClear() {
		this.AgentsSalesAllFourth = [];

		for (let x = 0; x < this.AllClientsSearch.length; x++) {
			if (this.AgentsSalesAllFourth.length < 300) {
				this.AgentsSalesAllFourth.push(this.AllClientsSearch[x]);
			}
		}

		this.refreshSubjects('agentsSalesAllFourth');

		this.form.reset();
	}

	public SearchClient() {
		const pattern = new RegExp(this.form.controls['ClientSearch'].value.replace(/[\/*\+\-\?,]/g, ''), 'i');

		this.AgentsSalesAllFourth = this.AllClientsSearch.filter(client => client.Client_Name.toString().match(pattern)?.length);

		this.refreshSubjects('agentsSalesAllFourth');
	}

	openedCompanyIndex = null;

	populateFirstPageMonthsFromGoalsResponse(i: number, company: number) {
		const goalsArr = this.generateGoalsArr(company, 'values');

		this.Loading = false;
		this.openedCompanyIndex = i;
		this.refreshSubjects('agentsSalesAll');
	}

	generateGoalsArr(company, val: 'values' | 'object') {}

	translateForSort(value: typeof valuesObject[typeof screen][number], screen: keyof typeof valuesObject) {
		let i: number, arrayToSort: any[];

		if (screen === 'Third') {
			arrayToSort = this.AgentsSalesAllThird;
		}

		if (screen === 'Fourth') {
			arrayToSort = this.AgentsSalesAllFourth;
		}

		if (screen === 'Fifth') {
			arrayToSort = this.AgentsSalesAllFifth;
		}
		if (screen === 'Sixth') {
			arrayToSort = this.OneTeudaInfo;
		}

		i = valuesObject[screen].findIndex(arr => arr === value);

		if (i === undefined || i === -1) {
			console.log('i should never show');
			return;
		}

		this._util.sortWithIndex(value, i, arrayToSort);
	}
}
