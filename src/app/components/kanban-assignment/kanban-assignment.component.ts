import { CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { AfterViewInit, AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { DateFilterFn } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, delay, map, merge, startWith, Subject, takeUntil } from 'rxjs';
import {
	TruckDistributionAgentSpread,
	TruckDistributionMainSQL,
	TruckDistributionPath,
	TruckDistributionAssignmentUpdateLineNum,
	TruckDistributionAssignmentUpdateDate,
	TruckDistributionTaskDisplayWithAssignment,
	TruckDistributionAssignmentUpdateAgent,
} from 'src/app/Interfaces/truck-distribution';
import { TruckLoadingMainSQL, TruckLoadingPath, TruckLoadingTaskDisplayWithAssignment } from 'src/app/Interfaces/truck-loading';
import { AlertService } from 'src/app/services/alert.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { environment } from 'src/environments/environment';
import { getTaskIdentifier, TEUDA_GROUP_B } from '../likut-clients/methods';
import { KanbanAssignmentPopupComponent } from './kanban-assignment-popup/kanban-assignment-popup.component';

type TruckMode = TruckLoadingPath | TruckDistributionPath;

type clientIDWithStatusAndAddressAndCity = string;
type DocNum = string;
type TeudaNum = string;

type clientId = string;

import ScrollBooster from './scrollbooster';

@Component({
	selector: 'app-kanban-assignment',
	templateUrl: './kanban-assignment.component.html',
	styleUrls: ['./kanban-assignment.component.scss'],
})
export class KanbanAssignmentComponent implements OnInit, OnDestroy, AfterViewInit {
	constructor(
		public _ss: StoreService,
		private router: Router,
		private _fb: FormBuilder,
		public _text: TextService,
		private _date: DateAdapter<any, 'he-IL'>,
		public _util: UtilService,
		public _device: DeviceInfoService,
		private _snackbar: MatSnackBar,
		private _alerts: AlertService,
		private _dialog: MatDialog,
		public _truckDistribution: TruckDistributionService,
		public _truckLoading: TruckLoadingService,
	) {}

	windowWidth = innerWidth;

	today = new Date();

	AllClients: Record<string, { clientName: string; clientId: string }> = {};

	allTruckDistributionTeudot: TruckDistributionMainSQL[] = [];
	allTruckDistributionTeudotObject$: BehaviorSubject<Record<clientIDWithStatusAndAddressAndCity, Record<DocNum, TruckDistributionMainSQL>>> = new BehaviorSubject({});
	allTruckDistributionTeudotDisplay$: BehaviorSubject<TruckDistributionTaskDisplayWithAssignment[]> = new BehaviorSubject([]);

	allTruckLoadingTeudot: TruckLoadingMainSQL[] = [];
	allTruckLoadingTeudotObject$: BehaviorSubject<Record<clientIDWithStatusAndAddressAndCity, Record<DocNum, TruckLoadingMainSQL>>> = new BehaviorSubject({});
	allTruckLoadingTeudotDisplay$: BehaviorSubject<TruckLoadingTaskDisplayWithAssignment[]> = new BehaviorSubject([]);

	destroy$ = new Subject<void>();

	agentsDistribution: { name: string; agentID: string; tasks: TruckDistributionTaskDisplayWithAssignment[] }[] = this._truckDistribution.usersForAssignment$.value.map(driver => ({
		name: driver.UserName,
		agentID: driver.AgentID,
		tasks: [],
	}));

	agentsLoading: { name: string; agentID: string; tasks: TruckLoadingTaskDisplayWithAssignment[] }[] = this._truckLoading.usersForAssignment$.value.map(driver => ({
		name: driver.UserName,
		agentID: driver.AgentID,
		tasks: [],
	}));

	form = this._fb.nonNullable.group(
		this.agentsDistribution.reduce(
			(prev, curr) => {
				if (curr.agentID) {
					prev[curr.agentID] = new FormControl<boolean>(true);
				}
				return prev;
			},
			{
				date: [new Date()],
				agentsArray: [<string[]>[]],
			},
		),
	);

	notAssignedDistribution$ = combineLatest([this.allTruckDistributionTeudotDisplay$, this.form.controls.date.valueChanges.pipe(startWith(new Date()))]).pipe(
		map(([tasks, selectedDate]) => tasks.filter(task => task.AssignTo === null && Intl.DateTimeFormat('he-IL').format(new Date(task.PODDate)) === Intl.DateTimeFormat('he-IL').format(selectedDate))),
	);

	agentsDistribution$ = combineLatest([this.allTruckDistributionTeudotDisplay$, this.form.controls.date.valueChanges.pipe(startWith(new Date()))]).pipe(
		map(([tasks, selectedDate]) => {
			tasks.sort((a, b) => a.LineNum - b.LineNum);
			return this.agentsDistribution.map(agent => {
				return {
					...agent,
					tasks: tasks.filter(task => task.AssignTo === agent.agentID && Intl.DateTimeFormat('he-IL').format(new Date(task.PODDate)) === Intl.DateTimeFormat('he-IL').format(selectedDate)),
				};
			});
		}),
	);

	agentsCheckboxContainerMode$ = new BehaviorSubject<TruckDistributionAgentSpread>(this._truckDistribution.reportAgentDisplay);

	pageMode$ = new BehaviorSubject<TruckMode>('truck-distribution');
	reportTitle$ = this.pageMode$.pipe(
		map(page => {
			switch (page) {
				case 'truck-distribution':
					return this._text.store.taskAssignmentReport2;
				case 'truck-loading':
					return this._text.store.taskAssignmentReport3;

				default:
					return '';
			}
		}),
	);

	ngOnInit(): void {
		this._date.setLocale('he-IL');
		this.resolvePageMode();

		this.prepareData();

		this._truckDistribution.populateDistributionUsers();
		this._truckDistribution.populateDistributionUsersForAssignment();

		this.fillAgentsArrayFormControl();
	}

	ngAfterViewInit(): void {
		this.setupScrollDrag();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	scrollBooster: typeof ScrollBooster.prototype;
	@ViewChild('scrollable') scrollableContainer: ElementRef<HTMLDivElement>;

	setupScrollDrag() {
		this.scrollBooster = new ScrollBooster({
			viewport: document.querySelector('.dashboard-tables'),
			content: this.scrollableContainer.nativeElement,
			scrollMode: 'transform',
			direction: 'horizontal',
			emulateScroll: true,
			padEnd: 25,
			shouldScroll: (state, event) => {
				const isDrag = event.target instanceof HTMLElement && event.target.getAttribute('data-draggable');
				return !isDrag;
			},
		});
	}

	recalculateScrollEdges() {
		if (!this.scrollBooster) return;

		this.scrollBooster.updateMetrics();
	}

	navigateBack() {
		history.back();
	}

	async drop(event: CdkDragDrop<TruckDistributionTaskDisplayWithAssignment[]>, agentID: string | null) {
		if (event.previousContainer === event.container && event.currentIndex === event.previousIndex) return;
		try {
			let body: TruckDistributionAssignmentUpdateLineNum[] = [];
			if (event.previousContainer === event.container) {
				moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
			} else {
				const result = await this.changeTaskAgent({ DocNum: Object.keys(event.previousContainer.data[event.previousIndex].teudot), AssignTo: agentID });
				if (!result) throw new Error('fetch failed');
				transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
				body = this.reorderTasksAccordingToContainerAndPrepareBody(event.previousContainer);
			}
			body = body.concat(this.reorderTasksAccordingToContainerAndPrepareBody(event.container));

			const result = await this.changeTasksLineNum(body);

			if (!result) {
				throw new Error('couldnt patch');
			}

			this.updateAllTasks();

			this.taskUpdateSuccessfullyAlert();
		} catch (error) {
			console.log(error);
			alert('תקלת תקשורת');
		}
	}

	async changeTaskAgent(body: TruckDistributionAssignmentUpdateAgent) {
		const { AssignTo, DocNum } = body;
		return await new Promise<boolean>((resolve, reject) => {
			this._truckDistribution.assignKanbanTaskToAgent({ DocNum, AssignTo }).subscribe({
				next: res => {
					if (typeof res === 'string') {
						console.log(res);
						return reject();
					}
					resolve(true);
				},
				error: err => {
					console.log(err);
					reject();
				},
			});
		});
	}

	async changeTasksLineNum(body: TruckDistributionAssignmentUpdateLineNum[]) {
		return await new Promise<boolean>((resolve, reject) => {
			this._truckDistribution.assignKanbanTaskLineNum(body).subscribe({
				next: res => {
					if (typeof res === 'string') {
						console.log(res);
						return reject();
					}
					resolve(true);
				},
				error: err => {
					console.log(err);
					reject();
				},
			});
		});
	}

	async handlePopupDateChange(data: { task: TruckDistributionTaskDisplayWithAssignment; newDate: string }) {
		const body: TruckDistributionAssignmentUpdateDate[] = [];
		for (const entry of Object.entries(data.task.teudot)) {
			body.push({ DocNum: entry[0], PODDate: data.newDate });
		}

		try {
			const result = await this.changeTaskDate(body);

			if (!result) {
				throw new Error('couldnt update date');
			}

			this.updateAllTasks();
			this.taskUpdateSuccessfullyAlert();
		} catch (error) {
			console.log(error);
			alert('תקלת תקשורת');
		}
	}

	async handlePopupAgentChange(data: { task: TruckDistributionTaskDisplayWithAssignment; newAgent: string | null }) {
		const body: TruckDistributionAssignmentUpdateAgent = {
			AssignTo: data.newAgent,
			DocNum: Object.keys(data.task.teudot),
		};

		try {
			const result = await this.changeTaskAgent(body);

			if (!result) {
				throw new Error('couldnt update date');
			}

			this.updateAllTasks();
			this.taskUpdateSuccessfullyAlert();
		} catch (error) {
			console.log(error);
			alert('תקלת תקשורת');
		}
	}

	async changeTaskDate(body: TruckDistributionAssignmentUpdateDate[]) {
		return await new Promise<boolean>((resolve, reject) => {
			this._truckDistribution.assignKanbanTaskDate(body).subscribe({
				next: res => {
					if (typeof res === 'string') {
						console.log(res);
						return reject();
					}
					resolve(true);
				},
				error: err => {
					console.log(err);
					reject();
				},
			});
		});
	}

	taskUpdateSuccessfullyAlert() {
		this._snackbar.open('משימות עודכנו', 'הבנתי', { direction: 'rtl', duration: 3000 });
	}

	reorderTasksAccordingToContainerAndPrepareBody(container: CdkDropList<TruckDistributionTaskDisplayWithAssignment[]>): TruckDistributionAssignmentUpdateLineNum[] {
		const body: { LineNum: number; DocNum: string }[] = [];
		for (const i in container.data) {
			const task = container.data[i];
			task.LineNum = +i + 1;
			const teudot = Object.entries(task.teudot);

			for (const teuda of teudot) {
				body.push({ LineNum: task.LineNum, DocNum: teuda[0] });
			}
		}

		return body;
	}

	toggleOpenTaskPopup(task: TruckDistributionTaskDisplayWithAssignment) {
		this._dialog.open(KanbanAssignmentPopupComponent, { data: task });
	}

	prepareData() {
		if (this.pageMode$.value === 'truck-loading') {
			this.form = this._fb.nonNullable.group(
				this.agentsLoading.reduce(
					(prev, curr) => {
						if (curr.agentID) {
							prev[curr.agentID] = new FormControl<boolean>(true);
						}
						return prev;
					},
					{
						date: [new Date()],
						agentsArray: [<string[]>[]],
					},
				),
			);
		}

		const formValueChanges$ = this.form.valueChanges.pipe(startWith({})),
			distributionUsers$ = this._truckDistribution.usersForAssignment$.pipe(startWith([])),
			loadingUsers$ = this._truckLoading.usersForAssignment$.pipe(startWith([]));

		combineLatest([formValueChanges$, distributionUsers$, loadingUsers$])
			.pipe(delay(0), takeUntil(this.destroy$))
			.subscribe(() => {
				this.recalculateScrollEdges();
			});

		merge(distributionUsers$, loadingUsers$)
			.pipe(takeUntil(this.destroy$))
			.subscribe(agents => {
				const arr = this.resolveAgentsArr();
				// this[agentsArr] = agents.map(driver => ({ name: driver.UserName, agentID: driver.AgentID, tasks: [] }));
				// for (const agent of this[agentsArr]) {
				// 	if (agent.agentID && !this.form.controls[agent.agentID]) {
				// 		//@ts-ignore
				// 		this.form.addControl(agent.agentID, new FormControl(true));
				// 	}
				// }
				this.fillAgentsArrayFormControl();

				switch (this.pageMode$.value) {
					case 'truck-distribution':
						this.handleRefreshTruckDistributionSubjects();
						break;
					case 'truck-distribution':
						this.handleRefreshTruckDistributionSubjects();
						break;

					default:
						break;
				}
			});

		this.updateAllTasks();

		this._truckDistribution.taskAssigmentPopupDateChange.pipe(takeUntil(this.destroy$)).subscribe({
			next: async newValue => {
				await this.handlePopupDateChange(newValue);
			},
		});

		this._truckDistribution.taskAssigmentPopupAgentChange.pipe(takeUntil(this.destroy$)).subscribe({
			next: async newValue => {
				await this.handlePopupAgentChange(newValue);
			},
		});
	}

	updateAllTasks() {
		if (this.pageMode$.value === 'truck-distribution') {
			this._truckDistribution
				.getAllTruckDistributionTasksForMain('assignment')
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'string') return;

						this.allTruckDistributionTeudot = res.recordset;

						this.buildAllTruckTeudotObject(true);

						this.handleRefreshTruckDistributionSubjects();
					},
					error: err => {
						console.error(err);
					},
				});
		}
	}

	dateFilterFunction(date): boolean {
		return true;
	}

	buildAllTruckTeudotObject(buildAllClients = false) {
		this.allTruckDistributionTeudotObject$.next(
			this.allTruckDistributionTeudot.reduce((p, c) => {
				if (buildAllClients) {
					this.buildClientNameAndID(c);
				}

				const identifier = getTaskIdentifier({ mode: 'truck-distribution', task: c });

				p[identifier] ||= {};
				p[identifier][c.DocNum] = c;

				return p;
			}, {}),
		);
	}

	buildClientNameAndID(task: TruckDistributionMainSQL) {
		this.AllClients[task.ClientID] = { clientName: task.ClientName, clientId: task.ClientID };
	}

	handleRefreshTruckDistributionSubjects() {
		const values = Object.entries(this.allTruckDistributionTeudotObject$.value).map(([clientidWithComma, teudotObject]) => {
			const innerValues = Object.values(teudotObject),
				clientid = clientidWithComma.split(',')[0],
				clientName = innerValues[0].ClientName,
				status = innerValues[0].PODStatus,
				address = (innerValues[0].Address && innerValues[0].City && innerValues[0].Address + ', ' + innerValues[0].City) || innerValues[0].Address || innerValues[0].City || '',
				totalTeudot = innerValues.length,
				totalLines = innerValues.reduce((p, c) => p + +c.RowsNum, 0),
				taskID = getTaskIdentifier({ mode: 'truck-distribution', task: innerValues[0] }),
				groupB = TEUDA_GROUP_B.includes(innerValues[0].TeudaType);

			const { PODDate, LineNum, OpenedBy, AssignTo } = innerValues[0];

			const finalValues: TruckDistributionTaskDisplayWithAssignment = {
				clientid,
				teudot: teudotObject,
				clientName,
				status,
				address,
				taskID,
				groupB,
				AssignTo,
				PODDate,
				LineNum,
				totalTeudot,
				OpenedBy,
				totalLines,
			};

			return finalValues;
		});

		values.sort((a, b) => a.LineNum - b.LineNum);
		this.allTruckDistributionTeudotDisplay$.next(values);
		return;
	}

	fillAgentsArrayFormControl() {
		if (this.agentsCheckboxContainerMode$.value === 'multiselect') {
			this.form.controls.agentsArray.setValue(this.resolveAgentsArr().map(agent => agent.agentID));
		}
	}

	resolveAgentsArr(reassign?: typeof this.agentsDistribution | typeof this.agentsLoading) {
		const page = this.pageMode$.value;
		let arr: (typeof this.agentsDistribution[0] | typeof this.agentsLoading[0])[];
		let property: 'agentsDistribution' | 'agentsLoading';

		if (page === 'truck-distribution') {
			property = 'agentsDistribution';
		}
		if (page === 'truck-loading') {
			property = 'agentsLoading';
		}
		// if (reassign) {
		// 	this[property] = reassign;
		// }
		arr = this[property];

		return arr;
	}

	resolvePageMode() {
		let path: TruckMode;
		if (location.pathname.includes('truck-loading')) path = 'truck-loading';
		if (location.pathname.includes('truck-distribution')) path = 'truck-distribution';
		this.pageMode$.next(path);
	}
}
