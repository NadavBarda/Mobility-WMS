import { CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { AfterViewInit, AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { DateFilterFn } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, delay, map, startWith, Subject, takeUntil } from 'rxjs';
import { DistributionTaskAssignment, TruckDistributionAgentSpread, TruckDistributionTaskDisplay, TruckDistributionMainSQL, TruckDistributionPath } from 'src/app/Interfaces/truck-distribution';
import { TruckLoadingPath } from 'src/app/Interfaces/truck-loading';
import { AlertService } from 'src/app/services/alert.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { getTaskIdentifier, TEUDA_GROUP_B } from '../likut-clients/methods';
import { KanbanAssignmentPopupComponent } from './kanban-assignment-popup/kanban-assignment-popup.component';

type TruckMode =
	// TruckLoadingPath
	TruckDistributionPath;

type clientIDWithStatusAndAddressAndCity = string;
type DocNum = string;
type TeudaNum = string;

type clientId = string;

type TaskDisplay = TruckDistributionTaskDisplay & {
	AssignTo: string | null;
	PODDate: string;
	LineNum: number;
};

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
		private _util: UtilService,
		public _device: DeviceInfoService,
		private _snackbar: MatSnackBar,
		private _alerts: AlertService,
		private _dialog: MatDialog,
		public _truckDistribution: TruckDistributionService,
	) {}

	windowWidth = innerWidth;

	today = new Date();

	AllClients: Record<string, { clientName: string; clientId: string }> = {};
	allTruckDistributionTeudot: TruckDistributionMainSQL[] = [];
	allTruckDistributionTeudotObject$: BehaviorSubject<Record<clientIDWithStatusAndAddressAndCity, Record<DocNum, TruckDistributionMainSQL>>> = new BehaviorSubject({});
	allTruckDistributionTeudotDisplay$: BehaviorSubject<TaskDisplay[]> = new BehaviorSubject([]);

	destroy$ = new Subject<void>();

	agents: { name: string; agentID: string; tasks: TaskDisplay[] }[] = this._truckDistribution.drivers$.value.map(driver => ({ name: driver.UserName, agentID: driver.AgentID, tasks: [] }));

	form = this._fb.nonNullable.group(
		this.agents.reduce(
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

	notAssigned$ = combineLatest([this.allTruckDistributionTeudotDisplay$, this.form.controls.date.valueChanges.pipe(startWith(new Date()))]).pipe(
		map(([tasks, selectedDate]) => tasks.filter(task => task.AssignTo === null && Intl.DateTimeFormat('he-IL').format(new Date(task.PODDate)) === Intl.DateTimeFormat('he-IL').format(selectedDate))),
	);

	agents$ = combineLatest([this.allTruckDistributionTeudotDisplay$, this.form.controls.date.valueChanges.pipe(startWith(new Date()))]).pipe(
		map(([tasks, selectedDate]) => {
			return this.agents.map(agent => {
				return {
					...agent,
					tasks: tasks.filter(task => task.AssignTo === agent.agentID && Intl.DateTimeFormat('he-IL').format(new Date(task.PODDate)) === Intl.DateTimeFormat('he-IL').format(selectedDate)),
				};
			});
		}),
	);

	agentsCheckboxContainerMode$ = new BehaviorSubject<TruckDistributionAgentSpread>(this._truckDistribution.reportAgentDisplay);

	ngOnInit(): void {
		this._date.setLocale('he-IL');

		this.prepareData();

		this._truckDistribution.populateDistributionUsers();
		// this._truckDistribution.populateDistributionAssignmentTasks();

		if (this.agentsCheckboxContainerMode$.value === 'multiselect') {
			this.form.controls.agentsArray.setValue(this.agents.map(agent => agent.name));
		}

		// this._truckDistribution.allTasksForAssignment$.pipe(takeUntil(this.destroy$)).subscribe(value => {
		// 	this.allTasks = value;
		// 	this.allTasks$.next(value);
		// });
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
				const isDrag = event.target instanceof HTMLDivElement && event.target.classList.contains('cdk-drag');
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

	drop(event: CdkDragDrop<TaskDisplay[]>, agentID: string) {
		if (event.previousContainer === event.container) {
			moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
		} else {
			transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
			this.changeTaskAgent(event.container.data[event.currentIndex].taskID, agentID);
			this.reorderTasksAccordingToContainer(event.previousContainer);
		}
		this.reorderTasksAccordingToContainer(event.container);

		console.log(event);

		this._snackbar.open('משימות עודכנו', 'הבנתי', { direction: 'rtl', duration: 3000 });
	}

	changeTaskAgent(taskID: string, agentID: string) {
		// const task = this.allTasks.find(task => task.id === taskID);
		// if (task) {
		// 	task.agent = agentName;
		// 	this.allTasks$.next(this.allTasks);
		// }
	}

	reorderTasksAccordingToContainer(container: CdkDropList<TaskDisplay[]>) {
		for (const i in container.data) {
			const task = container.data[i];
			task.LineNum = +i + 1;
		}

		// this.allTasks.sort((a, b) => a.lineNum - b.lineNum);
		// this.allTasks$.next(this.allTasks);
	}

	toggleOpenTaskPopup(task: TaskDisplay) {
		this._dialog.open(KanbanAssignmentPopupComponent, { data: task });
	}

	prepareData() {
		// const date = new Date(this.form.controls.date.value);
		// const dateCompare = (taskDate: string): boolean => Intl.DateTimeFormat('he-IL').format(new Date(taskDate)) === Intl.DateTimeFormat('he-IL').format(date);
		// this.startingArray = this.allTasks.filter(task => task.agent === 'none' && dateCompare(task.date));

		this.form.valueChanges.pipe(delay(0), takeUntil(this.destroy$)).subscribe(() => {
			this.recalculateScrollEdges();
		});

		this._truckDistribution.drivers$.pipe(takeUntil(this.destroy$)).subscribe(agents => {
			this.agents = agents.map(driver => ({ name: driver.UserName, agentID: driver.AgentID, tasks: [] }));
			this.form = this._fb.nonNullable.group(
				this.agents.reduce(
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
		});

		this._truckDistribution
			.getAllTruckDistributionTasksForMain('assignment')
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string') return;

					this.allTruckDistributionTeudot = res.recordset;

					this.buildAllTruckTeudotObject(true);

					this.handleRefreshTruckDistributionSubjects('truckDistributionDisplay');

					console.log(this.allTruckDistributionTeudotDisplay$.value);
				},
				error: err => {
					console.error(err);
				},
			});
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

	handleRefreshTruckDistributionSubjects(type: 'truckDistributionDisplay') {
		const values = Object.entries(this.allTruckDistributionTeudotObject$.value).map(([clientidWithComma, teudotObject]) => {
			const innerValues = Object.values(teudotObject),
				clientid = clientidWithComma.split(',')[0],
				clientName = innerValues[0].ClientName,
				status = innerValues[0].PODStatus,
				address = (innerValues[0].Address && innerValues[0].Address && innerValues[0].Address + ', ' + innerValues[0].City) || innerValues[0].Address || innerValues[0].City || '',
				AssignTo = innerValues[0].AssignTo,
				PODDate = innerValues[0].PODDate,
				totalTeudot = innerValues.length,
				LineNum = innerValues[0].LineNum,
				taskID = getTaskIdentifier({ mode: 'truck-distribution', task: innerValues[0] }),
				groupB = TEUDA_GROUP_B.includes(innerValues[0].TeudaType);

			const finalValues: TaskDisplay = { clientid, teudot: teudotObject, clientName, status, address, taskID, groupB, AssignTo, PODDate, LineNum, totalTeudot };

			return finalValues;
		});

		if (type === 'truckDistributionDisplay') {
			this.allTruckDistributionTeudotDisplay$.next(values);
			return;
		}
	}
}
