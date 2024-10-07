import { AfterViewInit, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { BehaviorSubject, combineLatest, filter, map, Observable, of, startWith, Subject, take, takeUntil, tap } from 'rxjs';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { Users } from 'src/app/Interfaces/users';
import { UtilService } from 'src/app/services/util.service';
import { Time } from 'src/app/Utility/constants';
import { AgentPerDay, AgentPerDayWithSingleDay, TeudotHistoryResponse, TotalAgentPerDay, VisitsPlannedVsUnplanned } from 'src/app/Interfaces/SQL-reports-responses';
import { environment } from 'src/environments/environment';
import { LoadingService } from 'src/app/services/loading.service';
import { VisitsService } from 'src/app/services/visits.service';
import { formatNumberToMaxPrecision, normalizeNumberToFormattedString, sumOfKeyInData } from 'src/app/Utility/functions';
import { translateDateForSQLServer, translateDateForWebISO } from 'src/app/Utility/date_functions/SQL_ISO_adapter';
import { ColumnComponent, ColumnDefinition, MenuObject, MenuSeparator } from 'tabulator-tables';

type TeudotHistoryResponseWithClientId = TeudotHistoryResponse & { ClientId?: string; ISODate?: string };

const headerMenu: () => MenuObject<ColumnComponent>[] = function () {
	var menu: MenuObject<ColumnComponent>[] = [];
	var columns: ColumnComponent[] = this.getColumns();

	for (let column of columns) {
		//create checkbox element using font awesome icons
		const checkbox = document.createElement('input');
		checkbox.type = 'checkbox';
		checkbox.checked = column.isVisible();

		const [label, title] = [document.createElement('span'), document.createElement('span')];

		title.textContent = ' ' + column.getDefinition().title;

		label.appendChild(checkbox);
		label.appendChild(title);

		//create menu item
		menu.push({
			label: label,
			action: function (e) {
				e.stopPropagation();
				column.toggle();
				checkbox.checked = column.isVisible();
				if (!columns.some(col => col.isVisible())) {
					column.show();
					checkbox.checked = true;
				}
			},
		});
	}

	return menu;
};

@Component({
	selector: 'app-dohot-bizoim-sales',
	templateUrl: './dohot-bizoim-sales.component.html',
	styleUrls: ['./dohot-bizoim-sales.component.scss'],
})
export class DohotBizoimSalesComponent implements OnInit, OnDestroy {
	_ss = inject(StoreService);
	router = inject(Router);
	_util = inject(UtilService);
	_visits = inject(VisitsService);
	private fb = inject(FormBuilder);
	private acr = inject(ActivatedRoute);
	private _loading = inject(LoadingService);

	constructor() {}

	AgentPerDate: AgentPerDay[];
	AgentPerDateOne: AgentPerDayWithSingleDay[];
	AdminSeeAgents: TotalAgentPerDay[];
	AdminSeeAgentsMain: TotalAgentPerDay[];

	agents = new FormControl<{ AgentID: string; UserName: string }[]>([]);
	companyControl = new FormControl<number>(0);

	form = this.fb.group({
		from: [<Date>new Date(), Validators.required],
		to: [<Date>new Date(), Validators.required],
	});

	TodayDate = new Date();

	shouldShowCompanies = 0;

	agentsToGet = [];

	datesFilter = [new Date().toISOString().slice(0, 10)];

	dateFilterFunction = (date: Date): boolean => {
		const dates = this.datesFilter;

		return date ? dates.includes(date.toISOString()) : false;
	};

	destroy$ = new Subject<void>();

	title$ = of('ביצועים מכירות');
	showSearch$: Observable<boolean>;

	data: TeudotHistoryResponseWithClientId[] = [];
	data$ = new BehaviorSubject<TeudotHistoryResponseWithClientId[]>([]);

	dataDisplay$ = combineLatest([
		this.data$.asObservable(),
		this.form.statusChanges.pipe(
			startWith('VALID'),
			filter(status => status === 'VALID'),
		),
	]).pipe(
		map(([data, valid]) => {
			const { from, to } = this.form.value;

			if (!from || !to) return data;

			return data.filter(({ ISODate }) => new Date(ISODate) >= from && new Date(ISODate) <= to);
		}),
	);

	totalSum$ = this.dataDisplay$.pipe(map(data => sumOfKeyInData({ data, keyToSum: 'DocTotalSum' })));

	public AllClients = [];

	public AllClientsSearch: TeudotHistoryResponseWithClientId[];

	tableHeight = '50vh';

	tabulatorColumns: (Partial<ColumnDefinition> & { title: string; field: keyof TeudotHistoryResponse })[] = [
		{
			title: 'תאריך',
			field: 'DocCreateDate',
			sorter: function (a: string, b: string) {
				if (!a || !b) {
					return 0;
				}

				const dateA = new Date(a.split('-').reverse().join('-')).getTime();
				const dateB = new Date(b.split('-').reverse().join('-')).getTime();

				return dateA - dateB;
			},
			headerMenu,
		},
		{
			title: 'סוכן',
			field: 'AgentId',
			headerMenu,
		},
		{
			title: 'סכום כולל',
			field: 'DocTotalSum',
			formatter(cell, formatterParams, onRendered) {
				// return formatNumberToMaxPrecision(cell.getValue(), 2);
				return normalizeNumberToFormattedString(cell.getValue(), { useGrouping: true });
			},
			headerMenu,
		},
		{ title: 'חברה', field: 'Company', headerMenu },
	];

	ngOnInit(): void {
		this._loading.changeLoadingStatuses({ isLoading: true });

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		const username = localStorage.getItem('UserName');
		const agentid = localStorage.getItem('AgentId');

		if (!username || !agentid) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.setupTabularDataListener();

		if (this._ss.CustomerInformation.Submanagers == '1') {
			if (!this._ss.agentsOfSubmanager.length) {
				this._ss
					.getAdminAgents()
					.pipe(takeUntil(this.destroy$))
					.subscribe({
						next: res => {
							if (typeof res == 'string') {
								alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
								return;
							}

							this.agentsToGet = res.recordset.map(obj => obj.Agent);
							this.agentsToGet.push(this._ss.AgentIdConnected);

							this.getAllTeudot();
						},
						error: err => {
							alert('שגיאת שרת');
						},
					});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getAllTeudot();
			}
		} else {
			this.getAllTeudot();
		}
	}

	ngOnDestroy(): void {
		this._loading.changeLoadingStatuses({ isLoading: false });
		this.destroy$.next();
		this.destroy$.complete();
	}

	public BackToAdmin() {
		history.back();
	}

	async getAgentsList() {
		return await new Promise<Users[]>((resolve, rej) => {
			this._ss
				.GetAllAgents()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'object' && res.recordset) {
							res.recordset.sort((a, b) => +a.AgentID - +b.AgentID);
							return resolve(res.recordset);
						}

						rej();
					},
					error: err => {
						console.log({ err });
						rej();
					},
				});
		});
	}

	resetForm() {
		this.form.reset();
		this.data = this.data$.value.concat();
	}

	async getAllTeudot() {
		// if (this._ss.SaveTeudotDohot === null) {
		this._ss
			.GetAllTeudotAdmin(this._ss.AdminCompanyChosen, this.agentsToGet)
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string' || !res.recordset.length) {
						// this.Loading = false;
						alert('ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר');
						history.back();
						return;
					}

					let HasMultipleCompanies = false,
						biggestDate = -Infinity;

					const dates = new Set<string>();

					const data = Object.values(
						res.recordset.reduce((acc, curr) => {
							if (!curr.DocCreateDate) return acc;
							const isoDate = translateDateForWebISO(curr.DocCreateDate.split('-').reverse().join('-'));
							acc[isoDate + curr.AgentId] ||= { ...curr, DocTotalSum: 0, ISODate: isoDate.toISOString() };

							// smallestDate = Math.min(smallestDate, isoDate.getTime());
							biggestDate = Math.max(biggestDate, isoDate.getTime());

							dates.add(isoDate.toISOString());

							HasMultipleCompanies ||= acc[isoDate + curr.AgentId].Company !== curr.Company;
							acc[isoDate + curr.AgentId].DocTotalSum += curr.DocTotalSum;
							return acc;
						}, {} as Record<string, TeudotHistoryResponseWithClientId>),
					);

					if (!HasMultipleCompanies) {
						this.tabulatorColumns = this.tabulatorColumns.filter(col => col.field !== 'Company');
					}

					console.log(data);

					this.data$.next(data);

					this.datesFilter = Array.from(dates);

					this.form.patchValue({
						from: new Date(biggestDate),
						to: new Date(biggestDate),
					});

					setTimeout(() => {
						this.calculateTableHeight();
					}, 0);

					this._loading.changeLoadingStatuses({ isLoading: false });
				},
				error: err => {
					// this.Loading = false;
					alert('ישנה תקלה בהבאת נתונים. נסו שנית מאוחר יותר');
					history.back();
				},
			});
	}

	setupTabularDataListener() {
		this.dataDisplay$.pipe(takeUntil(this.destroy$)).subscribe(data => {
			this.data = data;
		});
	}
	calculateTableHeight() {
		// const header = document.querySelector('.header');
		const infoRow = document.querySelector('.info-row');

		if (!infoRow) {
			return;
		}
		// const infoRowHeight = infoRow.clientHeight;
		const { height, top } = infoRow.getBoundingClientRect();
		const contentPadding = 35;
		const totalHeight = height + top + contentPadding;
		this.tableHeight = `calc(100vh - ${totalHeight}px)`;
	}

	onRowClick(payload: TeudotHistoryResponseWithClientId) {
		// this.router.navigate([payload.DocCreateDate + '_' + payload.AgentId], { relativeTo: this.acr });

		console.log(payload);
	}
}
