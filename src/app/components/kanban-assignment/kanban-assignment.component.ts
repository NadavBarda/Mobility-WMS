import { CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { AfterViewInit, AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { DateFilterFn } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, delay, map, startWith, Subject, takeUntil } from 'rxjs';
import { DistributionTaskAssignment } from 'src/app/Interfaces/truck-distribution';
import { AlertService } from 'src/app/services/alert.service';
import { DeviceInfoService } from 'src/app/services/device-info.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { KanbanAssignmentPopupComponent } from './kanban-assignment-popup/kanban-assignment-popup.component';

// import gsap from 'gsap';
// import ScrollTrigger from 'gsap/ScrollTrigger';
// import Draggable from 'gsap/Draggable';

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

	allTasks: DistributionTaskAssignment[] = [
		{ agent: 'none', id: '1', lineNum: 1, clientName: 'בי דראגסטור 785 מעלה אדומיםTNX - 18964', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '2', lineNum: 2, clientName: 'מגה בעיר פינקסPL - 3077', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '3', lineNum: 3, clientName: 'שופרסל שלי נוה ארלוזורובTNX - 18774', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '4', lineNum: 4, clientName: 'שופרסל שלי נוה ארלוזורובPL - 7841', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '5', lineNum: 5, clientName: 'בי דראגסטורס 641 גבעתיים ויצמןTNX - 18914', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '6', lineNum: 6, clientName: 'גיל יהוד סחר ושיווק בע"מ - 8855', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '7', lineNum: 7, clientName: 'קשת יבוא ושיווק מזון בע"מ - 18836', date: '2023-08-29T10:33:02.341Z' },
		// { agent: 'none', id: '7', lineNum: 7, clientName: 'בי דראגסטור 785 מעלה אדומיםTNX - 18964', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '8', lineNum: 8, clientName: 'מגה בעיר פינקסPL - 3077', date: '2023-08-29T10:33:02.341Z' },
		{ agent: 'none', id: '9', lineNum: 9, clientName: 'שופרסל שלי נוה ארלוזורובTNX - 18774', date: '2023-08-30T10:33:02.341Z' },
		{ agent: 'סוכן 1', id: '10', lineNum: 1, clientName: 'בי דראגסטורס 641 גבעתיים ויצמןTNX - 18914', date: '2023-08-29T10:33:02.341Z' },
	];
	// allTasks: DistributionTaskAssignment[] = this._truckDistribution.allTasksForAssignment;

	allTasks$ = new BehaviorSubject(this.allTasks);

	destroy$ = new Subject<void>();

	agents: { name: string; tasks: DistributionTaskAssignment[] }[] = [
		{ name: 'סוכן 1', tasks: [] },
		{ name: 'סוכן 2', tasks: [] },
		{ name: 'סוכן 3', tasks: [] },
		{ name: 'סוכן 4', tasks: [] },
		{ name: 'סוכן 5', tasks: [] },
		{ name: 'סוכן 6', tasks: [] },
		{ name: 'סוכן 7', tasks: [] },
	];

	form = this._fb.nonNullable.group(
		this.agents.reduce(
			(prev, curr) => {
				prev[curr.name] = new FormControl<boolean>(true);
				return prev;
			},
			{
				date: [new Date()],
			},
		),
	);

	notAssigned$ = combineLatest([this.allTasks$, this.form.controls.date.valueChanges.pipe(startWith(new Date()))]).pipe(
		map(([tasks, selectedDate]) => tasks.filter(task => task.agent === 'none' && Intl.DateTimeFormat('he-IL').format(new Date(task.date)) === Intl.DateTimeFormat('he-IL').format(selectedDate))),
	);

	agents$ = combineLatest([this.allTasks$, this.form.controls.date.valueChanges.pipe(startWith(new Date()))]).pipe(
		map(([tasks, selectedDate]) => {
			return this.agents.map(agent => {
				return {
					...agent,
					tasks: tasks.filter(task => task.agent === agent.name && Intl.DateTimeFormat('he-IL').format(new Date(task.date)) === Intl.DateTimeFormat('he-IL').format(selectedDate)),
				};
			});
		}),
	);

	ngOnInit(): void {
		this._date.setLocale('he-IL');

		this.prepareData();

		this._truckDistribution.populateDistributionUsers();
		this._truckDistribution.populateDistributionAssignmentTasks();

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
			shouldScroll: (state, event) => {
				const isDrag = event.target instanceof HTMLDivElement && (event.target as HTMLDivElement).classList.contains('cdk-drag');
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

	drop(event: CdkDragDrop<DistributionTaskAssignment[]>, agentName: string) {
		if (event.previousContainer === event.container) {
			moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
		} else {
			transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
			this.changeTaskAgent(event.container.data[event.currentIndex].id, agentName);
			this.reorderTasksAccordingToContainer(event.previousContainer);
		}
		this.reorderTasksAccordingToContainer(event.container);

		console.log(event);

		this._snackbar.open('משימות עודכנו', 'הבנתי', { direction: 'rtl', duration: 3000 });
	}

	changeTaskAgent(taskID: string, agentName: string) {
		const task = this.allTasks.find(task => task.id === taskID);

		if (task) {
			task.agent = agentName;

			this.allTasks$.next(this.allTasks);
		}
	}

	reorderTasksAccordingToContainer(container: CdkDropList<DistributionTaskAssignment[]>) {
		for (const i in container.data) {
			const task = container.data[i];
			task.lineNum = +i + 1;
		}

		this.allTasks.sort((a, b) => a.lineNum - b.lineNum);
		this.allTasks$.next(this.allTasks);
	}

	toggleOpenTaskPopup(task: DistributionTaskAssignment) {
		this._dialog.open(KanbanAssignmentPopupComponent, { data: task });
	}

	prepareData() {
		const date = new Date(this.form.controls.date.value);
		const dateCompare = (taskDate: string): boolean => Intl.DateTimeFormat('he-IL').format(new Date(taskDate)) === Intl.DateTimeFormat('he-IL').format(date);
		// this.startingArray = this.allTasks.filter(task => task.agent === 'none' && dateCompare(task.date));

		this.form.valueChanges.pipe(delay(0), takeUntil(this.destroy$)).subscribe(() => {
			this.recalculateScrollEdges();
		});
	}

	dateFilterFunction(date): boolean {
		return true;
	}
}
