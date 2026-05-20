import {
  CdkDragDrop,
  CdkDropList,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import {
  BehaviorSubject,
  combineLatest,
  delay,
  filter,
  map,
  merge,
  Observable,
  startWith,
  Subject,
  take,
  takeUntil,
  tap,
} from 'rxjs';
import {
  TruckDistributionAgentSpread,
  TruckDistributionMainSQL,
  TruckDistributionPath,
  TruckDistributionAssignmentUpdateLineNum,
  TruckDistributionAssignmentUpdateDate,
  TruckDistributionTaskDisplayWithAssignment,
  TruckDistributionAssignmentUpdateAgent,
  TruckDistributionUsers,
  TruckDistributionNewTaskFormValues,
} from 'src/app/Interfaces/truck-distribution';
import {
  TruckLoadingAssignmentUpdateAgent,
  TruckLoadingAssignmentUpdateDate,
  TruckLoadingAssignmentUpdateLineNum,
  TruckLoadingMainSQL,
  TruckLoadingPath,
  TruckLoadingTaskDisplayWithAssignment,
  TruckLoadingUsers,
} from 'src/app/Interfaces/truck-loading';
import { AlertService } from 'src/app/services/alert.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { UtilService } from 'src/app/services/util.service';
import { getTaskIdentifier, TEUDA_GROUP_B, TEUDA_GROUP_C } from '../likut-clients/methods';
import { KanbanAssignmentPopupComponent } from './kanban-assignment-popup/kanban-assignment-popup.component';
import ScrollBooster from './scrollbooster';
import {
  translateDateForSQLServer,
  translateDateForWebISO,
} from 'src/app/Utility/date_functions/SQL_ISO_adapter';
import {
  LikutAssignmentUpdateAgent,
  LikutAssignmentUpdateLineNum,
  LikutKanbanUsers,
  LikutMainSQL,
  LikutTaskDisplayWithAssignment,
  LikutUsers,
} from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';
import { SubAppModes } from '../likut-clients/likut-clients.component';
import { Users } from 'src/app/Interfaces/users';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { KanbanAssignmentBottomSheetComponent } from './kanban-assignment-bottom-sheet.component';
import { KanbanAssignmentNewTaskPopupComponent } from './kanban-assignment-new-task-popup/kanban-assignment-new-task-popup.component';
import { UserActivityService } from '../../shared/services/user-activity.service';

type AgentWithTasks<T> = { name: string; agentID: string; tasks: T[] };
type AssignmentUsers = Users | TruckDistributionUsers | TruckLoadingUsers | LikutKanbanUsers;

type TruckMode = TruckLoadingPath | TruckDistributionPath;

type clientIDWithStatusAndAddressAndCity = string;
type DocNum = string;
type TeudaNum = string;

type clientId = string;

@Component({
  selector: 'app-kanban-assignment',
  templateUrl: './kanban-assignment.component.html',
  styleUrls: ['./kanban-assignment.component.scss'],
})
export class KanbanAssignmentComponent implements OnInit, OnDestroy, AfterViewInit {
  formatNumber(value: number): number {
    if (value === null || value === undefined) return 0;
    return Number(value.toFixed(3));
  }
  _ss = inject(StoreService);
  _text = inject(TextService);
  private _fb = inject(FormBuilder);
  _util = inject(UtilService);
  private _bottomPopup = inject(BottomPopupService);
  private _alerts = inject(AlertService);
  private dialog = inject(MatDialog);
  _truckDistribution = inject(TruckDistributionService);
  _truckLoading = inject(TruckLoadingService);
  _likut = inject(LikutService);

  private bottomSheet = inject(MatBottomSheet);
  private _userActivity = inject(UserActivityService);

  constructor() {}

  windowWidth = innerWidth;

  today = new Date();

  newTaskButtonColor$ = new BehaviorSubject<string>('rgb(37, 37, 255)');

  shouldDisableScrollBooster$ = new BehaviorSubject<boolean>(false);

  allTruckDistributionTeudot: TruckDistributionMainSQL[] = [];
  allTruckDistributionTeudotObject$: BehaviorSubject<
    Record<clientIDWithStatusAndAddressAndCity, Record<DocNum, TruckDistributionMainSQL>>
  > = new BehaviorSubject({});
  allTruckDistributionTeudotDisplay$: BehaviorSubject<
    TruckDistributionTaskDisplayWithAssignment[]
  > = new BehaviorSubject([]);

  allTruckLoadingTeudot: TruckLoadingMainSQL[] = [];
  allTruckLoadingTeudotObject$: BehaviorSubject<
    Record<clientIDWithStatusAndAddressAndCity, Record<DocNum, TruckLoadingMainSQL>>
  > = new BehaviorSubject({});
  allTruckLoadingTeudotDisplay$: BehaviorSubject<TruckLoadingTaskDisplayWithAssignment[]> =
    new BehaviorSubject([]);

  allLikutTeudot: LikutMainSQL[] = [];
  allLikutTeudotObject$: BehaviorSubject<Record<clientId, Record<TeudaNum, LikutMainSQL>>> =
    new BehaviorSubject({});
  allLikutTeudotDisplay$: BehaviorSubject<LikutTaskDisplayWithAssignment[]> = new BehaviorSubject(
    []
  );

  getExtraSum(agent: {
    tasks: TruckDistributionTaskDisplayWithAssignment[];
    name: string;
    agentID: string;
  }) {
    return agent.tasks.reduce((acc, task) => acc + this.getExtraSumForTask(task), 0);
  }

  getExtraSumForTask(
    task:
      | TruckDistributionTaskDisplayWithAssignment
      | TruckLoadingTaskDisplayWithAssignment
      | LikutTaskDisplayWithAssignment
  ) {
    return Object.values(task.teudot).reduce((a, b) => a + b.ExtraSum, 0);
  }

  destroy$ = new Subject<void>();

  agents = {
    distribution: getStartingAssignmentTasksArray<TruckDistributionTaskDisplayWithAssignment>(
      this._truckDistribution.usersForAssignment$.value
    ),
    loading: getStartingAssignmentTasksArray<TruckLoadingTaskDisplayWithAssignment>(
      this._truckLoading.usersForAssignment$.value
    ),
    likut: getStartingAssignmentTasksArray<LikutTaskDisplayWithAssignment>(
      this._likut.usersForAssignment$.value
    ),
  };

  form: FormGroup<{
    date: FormControl<Date>;
    agentsArray: FormControl<string[]>;
    agent?: FormControl<boolean>;
  }> = this._fb.nonNullable.group({
    date: [new Date()],
    agentsArray: [<string[]>[]],
  });

  notAssignedDistribution$ = combineLatest([
    this.allTruckDistributionTeudotDisplay$,
    this.form.controls.date.valueChanges.pipe(startWith(new Date())),
  ]).pipe(
    map(([tasks, selectedDate]) =>
      tasks.filter(
        (task) =>
          task.AssignTo === null &&
          Intl.DateTimeFormat('he-IL').format(new Date(task.PODDate)) ===
            Intl.DateTimeFormat('he-IL').format(selectedDate)
      )
    )
  );

  agentsDistribution$ = combineLatest([
    this.allTruckDistributionTeudotDisplay$,
    this.form.controls.date.valueChanges.pipe(startWith(new Date())),
  ]).pipe(
    map(([tasks, selectedDate]) => {
      tasks.sort((a, b) => a.LineNum - b.LineNum);
      return this.agents.distribution.map((agent) => {
        return {
          ...agent,
          tasks: tasks.filter(
            (task) =>
              task.AssignTo === agent.agentID &&
              Intl.DateTimeFormat('he-IL').format(new Date(task.PODDate)) ===
                Intl.DateTimeFormat('he-IL').format(selectedDate)
          ),
        };
      });
    })
  );

  notAssignedLoading$ = combineLatest([
    this.allTruckLoadingTeudotDisplay$,
    this.form.controls.date.valueChanges.pipe(startWith(new Date())),
  ]).pipe(
    map(([tasks, selectedDate]) =>
      tasks.filter(
        (task) =>
          task.AssignTo === null &&
          Intl.DateTimeFormat('he-IL').format(new Date(task.LoadDate)) ===
            Intl.DateTimeFormat('he-IL').format(selectedDate)
      )
    )
  );

  agentsLoading$ = combineLatest([
    this.allTruckLoadingTeudotDisplay$,
    this.form.controls.date.valueChanges.pipe(startWith(new Date())),
  ]).pipe(
    map(([tasks, selectedDate]) => {
      tasks.sort((a, b) => a.LineNum - b.LineNum);
      return this.agents.loading.map((agent) => {
        return {
          ...agent,
          tasks: tasks.filter(
            (task) =>
              task.AssignTo === agent.agentID &&
              Intl.DateTimeFormat('he-IL').format(new Date(task.LoadDate)) ===
                Intl.DateTimeFormat('he-IL').format(selectedDate)
          ),
        };
      });
    })
  );

  notAssignedLikut$ = this.allLikutTeudotDisplay$.pipe(
    map((tasks) => tasks.filter((task) => task.AssignedTo === null))
  );

  agentsLikut$ = this.allLikutTeudotDisplay$.pipe(
    map((tasks) => {
      tasks.sort((a, b) => a.LineNum - b.LineNum);
      return this.agents.likut.map((agent) => ({
        ...agent,
        tasks: tasks.filter((task) => task.AssignedTo === agent.agentID),
      }));
    })
  );

  agentsCheckboxContainerMode$ = new BehaviorSubject<TruckDistributionAgentSpread>(
    this._truckDistribution.reportAgentDisplay
  );

  pageMode$ = new BehaviorSubject<SubAppModes>('truck-distribution');
  reportTitle$ = this.pageMode$.pipe(
    map((page) => {
      switch (page) {
        case 'truck-distribution':
          return this._text.store.taskAssignmentReport2;
        case 'truck-loading':
          return this._text.store.taskAssignmentReport3;
        case 'likut':
          return this._text.store.taskAssignmentReportLikut;

        default:
          return '';
      }
    })
  );

  ngOnInit(): void {
    this.resolvePageMode();

    this.prepareData();

    this.handleUpdateUsers();

    this.fillAgentsArrayFormControl();

    this.shouldDisableScrollBooster$.next(!!JSON.parse(localStorage.getItem('ScrollBoostKanban')));

    this._userActivity
      .onIdle()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateAllTasks();
      });
  }

  ngAfterViewInit(): void {
    if (!this.shouldDisableScrollBooster$.value) this.setupScrollDrag();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  scrollBooster: typeof ScrollBooster.prototype;
  @ViewChild('scrollable') scrollableContainer: ElementRef<HTMLDivElement>;

  setupScrollDrag() {
    this.scrollBooster = new ScrollBooster({
      viewport: document.querySelector('.scroll-me'),
      content: this.scrollableContainer.nativeElement,
      scrollMode: 'transform',
      direction: 'horizontal',
      emulateScroll: true,
      padEnd: 25,
      shouldScroll: (state, event) => {
        const isDrag =
          event.target instanceof HTMLElement && event.target.getAttribute('data-draggable');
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

  async dropDistribution(
    event: CdkDragDrop<TruckDistributionTaskDisplayWithAssignment[]>,
    agentID: string | null
  ) {
    if (event.previousContainer === event.container && event.currentIndex === event.previousIndex)
      return;
    try {
      let body: TruckDistributionAssignmentUpdateLineNum[] = [];
      if (event.previousContainer === event.container) {
        moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      } else {
        const result = await this.changeTaskAgent({
          DocNum: Object.keys(event.previousContainer.data[event.previousIndex].teudot),
          AssignTo: agentID,
        });
        if (!result) throw new Error('fetch failed');
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex
        );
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
  async dropLoading(
    event: CdkDragDrop<TruckLoadingTaskDisplayWithAssignment[]>,
    agentID: string | null
  ) {
    if (event.previousContainer === event.container && event.currentIndex === event.previousIndex)
      return;
    try {
      let body: TruckLoadingAssignmentUpdateLineNum[] = [];
      if (event.previousContainer === event.container) {
        moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      } else {
        const result = await this.changeTaskAgent({
          DocNum: Object.keys(event.previousContainer.data[event.previousIndex].teudot),
          AssignTo: agentID,
        });
        if (!result) throw new Error('fetch failed');
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex
        );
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
  async dropLikut(event: CdkDragDrop<LikutTaskDisplayWithAssignment[]>, agentID: string | null) {
    if (event.previousContainer === event.container && event.currentIndex === event.previousIndex)
      return;
    try {
      let body: LikutAssignmentUpdateLineNum[] = [];
      if (event.previousContainer === event.container) {
        moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      } else {
        const result = await this.changeTaskAgentLikut({
          TeudaNum: Object.keys(event.previousContainer.data[event.previousIndex].teudot),
          AssignTo: agentID,
        });
        if (!result) throw new Error('fetch failed');
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex
        );
        body = this.reorderTasksAccordingToContainerAndPrepareBodyLikut(event.previousContainer);
      }
      body = body.concat(this.reorderTasksAccordingToContainerAndPrepareBodyLikut(event.container));

      const result = await this.changeTasksLineNumLikut(body);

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

  async changeTaskAgent(
    body: TruckDistributionAssignmentUpdateAgent | TruckLoadingAssignmentUpdateAgent
  ) {
    const { AssignTo, DocNum } = body;

    return await new Promise<boolean>((resolve, reject) => {
      const callbacks = updateTaskCallbacks(resolve, reject);
      if (this.pageMode$.value === 'truck-distribution') {
        this._truckDistribution.assignKanbanTaskToAgent({ DocNum, AssignTo }).subscribe(callbacks);
      }
      if (this.pageMode$.value === 'truck-loading') {
        this._truckLoading.assignKanbanTaskToAgent({ DocNum, AssignTo }).subscribe(callbacks);
      }
    });
  }
  async changeTaskAgentLikut(body: LikutAssignmentUpdateAgent) {
    const { AssignTo, TeudaNum } = body;

    return await new Promise<boolean>((resolve, reject) => {
      const callbacks = updateTaskCallbacks(resolve, reject);

      this._likut.assignKanbanTaskToAgent({ TeudaNum, AssignTo }).subscribe(callbacks);
    });
  }

  async changeTaskToCancelled({ teudanum, remark }: { teudanum: string[]; remark?: string }) {
    return await new Promise<boolean>((resolve, reject) => {
      const callbacks = updateTaskCallbacks(resolve, reject);

      switch (this.pageMode$.value) {
        case 'likut':
          this._likut.cancelLikutTask(teudanum).subscribe(callbacks);
          break;
        case 'truck-distribution':
          this._truckDistribution
            .assignKanbanTaskCancelStatus({ DocNum: teudanum, remark })
            .subscribe(callbacks);
          break;
        default:
          break;
      }
    });
  }

  async changeTasksLineNum(
    body: (TruckDistributionAssignmentUpdateLineNum | TruckLoadingAssignmentUpdateLineNum)[]
  ) {
    return await new Promise<boolean>((resolve, reject) => {
      const callbacks = updateTaskCallbacks(resolve, reject);
      if (this.pageMode$.value === 'truck-distribution') {
        this._truckDistribution.assignKanbanTaskLineNum(body).subscribe(callbacks);
      }
      if (this.pageMode$.value === 'truck-loading') {
        this._truckLoading.assignKanbanTaskLineNum(body).subscribe(callbacks);
      }
    });
  }
  async changeTasksLineNumLikut(body: LikutAssignmentUpdateLineNum[]) {
    return await new Promise<boolean>((resolve, reject) => {
      const callbacks = updateTaskCallbacks(resolve, reject);

      this._likut.assignKanbanTaskLineNum(body).subscribe(callbacks);
    });
  }

  async handlePopupDateChange(data: {
    task: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment;
    newDate: string;
  }) {
    const body: (TruckDistributionAssignmentUpdateDate | TruckLoadingAssignmentUpdateDate)[] = [];
    switch (this.pageMode$.value) {
      case 'truck-distribution':
        for (const entry of Object.entries(data.task.teudot)) {
          body.push({
            DocNum: entry[0],
            PODDate: translateDateForSQLServer(data.newDate).toISOString(),
          });
        }
        break;
      case 'truck-loading':
        for (const entry of Object.entries(data.task.teudot)) {
          body.push({
            DocNum: entry[0],
            LoadDate: translateDateForSQLServer(data.newDate).toISOString(),
          });
        }
        break;

      default:
        break;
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

  async handlePopupAgentChange(data: {
    task: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment;
    newAgent: string | null;
  }) {
    const body: TruckDistributionAssignmentUpdateAgent | TruckLoadingAssignmentUpdateAgent = {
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

  async handlePopupTaskDeleteTrucks(data: {
    task: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment;
    newAgent: string | null;
  }) {
    const body: TruckDistributionAssignmentUpdateAgent | TruckLoadingAssignmentUpdateAgent = {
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

  async handlePopupAgentChangeLikut(data: {
    task: LikutTaskDisplayWithAssignment;
    newAgent: string | null;
  }) {
    const body: LikutAssignmentUpdateAgent = {
      AssignTo: data.newAgent,
      TeudaNum: Object.keys(data.task.teudot),
    };

    try {
      const result = await this.changeTaskAgentLikut(body);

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

  async handlePopupTaskDelete(data: {
    task:
      | LikutTaskDisplayWithAssignment
      | TruckDistributionTaskDisplayWithAssignment
      | TruckLoadingTaskDisplayWithAssignment;
  }) {
    const body: { teudanum: string[]; remark?: string } = {
      teudanum: Object.keys(data.task.teudot),
    };

    if ('remark' in data.task) body.remark = data.task.remark;

    try {
      const result = await this.changeTaskToCancelled(body);

      if (!result) {
        throw new Error('couldnt update delete task');
      }

      this.updateAllTasks();
      this.taskUpdateSuccessfullyAlert();
    } catch (error) {
      console.log(error);
      alert('תקלת תקשורת');
    }
  }

  async changeTaskDate(
    body: (TruckDistributionAssignmentUpdateDate | TruckLoadingAssignmentUpdateDate)[]
  ) {
    return await new Promise<boolean>((resolve, reject) => {
      const callbacks = updateTaskCallbacks(resolve, reject);
      const truckDistributionBody: TruckDistributionAssignmentUpdateDate[] = body.filter(
        (line): line is TruckDistributionAssignmentUpdateDate => 'PODDate' in line
      );
      const truckLoadingBody: TruckLoadingAssignmentUpdateDate[] = body.filter(
        (line): line is TruckLoadingAssignmentUpdateDate => 'LoadDate' in line
      );
      if (this.pageMode$.value === 'truck-distribution') {
        this._truckDistribution.assignKanbanTaskDate(truckDistributionBody).subscribe(callbacks);
      }
      if (this.pageMode$.value === 'truck-loading') {
        this._truckLoading.assignKanbanTaskDate(truckLoadingBody).subscribe(callbacks);
      }
    });
  }

  taskUpdateSuccessfullyAlert() {
    this._bottomPopup.show('משימות עודכנו', { action: 'הבנתי' });
  }

  reorderTasksAccordingToContainerAndPrepareBody(
    container: CdkDropList<
      (TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment)[]
    >
  ): (TruckDistributionAssignmentUpdateLineNum | TruckLoadingAssignmentUpdateLineNum)[] {
    const body: TruckDistributionAssignmentUpdateLineNum[] = [];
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
  reorderTasksAccordingToContainerAndPrepareBodyLikut(
    container: CdkDropList<LikutTaskDisplayWithAssignment[]>
  ): LikutAssignmentUpdateLineNum[] {
    const body: LikutAssignmentUpdateLineNum[] = [];
    for (const i in container.data) {
      const task = container.data[i];
      task.LineNum = +i + 1;
      const teudot = Object.entries(task.teudot);

      for (const teuda of teudot) {
        body.push({ LineNum: task.LineNum, TeudaNum: teuda[0] });
      }
    }

    return body;
  }

  toggleOpenTaskPopup(
    task:
      | TruckDistributionTaskDisplayWithAssignment
      | TruckLoadingTaskDisplayWithAssignment
      | LikutTaskDisplayWithAssignment
  ) {
    this.dialog.open(KanbanAssignmentPopupComponent, { data: task });
  }

  prepareData() {
    if (this.pageMode$.value === 'truck-loading') {
      this.form = this._fb.nonNullable.group(
        this.agents.loading.reduce(
          (prev, curr) => {
            if (curr.agentID) {
              prev[curr.agentID] = new FormControl<boolean>(true);
            }
            return prev;
          },
          {
            date: [new Date()],
            agentsArray: [<string[]>[]],
          }
        )
      );
      this.notAssignedLoading$ = combineLatest([
        this.allTruckLoadingTeudotDisplay$,
        this.form.controls.date.valueChanges.pipe(startWith(new Date())),
      ]).pipe(
        map(([tasks, selectedDate]) =>
          tasks.filter(
            (task) =>
              task.AssignTo === null &&
              Intl.DateTimeFormat('he-IL').format(new Date(task.LoadDate)) ===
                Intl.DateTimeFormat('he-IL').format(selectedDate)
          )
        )
      );

      this.agentsLoading$ = combineLatest([
        this.allTruckLoadingTeudotDisplay$,
        this.form.controls.date.valueChanges.pipe(startWith(new Date())),
      ]).pipe(
        map(([tasks, selectedDate]) => {
          tasks.sort((a, b) => a.LineNum - b.LineNum);
          return this.agents.loading.map((agent) => {
            return {
              ...agent,
              tasks: tasks.filter(
                (task) =>
                  task.AssignTo === agent.agentID &&
                  Intl.DateTimeFormat('he-IL').format(new Date(task.LoadDate)) ===
                    Intl.DateTimeFormat('he-IL').format(selectedDate)
              ),
            };
          });
        })
      );
    }
    if (this.pageMode$.value === 'likut') {
      this.form = this._fb.nonNullable.group(
        this.agents.likut.reduce(
          (prev, curr) => {
            if (curr.agentID) {
              prev[curr.agentID] = new FormControl<boolean>(true);
            }
            return prev;
          },
          {
            date: [new Date()],
            agentsArray: [<string[]>[]],
          }
        )
      );
      this.notAssignedLikut$ = this.allLikutTeudotDisplay$.pipe(
        map((tasks) => tasks.filter((task) => task.AssignedTo === null))
      );

      this.agentsLikut$ = this.allLikutTeudotDisplay$.pipe(
        map((tasks) => {
          tasks.sort((a, b) => a.LineNum - b.LineNum);
          return this.agents.likut.map((agent) => {
            return {
              ...agent,
              tasks: tasks.filter((task) => task.AssignedTo === agent.agentID),
            };
          });
        })
      );
    }

    const formValueChanges$ = this.form.valueChanges.pipe(startWith({})),
      distributionUsers$ = this._truckDistribution.usersForAssignment$.pipe(
        startWith([] as TruckDistributionUsers[])
      ),
      loadingUsers$ = this._truckLoading.usersForAssignment$.pipe(
        startWith([] as TruckLoadingUsers[])
      ),
      likutUsers$ = this._likut.usersForAssignment$.pipe(startWith([] as LikutKanbanUsers[]));

    const changes$ = [formValueChanges$, distributionUsers$, loadingUsers$, likutUsers$];

    const loopOptions: Parameters<typeof this.subsribeToChangesAndQueueScrollUpdates>[0][] = [
      { changes$, delayTime: 0, withDelay: false },
      { changes$, delayTime: 0 },
      { changes$, delayTime: 1000 },
    ];

    for (let i = 0; i < 3; i++) {
      this.subsribeToChangesAndQueueScrollUpdates(loopOptions[i]);
    }

    merge(distributionUsers$, loadingUsers$, likutUsers$)
      .pipe(takeUntil(this.destroy$))
      .subscribe((agents: (TruckDistributionUsers | TruckLoadingUsers | LikutUsers)[]) => {
        if (this.pageMode$.value === 'truck-distribution') {
          this.agents.distribution = getStartingAssignmentTasksArray(
            agents as TruckDistributionUsers[]
          );
        }
        if (this.pageMode$.value === 'truck-loading') {
          this.agents.loading = getStartingAssignmentTasksArray(agents as TruckLoadingUsers[]);
        }
        if (this.pageMode$.value === 'likut') {
          const agentsLikut = agents as LikutKanbanUsers[];
          this.agents.likut = agentsLikut.map((driver) => ({
            name: driver.UserName,
            agentID: driver.AgentID,
            tasks: [],
          }));
          for (const agent of agentsLikut) {
            if (agent.AgentID && !this.form.controls[agent.AgentID]) {
              //@ts-ignore
              this.form.addControl(agent.AgentID, new FormControl(true));
            }
          }
        }
        if (['truck-distribution', 'truck-loading'].includes(this.pageMode$.value)) {
          for (const agent of agents as TruckLoadingUsers[]) {
            if (agent.AgentID && !this.form.controls[agent.AgentID]) {
              //@ts-ignore
              this.form.addControl(agent.AgentID, new FormControl(true));
            }
          }
        }

        this.fillAgentsArrayFormControl();

        switch (this.pageMode$.value) {
          case 'truck-distribution':
            this.handleRefreshTruckDistributionSubjects();
            break;
          case 'truck-loading':
            this.handleRefreshTruckLoadingSubjects();
            break;
          case 'likut':
            this.handleRefreshLikutSubjects();
            break;

          default:
            break;
        }
      });

    this.updateAllTasks();
    this.setupPopupChangesSubscribers();
  }

  setupPopupChangesSubscribers() {
    merge(
      this._truckDistribution.taskAssignmentPopupDateChange,
      this._truckLoading.taskAssignmentPopupDateChange
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (newValue) => {
        try {
          await this.handlePopupDateChange(newValue);
        } catch (error) {
          console.error(error);
          alert('ישנה תקלת תקשורת, נסה שנית מאוחר יותר');
        }
      });

    merge(
      this._truckDistribution.taskAssignmentPopupAgentChange,
      this._truckLoading.taskAssignmentPopupAgentChange
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (newValue) => {
        try {
          await this.handlePopupAgentChange(newValue);
        } catch (error) {
          alert('ישנה תקלת תקשורת, נסה שנית מאוחר יותר');
          console.error(error);
        }
      });
    merge(this._likut.taskAssignmentPopupAgentChange)
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (newValue) => {
        try {
          await this.handlePopupAgentChangeLikut(newValue);
        } catch (error) {
          alert('ישנה תקלת תקשורת, נסה שנית מאוחר יותר');
          console.error(error);
        }
      });
    merge(
      this._likut.taskAssignmentPopupCancelTask,
      this._truckDistribution.taskAssignmentPopupCancelTask
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (newValue) => {
        try {
          await this.handlePopupTaskDelete({ task: newValue });
        } catch (error) {
          alert('ישנה תקלת תקשורת, נסה שנית מאוחר יותר');
          console.error(error);
        }
      });
  }

  updateAllTasks() {
    if (this.pageMode$.value === 'truck-distribution') {
      this._truckDistribution
        .getAllTruckDistributionTasksForMain('assignment')
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            if (typeof res === 'string') return;

            this.allTruckDistributionTeudot = res.recordset;

            this.buildData();
          },
          error: (err) => {
            console.error(err);
          },
        });
    }
    if (this.pageMode$.value === 'truck-loading') {
      this._truckLoading
        .getAllTruckLoadingTasksForMain('assignment')
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            if (typeof res === 'string') return;

            this.allTruckLoadingTeudot = res.recordset;

            this.buildData();
          },
          error: (err) => {
            console.error(err);
          },
        });
    }

    if (this.pageMode$.value === 'likut') {
      this._likut
        .getAllKanbanTasks()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            if (typeof res === 'string') return;

            this.allLikutTeudot = res.recordset;

            this.buildData();
          },
          error: (err) => {
            console.error(err);
          },
        });
    }
  }

  buildData() {
    this.buildAllTasksObject();

    setTimeout(() => {
      this.recalculateScrollEdges();
    }, 5000);
    setTimeout(() => {
      this.recalculateScrollEdges();
    }, 8000);

    switch (this.pageMode$.value) {
      case 'truck-distribution':
        this.handleRefreshTruckDistributionSubjects();
        break;
      case 'truck-loading':
        this.handleRefreshTruckLoadingSubjects();
        break;
      case 'likut':
        this.handleRefreshLikutSubjects();
        break;

      default:
        break;
    }
  }

  dateFilterFunction(date): boolean {
    return true;
  }

  openBottomSheet() {
    this.bottomSheet.open(KanbanAssignmentBottomSheetComponent);
  }

  buildAllTasksObject() {
    const onlyDocnumTruckDistribution = this._truckDistribution.parametersRecord.groupOnlyByDocNum;
    const onlyDocnumTruckLoading = this._truckLoading.parametersRecord.groupOnlyByDocNum;
    const onlyDocnumLikut = this._likut.groupOnlyByID;
    switch (this.pageMode$.value) {
      case 'truck-distribution':
        this.allTruckDistributionTeudotObject$.next(
          this.allTruckDistributionTeudot.reduce((p, c) => {
            const identifier = getTaskIdentifier({
              mode: 'truck-distribution',
              task: c,
              onlyDocnum: onlyDocnumTruckDistribution,
            });

            p[identifier] ||= {};
            p[identifier][c.DocNum] = c;

            return p;
          }, {})
        );
        break;
      case 'truck-loading':
        this.allTruckLoadingTeudotObject$.next(
          this.allTruckLoadingTeudot.reduce((p, c) => {
            const identifier = getTaskIdentifier({
              mode: 'truck-loading',
              task: c,
              onlyDocnum: onlyDocnumTruckLoading,
            });

            p[identifier] ||= {};
            p[identifier][c.DocNum] = c;

            return p;
          }, {})
        );
        break;

      case 'likut':
        this.allLikutTeudotObject$.next(
          this.allLikutTeudot.reduce((p, c) => {
            const identifier = getTaskIdentifier({
              mode: 'likut',
              task: c,
              onlyDocnum: onlyDocnumLikut,
            });

            p[identifier] ||= {};
            if (this._ss.CustomerInformation.LikutGroupOnlyByID === '2') {
              p[identifier][c.ID] = c;
            } else {
              p[identifier][c.TeudaNum] = c;
            }
            return p;
          }, {})
        );
        break;

      default:
        break;
    }
  }

  handleRefreshTruckDistributionSubjects() {
    const values = Object.entries(this.allTruckDistributionTeudotObject$.value).map(
      ([clientidWithComma, teudotObject]) => {
        const innerValues = Object.values(teudotObject),
          clientid = clientidWithComma.split(',')[0],
          clientName = innerValues[0].ClientName,
          status = innerValues[0].PODStatus,
          address =
            (innerValues[0].Address &&
              innerValues[0].City &&
              innerValues[0].Address + ', ' + innerValues[0].City) ||
            innerValues[0].Address ||
            innerValues[0].City ||
            '',
          totalTeudot = innerValues.length,
          totalLines = innerValues.reduce((p, c) => p + +c.RowsNum, 0),
          taskID = getTaskIdentifier({ mode: 'truck-distribution', task: innerValues[0] }),
          PODDate = translateDateForWebISO(innerValues[0].PODDate).toISOString(),
          groupB = TEUDA_GROUP_B.includes(innerValues[0].TeudaType),
          groupC = TEUDA_GROUP_C.includes(innerValues[0].TeudaType),
          colorForBackground = innerValues[0].Color;

        const { LineNum, OpenedBy, AssignTo } = innerValues[0];

        const finalValues: TruckDistributionTaskDisplayWithAssignment = {
          ExtraSum: innerValues[0].ExtraSum,
          clientid,
          teudot: teudotObject,
          clientName,
          status,
          address,
          taskID,
          groupB,
          groupC,
          colorForBackground,
          AssignTo,
          PODDate,
          LineNum,
          totalTeudot,
          OpenedBy,
          totalLines,
        };

        for (const num of [1, 2, 3, 4, 5]) {
          if (innerValues[0][`Extra${num}`])
            finalValues[`Extra${num}`] = innerValues[0][`Extra${num}`];
        }

        return finalValues;
      }
    );

    values.sort((a, b) => a.LineNum - b.LineNum);
    if (!values.length) return;
    console.log(values[0]);

    this.allTruckDistributionTeudotDisplay$.next(values);
    console.log(this.allTruckDistributionTeudotDisplay$.value);
    return;
  }
  handleRefreshTruckLoadingSubjects() {
    const values = Object.entries(this.allTruckLoadingTeudotObject$.value).map(
      ([clientidWithComma, teudotObject]) => {
        const innerValues = Object.values(teudotObject),
          clientid = clientidWithComma.split(',')[0],
          clientName = innerValues[0].ClientName,
          status = innerValues[0].LoadingStatus,
          address =
            (innerValues[0].Address &&
              innerValues[0].City &&
              innerValues[0].Address + ', ' + innerValues[0].City) ||
            innerValues[0].Address ||
            innerValues[0].City ||
            '',
          totalTeudot = innerValues.length,
          totalRow = innerValues.reduce((p, c) => p + +c.RowsNum, 0),
          LoadDate = translateDateForWebISO(innerValues[0].LoadDate).toISOString(),
          groupB = TEUDA_GROUP_B.includes(innerValues[0].TeudaType),
          groupC = TEUDA_GROUP_C.includes(innerValues[0].TeudaType),
          colorForBackground = innerValues[0].Color;

        const { LineNum, OpenedBy, AssignTo } = innerValues[0];

        const finalValues: TruckLoadingTaskDisplayWithAssignment = {
          clientid,
          teudot: teudotObject,
          clientName,
          status,
          address,
          groupB,
          groupC,
          colorForBackground,
          AssignTo,
          LoadDate,
          LineNum,
          totalTeudot,
          OpenedBy,
          totalRow,
        };

        for (const num of [1, 2, 3, 4, 5]) {
          if (innerValues[0][`Extra${num}`])
            finalValues[`Extra${num}`] = innerValues[0][`Extra${num}`];
        }

        return finalValues;
      }
    );

    values.sort((a, b) => a.LineNum - b.LineNum);
    this.allTruckLoadingTeudotDisplay$.next(values);
    console.log(this.allTruckLoadingTeudotDisplay$.value);
    return;
  }
  handleRefreshLikutSubjects() {
    const values = Object.entries(this.allLikutTeudotObject$.value).map(
      ([clientidWithComma, teudotObject]) => {
        const innerValues = Object.values(teudotObject),
          clientid = clientidWithComma.split(',')[0],
          clientName = innerValues[0].Client_Name,
          status = innerValues[0].LikutStatus,
          address =
            (innerValues[0].Address &&
              innerValues[0].City &&
              innerValues[0].Address + ', ' + innerValues[0].City) ||
            innerValues[0].Address ||
            innerValues[0].City ||
            '',
          totalTeudot = innerValues.length,
          quantitiesMatch = innerValues[0].QuantitiesMatch,
          totalRow = innerValues.reduce((p, c) => p + +c.TotalLines, 0),
          LikutExtra1 = innerValues[0].LikutExtra1,
          LikutExtra2 = innerValues[0].LikutExtra2,
          LikutExtra3 = innerValues[0].LikutExtra3,
          LikutDate = translateDateForWebISO(innerValues[0].LikutDate).toISOString();
        const { LineNum, OpenedBy, AssignedTo } = innerValues[0];
        const finalValues: LikutTaskDisplayWithAssignment = {
          clientid,
          teudot: teudotObject,
          clientName,
          status,
          address,
          city: address,
          AssignedTo,
          LikutDate,
          LineNum,
          totalTeudot,
          OpenedBy,
          quantitiesMatch,
          totalRow,
        };
        if (LikutExtra1) finalValues.LikutExtra1 = LikutExtra1;
        if (LikutExtra2) finalValues.LikutExtra2 = LikutExtra2;
        if (LikutExtra3) finalValues.LikutExtra3 = LikutExtra3;

        return finalValues;
      }
    );
    values.sort((a, b) => a.LineNum - b.LineNum);
    this.allLikutTeudotDisplay$.next(values);
    return;
  }

  handleToggleAllAgents() {
    switch (this.agentsCheckboxContainerMode$.value) {
      case 'multiselect':
        const enableOrDisable = this.form.controls.agentsArray.value.length === 0;
        if (enableOrDisable) {
          this.form.controls.agentsArray.setValue(
            this.resolveAgentsArr().map((agent) => agent.agentID)
          );
        } else {
          this.form.controls.agentsArray.setValue([]);
        }
        break;
      case 'wrap':
        const agentsFormControls = Object.entries(this.form.controls).filter(
          (control): control is [string, FormControl<boolean>] =>
            control[0] !== 'date' && control[0] !== 'agentsArray'
        );
        const enableOrDisableWrap = agentsFormControls.some(
          ([key, value]) => value.value === false
        );

        for (const [key, control] of agentsFormControls) {
          control.setValue(enableOrDisableWrap);
        }

        break;

      default:
        break;
    }
  }

  fillAgentsArrayFormControl() {
    if (this.agentsCheckboxContainerMode$.value === 'multiselect') {
      this.form.controls.agentsArray.setValue(
        this.resolveAgentsArr().map((agent) => agent.agentID)
      );
    }
  }

  resolveAgentsArr() {
    switch (this.pageMode$.value) {
      case 'truck-distribution':
        return this.agents.distribution;

      case 'truck-loading':
        return this.agents.loading;
      case 'likut':
        return this.agents.likut;

      default:
        return [];
    }
  }

  openNewTaskDialog() {
    const dialogRef = this.dialog.open(KanbanAssignmentNewTaskPopupComponent, {
      autoFocus: 'first-header',
      width: 'min(900px, 90vw)',
    });

    dialogRef
      .afterClosed()
      .pipe(
        filter((res) => !!res),
        take(1),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        console.log('new task/s added');
        this.updateAllTasks();
      });
  }

  resolvePageMode() {
    let path: SubAppModes;
    if (location.pathname.includes('truck-loading')) path = 'truck-loading';
    if (location.pathname.includes('truck-distribution')) path = 'truck-distribution';
    if (location.pathname.includes('likut')) path = 'likut';
    this.pageMode$.next(path);
  }

  handleUpdateUsers() {
    switch (this.pageMode$.value) {
      case 'truck-distribution':
        this._truckDistribution.updateDistributionUsers();
        this._truckDistribution.updateDistributionUsersForAssignment();
        break;
      case 'truck-loading':
        this._truckLoading.updateLoadingUsers();
        this._truckLoading.updateLoadingUsersForAssignment();
        break;
      case 'likut':
        this._likut.updateLikutUsersForAssignment();
        break;

      default:
        break;
    }
  }

  isLikutMainSQL(
    task: TruckDistributionMainSQL | TruckLoadingMainSQL | LikutMainSQL
  ): task is LikutMainSQL {
    return 'Client_Name' in task;
  }

  private subsribeToChangesAndQueueScrollUpdates(input: {
    changes$: Array<Observable<any>>;
    withDelay?: boolean;
    delayTime: number;
  }) {
    const { changes$, delayTime } = input;
    const withDelay = input.withDelay ?? true;

    if (withDelay) {
      combineLatest(changes$)
        .pipe(delay(delayTime), takeUntil(this.destroy$))
        .subscribe(() => {
          this.recalculateScrollEdges();
        });
      return;
    }

    combineLatest(changes$)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.recalculateScrollEdges();
      });
  }
}

function updateTaskCallbacks(
  resolve: (value: boolean | PromiseLike<boolean>) => void,
  reject: () => void
) {
  return {
    next: (res) => {
      if (typeof res === 'string') {
        console.log(res);
        return reject();
      }
      resolve(true);
    },
    error: (err) => {
      console.log(err);
      reject();
    },
  };
}
function getStartingAssignmentTasksArray<T>(array: Array<AssignmentUsers>): AgentWithTasks<T>[] {
  console.log(array.map((agent) => ({ name: agent.UserName, agentID: agent.AgentID, tasks: [] })));
  return array.map((agent) => ({ name: agent.UserName, agentID: agent.AgentID, tasks: [] }));
}
