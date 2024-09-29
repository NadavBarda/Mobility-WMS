import { Component, inject, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import {
	ChartComponent as ApexChartComponent,
	ApexAxisChartSeries,
	ApexChart,
	ApexXAxis,
	ApexDataLabels,
	ApexTitleSubtitle,
	ApexStroke,
	ApexGrid,
	ApexNonAxisChartSeries,
	ApexResponsive,
	ApexMarkers,
	ApexFill,
	ApexYAxis,
	ApexTooltip,
} from 'ng-apexcharts';
import bb, { Chart, ChartOptions as BillboardChartOptions, ChartOptions, Data, pie } from 'billboard.js';
import { AdminAgentsSalesThird } from 'src/app/Interfaces/SQL-reports-responses';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, takeUntil, switchMap, of, catchError, from, mergeMap } from 'rxjs';
import { SQLResponse } from 'src/app/Interfaces/SQL-interfaces';
import { Users } from 'src/app/Interfaces/users';
import { StoreService } from 'src/app/services/store.service';

export type ApexChartOptions = {
	series: ApexAxisChartSeries;
	chart: ApexChart;
	xaxis: ApexXAxis;
	yaxis: ApexYAxis;
	dataLabels: ApexDataLabels;
	grid: ApexGrid;
	stroke: ApexStroke;
	title: ApexTitleSubtitle;
	markers: ApexMarkers;
	fill: ApexFill;
	tooltip: ApexTooltip;
};
export type PieChartOptions = {
	series: ApexNonAxisChartSeries;
	chart: ApexChart;
	responsive: ApexResponsive[];
	labels: any;
};

@Component({
	selector: 'app-apex-graph-demos',
	templateUrl: './apex-graph-demos.component.html',
	styleUrls: ['./apex-graph-demos.component.scss'],
})
export class ApexGraphDemosComponent implements OnInit, OnDestroy {
	public AdminSeeAgents;
	public AgentPerDate;
	public AgentPerDateOne;
	public AdminSeeAgentsMain;
	public form: FormGroup;
	public TodayDate = new Date();

	public Total = 0;

	public ShowCompanys = null;
	public HasMultipleCompanys;

	shouldShowCompanies: number = 0;

	agentsToGet = [];

	loadedGraph = false;

	dailyChart: Chart;
	chartMonthly: Chart;
	chartYearly: Chart;

	yearTotal = 0;

	windowDimensions = {
		width: innerWidth,
		height: innerHeight,
	};

	agentsToSuffocateServerWithQueries = new Set<string>();

	// monthsResData: SQLResponse<AdminAgentsSalesThird>[] = [];
	monthsResDataRecordsets: AdminAgentsSalesThird[][] = [];

	currentlyDisplayedMonthAllAgents = [];

	selectedMonth = '' + this.TodayDate.getMonth();

	dailyForm = new FormGroup({
		date: new FormControl(new Date()),
	});

	monthForm = new FormGroup({
		month: new FormControl(this.selectedMonth),
	});

	companyControl = new FormControl(1, {});

	history = history;

	monthArr = new Array(12).fill('').map((v, i) => i);
	monthTotal = 0;

	agentsFromV_Users: any[];

	destroy$ = new Subject<void>();

	timeoutID;

	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private _zone: NgZone) {}

	ngOnInit(): void {
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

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

		const username = localStorage.getItem('UserName');
		const agentID = localStorage.getItem('AgentId');
		if (!username || !agentID) {
			this.router.navigate(['login']);
			return;
		}

		this._ss.UserNameConnected = username;
		this._ss.AgentIdConnected = agentID;

		this.companyControl.disable({ emitEvent: false });

		this.companyControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
			this.companyControl.disable({ emitEvent: false });
			this.loadedGraph = false;
			this.cleanupCharts();
			this.getInitialStats();
		});

		this.form = this._fb.group({
			Date: ['', Validators.required],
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

						this.getInitialStats();
					},
					error: err => {
						alert('שגיאת שרת');
					},
				});
			} else {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				this.getInitialStats();
			}
		} else {
			this.getInitialStats();
		}
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();

		if (this.timeoutID != null) {
			clearTimeout(this.timeoutID);
		}

		this.cleanupCharts();
	}

	public ChangeCompany() {
		// TODO handle company change
		// this.SelectedMonth = [];
		// for (let x = 0; x < this.MonthCompany.length; x++) {
		// 	if (this.MonthCompany[x].cm === JSON.parse(this.form.controls['Company'].value)) {
		// 		this.SelectedMonth.push(this.MonthCompany[x]);
		// 	}
		// }
		// this.AllClientsSearch = this.SelectedMonth;
	}

	async getInitialStats() {
		this._ss
			.getTotalForAgentPerDay(this.agentsToGet)
			.pipe(takeUntil(this.destroy$))
			.subscribe(async res => {
				if (typeof res === 'string') {
					alert('שגיאה בהבאת נתונים');
					return history.back();
				}
				this.AdminSeeAgents = [];
				this.AdminSeeAgentsMain = res.recordset;

				const companySelected = this.companyControl.value;

				this.agentsFromV_Users = [];

				try {
					this.agentsFromV_Users = await this.getAgentsList();
				} catch (error) {}

				if (this.agentsToGet.length) {
					const agentsSet = new Set(this.agentsToGet);
					this.agentsFromV_Users = this.agentsFromV_Users.filter(ag => agentsSet.has(ag.AgentID));
				}

				console.log(this.agentsFromV_Users);

				const agentsArr$ = this.agentsFromV_Users.map(ag =>
					this._ss.AdminAgentsSalesThird(ag.AgentID, companySelected).pipe(
						switchMap(res => (typeof res === 'string' ? of({ recordset: [] } as SQLResponse<AdminAgentsSalesThird>) : of(res))),
						catchError(err => of({ recordset: [] } as SQLResponse<AdminAgentsSalesThird>)),
					),
				);
				this.initiateCharts();

				// let monthResData: SQLResponse<AdminAgentsSalesThird>[] = [];

				// const MAX_PARALLEL_QUERIES = 1;
				// const observables = agentsArr$;
				// from(observables)
				// 	.pipe(
				// 		mergeMap(observable => observable, MAX_PARALLEL_QUERIES),
				// 		takeUntil(this.destroy$),
				// 	)
				// 	.subscribe({
				// 		next: (partialResults: SQLResponse<AdminAgentsSalesThird>) => {
				// 			monthResData = monthResData.concat(partialResults);
				// 		},
				// 		complete: () => {
				// 			this.monthsResDataRecordsets = monthResData.map(obj => obj.recordset).filter(v => v);
				// 			console.log({ resData: monthResData });
				// 		},
				// 	});
			});
	}

	async getAgentsList() {
		return await new Promise<Users[]>((resolve, rej) => {
			this._ss
				.GetAllAgents()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res !== 'string' && res.recordset?.length) {
							return resolve(res.recordset.filter(user => user.Admin && !user.Admin.toLowerCase().includes('b2b')));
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
	async getYearlyStats() {
		return await new Promise<any[]>((resolve, rej) => {
			const companySelected = this.companyControl.value;
			this._ss
				.AdminAgentsSalesSecond(companySelected)
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'object' && res.recordset) {
							if (this._ss.CustomerInformation.Graph === '1') {
								return resolve(res.recordset.filter(obj => obj.tot != 0));
							}
							return resolve(res.recordset);
						}

						rej();
					},
					error: err => {
						rej();
					},
				});
		});
	}

	columnsForLegend: { [something: string]: string[] } = {};

	async initiateCharts() {
		// console.log({ firstChartData, agents: this.AdminSeeAgents });

		const firstChartData = this.getDailyChartData();

		// const secondChartData = this.getMonthlyChartData();

		// const thirdCharData = await this.getYearlyChartData();

		this.loadedGraph = true;

		this.companyControl.enable({ emitEvent: false });

		// const basicCurrencySetup: ChartOptions = ;
		// firstChartData.columns.sort((a, b) => b[1] - a[1]);
		// secondChartData.columns.sort((a, b) => b[1] - a[1]);
		// thirdCharData.columns.sort((a, b) => b[1] - a[1]);

		this.timeoutID = setTimeout(() => {
			if (!location.pathname.includes('graph')) return;

			const data = this.AdminSeeAgentsMain.filter(cm => cm.cm === this.companyControl.value);

			const allDates = new Set(data.map(x => x.td.slice(0, 10)));

			this.lineChartOptions.series = [
				{
					name: 'מכירות יומי',
					data: Object.values<number>(
						data.reduce((prev, curr) => {
							prev[curr.td.slice(0, 10)] ||= 0;
							prev[curr.td.slice(0, 10)] += curr.sum1;
							return prev;
						}, {}),
					),
				},
			];

			this.lineChartOptions.xaxis = {
				categories: [...allDates],
			};

			this.dailyChart = bb.generate({
				title: {
					text: 'מכירות יומי',
				},

				data: {
					...firstChartData,
					onclick: dataItem => {
						const { name } = dataItem;

						this._zone.run(() => {
							this.router.navigate(['admin-bizoa-azmanot'], {
								queryParams: {
									date: typeof this.dailyForm.controls.date.value === 'object' ? this.dailyForm.controls.date.value.toISOString().slice(0, 10) : this.dailyForm.controls.date.value,
									agent: name.split(' - ')[0].trim(),
								},
							});
						});
					},
				},
				...this.createBasicCurrencySetup(),
				bindto: '#pieChart',
			});

			// this.chartMonthly = bb.generate({
			// 	title: {
			// 		text: 'מכירות חודשי',
			// 	},
			// 	data: {
			// 		...secondChartData,
			// 		onclick: dataItem => {
			// 			const nameArr = dataItem.name.split(' ');
			// 			this._ss.openDohotFourthOnAgent = this.AdminSeeAgentsMain.find(see => see.ag == nameArr[0]);
			// 			this._ss.openDohotFourthOnAgent ??= { ag: nameArr[0], agn: '' };
			// 			this._ss.openDohotFourthOnAgent.month = this.selectedMonth;
			// 			this._zone.run(() => {
			// 				this.router.navigate(['admin-bizoa-hevra']);
			// 			});
			// 		},
			// 	},
			// 	...this.createBasicCurrencySetup(),
			// 	bindto: '#pieChart2',
			// });

			// this.chartYearly = bb.generate({
			// 	title: {
			// 		text: 'מכירות שנתי - ' + this.TodayDate.getFullYear(),
			// 	},
			// 	data: {
			// 		...thirdCharData,
			// 		onclick: dataItem => {
			// 			const nameArr = dataItem.name.split(' ');
			// 			this._ss.openDohotThirdOnAgent = this.AdminSeeAgentsMain.find(see => see.ag == nameArr[0]);
			// 			this._zone.run(() => {
			// 				this.router.navigate(['admin-bizoa-hevra']);
			// 			});
			// 		},
			// 	},
			// 	...this.createBasicCurrencySetup(),
			// 	bindto: '#pieChart3',
			// });

			setTimeout(() => {
				const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])];

				for (const svg of svgs) {
					svg.style.overflow = 'initial';
				}
			}, 100);
		}, 100);
	}

	getDailyChartData() {
		const data = { columns: [], type: pie() };

		const companiesSet: Set<number> = new Set();

		const companySelected = this.companyControl.value;

		for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
			const { cm, td, ag, agn, sum1 } = this.AdminSeeAgentsMain[x];

			companiesSet.add(cm);

			if (td.slice(0, 10) === this.TodayDate.toISOString().slice(0, 10) && cm === companySelected) {
				this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
				this.Total += sum1;
				data.columns.push([` ${ag} - ${agn} ${Intl.NumberFormat('he-IL').format(sum1)} `, sum1]);
			}
		}

		this.shouldShowCompanies = [...companiesSet].length;

		return data;
	}

	getMonthlyChartData() {
		const columns = [];

		for (const i in this.monthsResDataRecordsets) {
			const agent = this.agentsFromV_Users.find(resdata => this.monthsResDataRecordsets[i].length && resdata.AgentID == this.monthsResDataRecordsets[i]?.[0]?.ag);

			let agentName = 'ללא שם';

			if (agent) {
				agentName = (agent.AgentID || '') + ' - ' + (agent.UserName || '');
			}

			if (agent && this.monthsResDataRecordsets?.[i]?.[this.selectedMonth]?.tot && this.monthsResDataRecordsets?.[i]?.[this.selectedMonth]?.tot != 0) {
				const { tot } = this.monthsResDataRecordsets[i][this.selectedMonth];
				this.monthTotal += tot;

				columns.push([agentName + ' - ' + Intl.NumberFormat('he-IL').format(tot), tot]);
			}
		}

		return { columns, type: pie() };
	}

	async getYearlyChartData() {
		let yearly = [];
		const columns = [];

		try {
			yearly = await this.getYearlyStats();
		} catch (error) {
			console.log({ error });
		}

		for (const agent of yearly) {
			const agentUser = this.agentsFromV_Users.find(vuser => agent.ag === vuser.AgentID);
			if (agentUser) {
				columns.push([agentUser.AgentID + ' - ' + agentUser.UserName + ' - ' + Intl.NumberFormat('he-IL').format(agent.tot), agent.tot]);

				this.yearTotal += agent.tot;
			}
		}

		return { columns, type: pie() };
	}

	handleDayChange(e: Event) {
		if (e.target instanceof HTMLInputElement) {
			const columns = [];
			this.Total = 0;

			const companySelected = this.companyControl.value;
			for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {
				const { ag, agn, sum1, td, cm } = this.AdminSeeAgentsMain[x];
				if (td.slice(0, 10) === e.target.value && cm === companySelected) {
					this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x]);
					this.Total += sum1;
					columns.push([`${ag} - ${agn} - ${Intl.NumberFormat('he-IL').format(sum1)}`, sum1]);
				}
			}

			columns.sort((a, b) => b[1] - a[1]);

			this.dailyChart.load({ columns, unload: true });

			setTimeout(() => {
				const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])];

				for (const svg of svgs) {
					svg.style.overflow = 'initial';
				}
			}, 100);
		}
	}

	handleMonthChange(e: Event) {
		const columns = [];

		this.monthTotal = 0;

		if (e.target instanceof HTMLSelectElement) {
			this.selectedMonth = e.target.value;

			for (const i in this.monthsResDataRecordsets) {
				const agent = this.agentsFromV_Users.find(resdata => this.monthsResDataRecordsets[i].length && resdata.AgentID == this.monthsResDataRecordsets[i]?.[this.selectedMonth]?.ag);

				let agentName = 'ללא שם';

				if (agent) {
					agentName = (agent.AgentID || '') + ' - ' + (agent.UserName || '');
				}

				if (agent && this.monthsResDataRecordsets[i]?.[this.selectedMonth]?.tot && this.monthsResDataRecordsets[i]?.[this.selectedMonth]?.tot != 0) {
					const { tot } = this.monthsResDataRecordsets[i][this.selectedMonth];
					this.monthTotal += tot;

					columns.push([`${agentName} - ${Intl.NumberFormat('he-IL').format(tot)}`, tot]);
				}
			}

			columns.sort((a, b) => b[1] - a[1]);

			this.chartMonthly.load({ columns, unload: true });

			setTimeout(() => {
				const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])];

				for (const svg of svgs) {
					svg.style.overflow = 'initial';
				}
			}, 100);
		}
	}

	// generateChart(mode: 'daily' | 'monthly' | 'yearly', data) {
	// 	const statics = { ...this.createBasicCurrencySetup() };
	// 	switch (mode) {
	// 		case 'daily':
	// 			return bb.generate({
	// 				title: {
	// 					text: 'מכירות יומי',
	// 				},

	// 				data: {
	// 					...data,
	// 					onclick: dataItem => {
	// 						const { name } = dataItem;

	// 						this._zone.run(() => {
	// 							this.router.navigate(['admin-bizoa-azmanot'], {
	// 								queryParams: {
	// 									date: typeof this.dailyForm.controls.date.value === 'object' ? this.dailyForm.controls.date.value.toISOString().slice(0, 10) : this.dailyForm.controls.date.value,
	// 									agent: name.split(' - ')[0].trim(),
	// 								},
	// 							});
	// 						});
	// 					},
	// 				},
	// 				...statics,
	// 				bindto: '#pieChart',
	// 			});
	// 	}
	// }

	isRotated = false;

	rotateSelectArrow(e: Event, bool: boolean) {
		let method = '';

		if (bool) {
			e.stopPropagation();
		}

		method = bool ? 'add' : 'remove';

		document.querySelector('.expand-icon').classList[method]('expanded');

		this.isRotated = bool;
	}

	cleanupCharts() {
		const charts = document.querySelectorAll('.bb');

		charts.forEach(el => {
			if (el) {
				el.remove();
			}
		});
	}

	handleCompanyChange(e: Event) {}

	private createBasicCurrencySetup(): ChartOptions {
		return {
			tooltip: {
				format: {
					value: function (value, ratio, id) {
						return (
							+Intl.NumberFormat('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(ratio * 100) +
							'%' +
							' | ' +
							Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value)
						);
					},
				},
			},
			legend: {
				item: {
					tile: {
						type: 'circle' as const,
						r: 7,
					},
				},
			},
			size: {
				height: 500,
				width: 400,
			},
		};
	}

	@ViewChild('chart') chart: ApexChartComponent;
	public lineChartOptions: Partial<ApexChartOptions> = {
		series: [],
		chart: {
			type: 'area',
			stacked: false,
			height: 500,
			width: 600,
			zoom: {
				type: 'x',
				enabled: true,
				autoScaleYaxis: true,
			},
			toolbar: {
				autoSelected: 'zoom',
			},
		},
		dataLabels: {
			enabled: false,
		},
		markers: {
			size: 0,
		},

		title: {
			text: 'מכירות יומי',
			align: 'left',
		},
		fill: {
			type: 'gradient',
			gradient: {
				shadeIntensity: 1,
				inverseColors: false,
				opacityFrom: 0.5,
				opacityTo: 0,
				stops: [0, 90, 100],
			},
		},
		yaxis: {
			labels: {
				formatter: function (val) {
					return (val / 1000000).toFixed(0);
				},
			},
			title: {
				text: 'סה"כ',
			},
		},
		xaxis: {
			type: 'datetime',
		},
		tooltip: {
			shared: false,
			y: {
				formatter: function (val) {
					return (val / 1000000).toFixed(0);
				},
			},
		},
	};
}
