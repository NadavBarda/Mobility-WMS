import { Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { ClientService } from '@services/client.service';
import {
  Subject,
  BehaviorSubject,
  fromEvent,
  takeUntil,
  map,
  Observable,
  combineLatest,
  startWith,
  shareReplay,
  switchMap,
  of,
  delay,
  firstValueFrom,
} from 'rxjs';
import {
  LikutConcentratedLine,
  LikutMainSQL,
  LikutStatus,
  LikutSubSQL,
  LikutUsers,
} from 'src/app/Interfaces/likut';
import { AllClients } from 'src/app/Interfaces/SQL-morning-responses';
import {
  TruckDistributionManageReturnResponse,
  TruckDistributionNotFulfilled,
  TruckDistributionPODSupplied,
  TruckDistributionSubSQL,
} from 'src/app/Interfaces/truck-distribution';
import {
  TruckLoadingAssignmentTable,
  TruckLoadingMainSQL,
  TruckLoadingUsers,
} from 'src/app/Interfaces/truck-loading';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { LikutService } from 'src/app/services/likut.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { UtilService } from 'src/app/services/util.service';
import {
  genericSearchingFunction,
  genericSearchingFunctionWithoutNullChecks,
} from 'src/app/Utility/functions';
import { environment } from 'src/environments/environment';

import { StorageService } from 'src/app/services/storage.service';
import { AlertService } from 'src/app/services/alert.service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { KanbanDeleteAssignmentPopupComponent } from '@components/kanban-assignment/kanban-assignment-popup/kanban-delete-assignment-popup/kanban-delete-assignment-popup.component';
import { ChangeAgentPopupComponent } from './change-agent-popup/change-agent-popup.component';
import { UserActivityService } from 'src/app/shared/services/user-activity.service';

type LikutDisplayNewRoute = {
  teudot: string[];
  TeudaNum: string;
  Client_Name: string;
  Client_Id: string;
  User_Name: string;
  LikutDate: string;
  LikutStatus: LikutStatus;
  TotalLines: number;
  areAllQuantitiesCollected: boolean;
  TeudaCreateDate: string;
  TeudaSupplyDate: string;
  TuedaErpDocNum?: string;
  AreaName?: string;
  Color?: string;
  ID?: string;
};

type NewStatusFromNull = 'activate' | 'cancel';

@Component({
  selector: 'app-likut-reports',
  templateUrl: './likut-reports.component.html',
  styleUrls: ['./likut-reports.component.scss'],
})
export class LikutReportsComponent implements OnInit, OnDestroy {
  _ss = inject(StoreService);
  _likut = inject(LikutService);
  _truckLoading = inject(TruckLoadingService);
  _text = inject(TextService);
  _util = inject(UtilService);
  _truckDistribution = inject(TruckDistributionService);

  private router = inject(Router);
  private fb = inject(FormBuilder);
  private _loading = inject(LoadingService);
  private _bottomPopup = inject(BottomPopupService);
  private _storage = inject(StorageService);
  private _alert = inject(AlertService);
  private http = inject(HttpClient);
  private dialog = inject(MatDialog);
  private _userActivity = inject(UserActivityService);
  private clientService = inject(ClientService);

  currentUrl: string = '';

  constructor() {}

  minDate = new Date();

  form = this.fb.nonNullable.group({
    FromDate: ['', Validators.required],
    ToDate: ['', [Validators.required, Validators.min(this.minDate.getTime())]],
    Agent: [<string[]>[]],
    Status: [<string[]>[]],
    areas: [<string[]>[]],
    ClientSearch: [''],
    filterColumn: [<string[]>[]],
    filterColumn2: [<string[]>[]],
  });

  agentsToFilter = [];
  statusesToFilter = [];
  areasToFilter = [];

  agentsToAssign: LikutUsers[] = [];

  Admin;

  windowWidth: number;
  history = history;

  showFilterPopup = false;

  destroy$: Subject<void> = new Subject();

  AllClients: Record<string, { Client_Name: string; Client_Id: string }> = {};
  AllClientsFull$ = new BehaviorSubject<AllClients[]>([]);

  isLikut = location.pathname.includes('likut');
  isTruckLoading = location.pathname.includes('truck-loading');
  isTruckDistribution = location.pathname.includes('truck-distribution');

  AllProducts;
  isManageSpecificStatuses = location.pathname.includes('-part');
  isAssignmentOfLikut = location.pathname.includes('-assignment');
  isNotFulfilled = location.pathname.includes('-not-fulfilled');
  isNoStatus = location.pathname.includes('-no-status');
  isPODSupplied = location.pathname.includes('-supplied');
  isConcentratedReport = location.pathname.includes('concentrated-quantities');
  isManagePODReturns = location.pathname.includes('manage-returns');
  isOnlyManage =
    !this.isManageSpecificStatuses &&
    !this.isAssignmentOfLikut &&
    !this.isNotFulfilled &&
    !this.isNoStatus &&
    !this.isPODSupplied;

  pageMode$ = new BehaviorSubject<'' | 'manage-returns' | 'assignment'>('');

  isOnlyAgent$ = new BehaviorSubject(false);

  allTeudotNewRoutes: LikutMainSQL[] = [];
  allTeudotNewRoutesObject$: BehaviorSubject<Record<string, LikutMainSQL[]>> = new BehaviorSubject(
    {}
  );
  teudotDisplayNewRoute$: BehaviorSubject<LikutDisplayNewRoute[]> = new BehaviorSubject([]);
  teudotItemsDisplayNewRoute$: BehaviorSubject<LikutConcentratedLine[]> = new BehaviorSubject([]);
  teudotItemsDisplayNewRouteShown$ = combineLatest([
    this.teudotItemsDisplayNewRoute$,
    this.form.controls.ClientSearch.valueChanges.pipe(startWith('')),
    this.form.controls.filterColumn.valueChanges.pipe(startWith([])),
    this.form.controls.filterColumn2.valueChanges.pipe(startWith([])),
  ]).pipe(
    map(
      ([tasks, inputValue, filters, filters2]: [
        LikutConcentratedLine[],
        string,
        string[],
        string[]
      ]) => {
        if (filters.length) {
          tasks = tasks.filter((task) => task.Filter && filters.includes(String(task.Filter)));
        }

        if (filters2.length) {
          tasks = tasks.filter((task) => task.filter2 && filters2.includes(String(task.filter2)));
        }

        const grouped = Object.values(
          tasks.reduce((acc, task) => {
            acc[task.ProductId] ||= { ...task, TeudaQuantity: 0 };
            acc[task.ProductId].TeudaQuantity += +task.TeudaQuantity;

            return acc;
          }, {} as Record<string, LikutConcentratedLine>)
        );
        return genericSearchingFunctionWithoutNullChecks(
          inputValue,
          grouped,
          ['ProductId', 'ProductName', 'Barcode'],
          400
        );
      }
    ),
    shareReplay(1)
  );

  filterPrintDisplay$ = this.form.controls.filterColumn.valueChanges.pipe(
    startWith([]),
    map((filters) => {
      return `סינון: ${filters.length ? filters.join(' , ') : 'ללא'}.`;
    }),
    shareReplay(1)
  );

  truckLoadingAllAssignments$: BehaviorSubject<TruckLoadingAssignmentTable[]> = new BehaviorSubject(
    []
  );
  truckLoadingAllUsers$: BehaviorSubject<TruckLoadingUsers[]> = new BehaviorSubject([]);

  truckDistributionAllTasks$: BehaviorSubject<TruckDistributionNotFulfilled[]> =
    new BehaviorSubject([]);
  truckDistributionTasksShown$ = combineLatest([
    this.truckDistributionAllTasks$,
    this.form.controls.ClientSearch.valueChanges.pipe(startWith('')),
    this.isOnlyAgent$,
  ]).pipe(
    map(([tasks, inputValue, isOnlyAgent]) => {
      if (isOnlyAgent) {
        tasks = tasks.filter((task) => task.AssignTo === this._ss.AgentIdConnected);
      }
      return genericSearchingFunctionWithoutNullChecks(
        inputValue,
        tasks,
        ['ClientName', 'DocNum', 'ClientID', 'AssignTo'],
        600
      );
    })
  );
  truckDistributionSuppliedTasks$: BehaviorSubject<TruckDistributionPODSupplied[]> =
    new BehaviorSubject([]);
  truckDistributionSuppliedTasksShown$ = combineLatest([
    this.truckDistributionSuppliedTasks$,
    this.form.controls.ClientSearch.valueChanges.pipe(startWith('')),
  ]).pipe(
    map(
      ([tasks, inputValue]: [
        (TruckDistributionPODSupplied & { CompanyName: string })[],
        string
      ]) => {
        return genericSearchingFunction(
          inputValue,
          tasks,
          ['ClientName', 'DocNum', 'DocTypeName', 'AssignTo'],
          600
        );
      }
    )
  );
  truckDistributionManagedReturns$: BehaviorSubject<TruckDistributionManageReturnResponse[]> =
    new BehaviorSubject([]);
  truckDistributionManagedReturnsDisplay$ = combineLatest([
    this.truckDistributionManagedReturns$,
    this.form.controls.ClientSearch.valueChanges.pipe(startWith('')),
  ]).pipe(
    map(([tasks, inputValue]: [TruckDistributionManageReturnResponse[], string]) => {
      return genericSearchingFunctionWithoutNullChecks(
        inputValue,
        tasks,
        ['ClientName', 'DocNum', 'DocTypeName', 'Nahag', 'ClientID'],
        600
      );
    }),
    map((tasks) =>
      Object.values(
        tasks.reduce((acc, task) => {
          acc[task.DocNum] ||= { ...task, lines: [] };
          acc[task.DocNum].lines.push(task);
          return acc;
        }, {} as Record<string, TruckDistributionManageReturnResponse & { lines: TruckDistributionManageReturnResponse[] }>)
      )
    )
  );

  scrollY = 0;

  tableHeight: string | number = '';

  openedLikutNewRoute$ = new BehaviorSubject<{ main: LikutMainSQL; sub: LikutSubSQL[] }>(undefined);
  openedTruckLoading$: BehaviorSubject<TruckLoadingMainSQL[]> = new BehaviorSubject([]);
  openedTruckDistrbution$: BehaviorSubject<{
    main: TruckDistributionPODSupplied;
    sub: TruckDistributionSubSQL[];
  }> = new BehaviorSubject(undefined);
  openedTruckDistributionManageReturns$: BehaviorSubject<TruckDistributionManageReturnResponse[]> =
    new BehaviorSubject([]);
  isLikutViewPopupOpenNewRoutes$ = this.openedLikutNewRoute$.pipe(map((value) => value));
  isTruckLoadingPopupOpen$ = this.openedTruckLoading$.pipe(map((value) => value.length));
  isTruckDistributionPopupOpen$ = this.openedTruckDistrbution$.pipe(map((value) => !!value));
  isTruckDistributionManageReturnsPopupOpen$ = this.openedTruckDistributionManageReturns$.pipe(
    map((value) => value.length)
  );

  isChangeStatusesPopupConfirmationOpen$ = new BehaviorSubject(false);
  popupMode$ = new BehaviorSubject<NewStatusFromNull>('activate');

  checkboxState: { [teudaNum: string]: boolean } = {};

  showQuantity =
    this._ss.CustomerInformation.LikutType === '0' ||
    this._ss.CustomerInformation.LikutType === '1';
  showPackQuantity =
    this._ss.CustomerInformation.LikutType === '0' ||
    this._ss.CustomerInformation.LikutType === '2';
  showLikutExtra1 = this._ss.CustomerInformation.LikutRemarkExtra1 === '1';

  teudaNumsToChangeStatus: string[] = [];

  PODSuppliedHasCompany = false;

  title = this._text.store.manageTaskReportTitle;

  shouldShowAreaColumnInNoStatus = false;
  @ViewChild('teudotTableNames') rightSideOfPopup: ElementRef<HTMLTableCellElement>;
  @ViewChild('areaMatSelect') areaMatSelect: MatSelect;

  shouldShowPDFPopup$ = new BehaviorSubject(false);
  pdfSRC$ = new BehaviorSubject('');
  currentPage$ = new BehaviorSubject(1);

  totalShown$ = combineLatest([
    this.teudotDisplayNewRoute$,
    this.truckDistributionManagedReturnsDisplay$,
    this.truckLoadingAllAssignments$,
    this.truckDistributionTasksShown$,
    this.truckDistributionSuppliedTasksShown$,
    this.teudotItemsDisplayNewRouteShown$,
  ]).pipe(map((arrays) => arrays.reduce((acc, curr) => acc + curr?.length || 0, 0)));

  shouldShowExternalPrintButton$ = new BehaviorSubject(false);

  async ngOnInit() {
    if (localStorage.getItem('Admin') !== null) {
      this.Admin = localStorage.getItem('Admin');
      console.log(this.Admin);
    }

    this.currentUrl = this.router.url;

    this.checkIfHasPrintingEndpoint();

    this._ss.OneClientInfoDebt = null;

    if (location.pathname.includes('only-agent')) {
      this.isOnlyAgent$.next(true);
    }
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

    this.windowWidth = window.innerWidth;

    if (this._ss.isLocalhost) {
      fromEvent(window, 'resize')
        .pipe(takeUntil(this.destroy$))
        .subscribe((evt: any) => {
          this.windowWidth = evt.currentTarget.innerWidth;
        });
    }

    this.handleSetPageMode();
    this.handleTitle();
    this.overrideTableHeaders();
    window.scrollTo(0, 0);

    this.initiaiteSubscriptions();

    await this.updateTasks();

    this._userActivity
      .onIdle()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        console.log('user is idle');

        this.updateTasks();
      });

    this.form.controls.FromDate.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((val) => {
      this.form.controls.ToDate.reset();

      this.minDate = new Date(val);
    });

    setTimeout(() => {
      const [header, filterRow] = document.querySelectorAll('header, .filter-row');

      let height = header.getBoundingClientRect().height;

      if (filterRow) {
        height += filterRow.getBoundingClientRect().height;
      }

      // zoom: 1.2
      if (this.windowWidth > 767 && this.windowWidth < 1099) {
        height *= 2.2;
      }
      this.tableHeight = height + 'px';
    }, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.body.classList.remove('no-scroll');
    this._loading.changeLoadingStatuses({ isLoading: false });
  }

  checkIfHasPrintingEndpoint() {
    const params = new HttpParams({ fromObject: { checkIfExistsInIndex: true } });
    this.http
      .post(
        `${this._ss.CustomerInformation.CustServer}/mobil/dynamic-printable-report/create-and-print`,
        {},
        { params }
      )
      .subscribe({
        next: (res) => {
          this.shouldShowExternalPrintButton$.next(true);
        },
        error: () => {
          this.shouldShowExternalPrintButton$.next(false);
        },
      });
  }

  shouldClientCardPopupShow = false;

  toggleClientCardPopup(clientID?: string) {
    if (!clientID) {
      this._ss.OneClientInfoDebt = null;
      this.shouldClientCardPopupShow = false;
      document.body.classList.remove('no-scroll');
      return;
    }
    this.scrollY = window.scrollY;
    const client = this.AllClientsFull$.value.find((ac) => ac.ClientId == clientID);
    if (client) {
      document.body.classList.add('no-scroll');
      this.shouldClientCardPopupShow = true;
      this._ss.OneClientInfo = client;
      setTimeout(() => {
        window.scrollTo({ top: this.scrollY });
      }, 0);
    }
  }

  handleChangeLikutPopup(stateToChange: 'open' | 'close') {
    if (stateToChange === 'open') {
      document.body.classList.add('no-scroll');

      setTimeout(() => {
        this.rightSideOfPopup.nativeElement.scrollIntoView();
      }, 0);
    }
    if (stateToChange === 'close') {
      this.openedTruckLoading$.next([]);
      this.openedLikutNewRoute$.next(undefined);
      this.openedTruckDistrbution$.next(undefined);
      this.openedTruckDistributionManageReturns$.next([]);
      document.body.classList.remove('no-scroll');
    }
  }

  handleGetLikutDetails(task: LikutDisplayNewRoute) {
    const isNotFulfilled = this.currentUrl.includes('manage-not-fulfilled');

    let teudanumArray = [task.TeudaNum];
    if (this._ss.CustomerInformation.LikutGroupOnlyByID === '2') {
      teudanumArray = [task.ID];
    }
    const callbacks = {
      next: (res) => {
        if (typeof res === 'string') {
          alert(this._text.store.taskConnectionError);
          this.router.navigate(['home'], { replaceUrl: true });
          return;
        }

        this.openedLikutNewRoute$.next({
          sub: res.recordset,
          main: this.allTeudotNewRoutesObject$.value[task.TeudaNum][0],
        });
        document.body.classList.add('no-scroll');

        setTimeout(() => {
          this.rightSideOfPopup.nativeElement.scrollIntoView();
        }, 0);
      },
      error: () => {
        if (this.currentUrl.includes('manage-not-fulfilled')) {
          alert(this._text.store.taskConnectionError);
          this.router.navigate(['home'], { replaceUrl: true });
        }
        alert(this._text.store.taskConnectionError);
        this.router.navigate(['home'], { replaceUrl: true });
      },
    };
    if (this.isOnlyManage) {
      this.pipeADestroyer(this._ss.getLikutByTeudaNumSubHistory(teudanumArray)).subscribe(
        callbacks
      );
      return;
    }

    if (isNotFulfilled) {
      this.pipeADestroyer(this._ss.getLikutNotFulfilledByTeudaNumSub(teudanumArray)).subscribe({
        next: (res) => {
          if (typeof res === 'string') {
            this.pipeADestroyer(this._ss.getLikutByTeudaNumSub(teudanumArray)).subscribe(callbacks);
            return;
          }
          callbacks.next(res);
        },
        error: () => {
          this.pipeADestroyer(this._ss.getLikutByTeudaNumSub(teudanumArray)).subscribe(callbacks);
        },
      });
      return;
    }

    this.pipeADestroyer(this._ss.getLikutByTeudaNumSub(teudanumArray)).subscribe(callbacks);
  }

  handleGetTruckDistributionDetails(task: TruckDistributionPODSupplied) {
    this.pipeADestroyer(
      this._truckDistribution.getTruckDistributionPODSuppliedTaskForReport(task.DocNum)
    ).subscribe({
      next: (res) => {
        if (typeof res === 'string') {
          alert(this._text.store.taskConnectionError);
          this.router.navigate(['home'], { replaceUrl: true });
          return;
        }

        this.openedTruckDistrbution$.next({ main: task, sub: res.recordset });
        document.body.classList.add('no-scroll');
        setTimeout(() => {
          this.rightSideOfPopup.nativeElement.scrollIntoView();
        }, 0);
      },
      error: () => {
        alert(this._text.store.taskConnectionError);
        this.router.navigate(['home'], { replaceUrl: true });
      },
    });
  }

  handleOpenPopupManageReturns(task: TruckDistributionManageReturnResponse[]) {
    this.openedTruckDistributionManageReturns$.next(task);
    document.body.classList.add('no-scroll');
    setTimeout(() => {
      this.rightSideOfPopup.nativeElement?.scrollIntoView();
    }, 0);
  }

  handleGetTruckLoadingWaveDetails(wave: string) {
    this.pipeADestroyer(
      this._truckLoading.getAllTruckLoadingTasksForMain('assignment', wave)
    ).subscribe({
      next: (res) => {
        if (typeof res === 'string') {
          alert(this._text.store.taskConnectionError);
          this.router.navigate(['home'], { replaceUrl: true });
          return;
        }

        this.openedTruckLoading$.next(res.recordset);
        document.body.classList.add('no-scroll');

        setTimeout(() => {
          this.rightSideOfPopup.nativeElement.scrollIntoView();
        }, 0);
      },
      error: () => {
        alert(this._text.store.taskConnectionError);
        this.router.navigate(['home'], { replaceUrl: true });
      },
    });
  }

  dateInvalid = false;

  handleDateChange(val) {
    if (val == 'from') {
      this.dateInvalid = this.form.controls.FromDate.invalid || this.form.controls.ToDate.invalid;
      console.log({
        dateInvalid: this.dateInvalid,
        from: this.form.controls.FromDate.invalid,
        to: this.form.controls.ToDate.invalid,
      });
    } else {
      if (
        !this.form.controls.FromDate.value ||
        new Date(this.form.controls.FromDate.value).getTime() >
          new Date(this.form.controls.ToDate.value).getTime()
      ) {
        const msg = !this.form.controls.FromDate.value
          ? "ערך 'מתאריך' אינו תקין"
          : "ערך 'עד תאריך' אינו יכול להיות קטן מערך 'מתאריך'";
        alert(msg);
        this.dateInvalid = true;
        this.form.controls.ToDate.reset();
      } else {
        this.dateInvalid = false;
      }
    }
  }

  handleAdvancedSearch() {
    this.refreshSubjectNewLikutRoutes('teudotDisplay');
    this.showFilterPopup = false;
  }

  Restart() {
    window.location.reload();
  }

  checkAllOrders() {
    const checkboxes = [...document.querySelectorAll('input[type=checkbox]')] as HTMLInputElement[];

    for (const chkbx of checkboxes) {
      chkbx.click();
    }
  }

  async updateTasks() {
    this._ss.closeMenu();
    this._loading.changeLoadingStatuses({ newMessage: `${this._text.store.updatingTasks}...` });

    if (this.isManagePODReturns) {
      await this.getAllClients();
      await this.getAllPODReturns();
      this.finishUpdate();
      return;
    }

    if (this.isAssignmentOfLikut) {
      this.overrideTableHeaders('assignment');
      await this.getAllUnassigned();

      if (this.isTruckLoading) {
        await this.getTruckUsers();
      } else {
        await this.getMelaketUsers();
      }
      this.finishUpdate();
      return;
    }

    if (this.isNotFulfilled) {
      await this.getAllNotFulfilled();
      this.finishUpdate();
      return;
    }

    if (this.isNoStatus) {
      this.overrideTableHeaders('no-status');
      await this.getAllNoStatus();
      this.finishUpdate();
      return;
    }

    if (this.isManageSpecificStatuses) {
      await this.getAllAfterCheckerChecked();
      this.overrideTableHeaders('part');
      this.finishUpdate();
      return;
    }

    if (this.isConcentratedReport) {
      await this.getAllConcentratedReport();
      this.overrideTableHeaders('concentrated');
      this.finishUpdate();
      return;
    }

    if (this.isPODSupplied) {
      await this.getAllPODSupplied();
      this.finishUpdate();
      return;
    }

    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.getAllForLikutReport('all-history'))
      );
      if (typeof res !== 'string') {
        this.allTeudotNewRoutes = res.recordset;
        this.agentsToFilter = [
          ...new Set(this.allTeudotNewRoutes.map((teuda) => teuda.MelaketName)),
        ];
        this.statusesToFilter = [
          ...new Set(this.allTeudotNewRoutes.map((teuda) => teuda.LikutStatus)),
        ];
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }

    this.finishUpdate();
  }

  private finishUpdate() {
    this.buildAllTeudotObject('likutNewRoutes');
    this.refreshSubjectNewLikutRoutes('teudotDisplay');
    this.refreshSubjectNewLikutRoutes('totalLikut');
  }

  async getTruckUsers() {
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._truckLoading.getAllTruckLoadingUsers())
      );
      if (typeof res !== 'string') {
        this.truckLoadingAllUsers$.next(res.recordset);
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllUnassigned() {
    if (this.isTruckLoading) {
      try {
        const res = await firstValueFrom(
          this.pipeADestroyer(this._truckLoading.getTruckAssignment())
        );
        if (typeof res !== 'string') {
          this.truckLoadingAllAssignments$.next(res.recordset);
        }
      } catch (error) {
        alert(this._text.store.taskConnectionError);
        this.router.navigate(['home'], { replaceUrl: true });
      }
      return;
    }

    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.getAllForLikutReport('unassigned'))
      );
      if (typeof res !== 'string') {
        this.allTeudotNewRoutes = res.recordset;
        this.determineIfShouldShowAreaColumn();
        this.buildAllTeudotObject('likutNewRoutes');
        this.refreshSubjectNewLikutRoutes('teudotDisplay');
        this.refreshSubjectNewLikutRoutes('totalLikut');
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllPODReturns() {
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._truckDistribution.getAllReturns())
      );
      if (typeof res !== 'string') {
        this.truckDistributionManagedReturns$.next(res.recordset);
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllClients() {
    const clients = await firstValueFrom(this.clientService.getAllClientsFromDB());
    if (!clients) {
      alert('אנא עדכן נתונים');
      this.router.navigate(['home']);
      return;
    }
    this.AllClientsFull$.next(clients);

    // if (!this._storage.getAndParseFromStorage('AllClients', { onlyCheckIfExist: true })) {
    //   alert('אנא עדכן נתונים');
    //   this.router.navigate(['home']);
    //   return;
    // }
    // this.AllClientsFull$.next(JSON.parse(decompress(localStorage.getItem('AllClients'))));
  }

  async getAllNotFulfilled() {
    if (this.isTruckDistribution) {
      try {
        const res = await firstValueFrom(
          this.pipeADestroyer(this._truckDistribution.getTruckDistributionTasksNotFulfilled())
        );
        if (typeof res !== 'string') {
          this.truckDistributionAllTasks$.next(
            res.recordset.map((task) => ({ ...task, DocTypeName: task.DocTypeName || '' }))
          );
        }
      } catch (error) {
        alert(this._text.store.taskConnectionError);
        this.router.navigate(['home'], { replaceUrl: true });
      }
      return;
    }

    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.getAllForLikutReport('not-fulfilled'))
      );
      if (typeof res !== 'string') {
        this.allTeudotNewRoutes = res.recordset;
        this.buildAllTeudotObject('likutNewRoutes');
        this.refreshSubjectNewLikutRoutes('teudotDisplay');
        this.refreshSubjectNewLikutRoutes('totalLikut');
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllNoStatus() {
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.getAllForLikutReport('no-status'))
      );
      if (typeof res !== 'string') {
        this.allTeudotNewRoutes = res.recordset;
        this.determineIfShouldShowAreaColumn();
        this.buildAllTeudotObject('likutNewRoutes');
        this.refreshSubjectNewLikutRoutes('teudotDisplay');
        this.refreshSubjectNewLikutRoutes('totalLikut');
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllConcentratedReport() {
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.getAllForLikutReportSubItems('concentrated'))
      );
      if (typeof res !== 'string') {
        const items = res.recordset.map((item) => ({
          ...item,
          Barcode: item.Barcode || '',
        }));

        this.teudotItemsDisplayNewRoute$.next(res.recordset);
        this._likut.buildFilters(items);
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getMelaketUsers() {
    try {
      const res = await firstValueFrom(this.pipeADestroyer(this._ss.getAllLikutUsers()));
      if (typeof res !== 'string') {
        this.agentsToAssign = res.recordset;
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllAfterCheckerChecked() {
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.getAllForLikutReport('all-after-checker'))
      );
      if (typeof res !== 'string') {
        this.allTeudotNewRoutes = res.recordset;
        this.buildAllTeudotObject('likutNewRoutes');
        this.refreshSubjectNewLikutRoutes('teudotDisplay');
        this.refreshSubjectNewLikutRoutes('totalLikut');
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  async getAllPODSupplied() {
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._truckDistribution.getTruckDistributionPODSupplied())
      );
      if (typeof res !== 'string') {
        this.PODSuppliedHasCompany = res.recordset.length && 'CompanyName' in res.recordset[0];
        this.truckDistributionSuppliedTasks$.next(
          res.recordset.map((task) => ({ ...task, CompanyName: task.CompanyName || '' }))
        );
      }
    } catch (error) {
      alert(this._text.store.taskConnectionError);
      this.router.navigate(['home'], { replaceUrl: true });
    }
  }

  refreshSubjectNewLikutItemsRoutes(type: 'teudotDisplay' | 'totalLikut') {}

  refreshSubjectNewLikutRoutes(type: 'teudotDisplay' | 'totalLikut') {
    const agentsSet = new Set<string>();
    const statusesSet = new Set<string>();
    const areasSet = new Set<string>();

    const values = Object.values(this.allTeudotNewRoutesObject$.value).map((teudot) => {
      const innerValues = teudot[0];
      const {
        Client_Id,
        LikutStatus,
        Client_Name,
        LikutDate,
        MelaketName: User_Name,
        TeudaNum,
        TotalLines,
        TeudaCreateDate,
        TeudaSupplyDate,
        QuantitiesMatch,
        TuedaErpDocNum,
        AreaName,
        Color,
        ID,
      } = innerValues;

      agentsSet.add(User_Name);
      statusesSet.add(LikutStatus);

      if (AreaName) {
        areasSet.add(AreaName);
      }

      const finalValues: {
        Client_Id: string;
        LikutStatus: LikutStatus;
        Client_Name: string;
        LikutDate: string;
        User_Name: string;
        TeudaNum: string;
        TotalLines: number;
        teudot: string[];
        areAllQuantitiesCollected: boolean;
        TeudaCreateDate: string;
        TeudaSupplyDate: string;
        TuedaErpDocNum: string;
        AreaName?: string;
        Color?: string;
        ID: string;
      } = {
        Client_Id,
        LikutStatus,
        Client_Name,
        LikutDate,
        User_Name,
        TeudaNum,
        TotalLines,
        teudot: [...new Set(teudot.map((t) => t.TeudaNum))],
        areAllQuantitiesCollected: !!QuantitiesMatch,
        TeudaCreateDate,
        TeudaSupplyDate,
        TuedaErpDocNum: TuedaErpDocNum || '',
        Color,
        ID,
      };

      if (AreaName) {
        finalValues['AreaName'] = AreaName;
      }
      return finalValues;
    });

    this.agentsToFilter = [...agentsSet];
    this.statusesToFilter = [...statusesSet].sort((a, b) => +a - +b);
    this.areasToFilter = [...areasSet];

    if (type === 'teudotDisplay') {
      const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
      const len = clientSearchValue?.length;
      const { FromDate, ToDate, Agent, Status, areas } = this.form.value;

      const filteredValues = (
        !len
          ? values
          : values.filter((teuda) => {
              if (len && len <= 2) {
                if (
                  (teuda.Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
                  (teuda.Client_Id ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
                  (teuda.TuedaErpDocNum ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
                  (teuda.TeudaNum ?? '').toLowerCase().slice(0, len) === clientSearchValue
                ) {
                  return true;
                }
                return false;
              }
              if (len > 2) {
                const splitValue = clientSearchValue.split(' ');

                let counter = 0;

                const clientNameWithoutSpaces = (teuda.Client_Name || '')
                    .replace(/\s/g, '')
                    .toLowerCase(),
                  clientidWitoutSpaces = (teuda.Client_Id || '').replace(/\s/g, '').toLowerCase(),
                  tuedaErpDocNumWitoutSpaces = (teuda.TuedaErpDocNum || '')
                    .replace(/\s/g, '')
                    .toLowerCase(),
                  teudaNum = teuda.TeudaNum.toLowerCase();

                if (
                  typeof clientNameWithoutSpaces === 'string' &&
                  typeof tuedaErpDocNumWitoutSpaces === 'string' &&
                  typeof clientidWitoutSpaces === 'string' &&
                  typeof teudaNum === 'string'
                ) {
                  for (let j = 0; j < splitValue.length; j++) {
                    if (
                      clientNameWithoutSpaces.includes(splitValue[j]) ||
                      clientidWitoutSpaces.includes(splitValue[j]) ||
                      tuedaErpDocNumWitoutSpaces.includes(splitValue[j]) ||
                      teudaNum.includes(splitValue[j])
                    ) {
                      counter++;
                    }
                  }
                }

                if (counter === splitValue.length) {
                  return true;
                }

                return false;
              }

              return true;
            })
      )
        .filter((value) => {
          const fromDateTime = new Date(FromDate).setHours(0, 0, 0, 0);
          const toDateTime = new Date(ToDate).setHours(23, 59, 59, 999);

          if (this.isNoStatus) {
            if (
              (FromDate &&
                ToDate &&
                !(
                  (new Date(value.TeudaCreateDate).getTime() >= fromDateTime &&
                    new Date(value.TeudaCreateDate).getTime() <= toDateTime) ||
                  (new Date(value.TeudaSupplyDate).getTime() >= fromDateTime &&
                    new Date(value.TeudaSupplyDate).getTime() <= toDateTime)
                )) ||
              (areas.length && !areas.includes(value.AreaName))
            ) {
              return false;
            }
            return true;
          }

          if (
            (Agent.length && !Agent.includes(value.User_Name)) ||
            (Status.length && !Status.includes(value.LikutStatus)) ||
            (FromDate &&
              ToDate &&
              !(
                new Date(value.LikutDate).getTime() >= fromDateTime &&
                new Date(value.LikutDate).getTime() <= toDateTime
              ))
          ) {
            return false;
          }

          return true;
        })
        .reduce((p, c) => {
          p[c.TeudaNum] = c;
          return p;
        }, {});

      console.log(values);

      this.teudotDisplayNewRoute$.next(
        this.isNoStatus
          ? values
              .filter((cl) => {
                return filteredValues[cl.TeudaNum];
              })
              .sort((a, b) => {
                // order by TeudaCreateDate, TeudaSupplyDate
                const num = +new Date(a.TeudaCreateDate) - +new Date(b.TeudaCreateDate);

                if (!num) {
                  return +new Date(a.TeudaSupplyDate) - +new Date(b.TeudaSupplyDate);
                }

                return num;
              })
          : values
              .filter((cl) => {
                return filteredValues[cl.TeudaNum];
              })
              .sort((a, b) => {
                // order by LikutStatus, LikutDate
                const num = +a.LikutStatus - +b.LikutStatus;

                if (!num) {
                  return +new Date(a.LikutDate) - +new Date(b.LikutDate);
                }

                return num;
              })
      );
    }
  }

  resetForm() {
    for (const control of Object.values(this.form.controls)) {
      control.reset();
    }
  }

  handleOpenStatusChangePopup(mode: NewStatusFromNull, teudanum?: string) {
    this.popupMode$.next(mode);
    const teudaNums = Object.entries(this.checkboxState).filter((entry) => entry[1]);
    if (!teudaNums.length) {
      alert(this._text.store.noStatusChecked);
      return;
    }

    this.teudaNumsToChangeStatus = teudaNums.map((entry) => entry[0]);

    this.isChangeStatusesPopupConfirmationOpen$.next(true);
  }

  async changeStatusForTheseLikut() {
    this.isChangeStatusesPopupConfirmationOpen$.next(false);
    if (this.isNoStatus) {
      this.changeStatusForTheseLikutFromNoStatus();
      return;
    }

    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(
          this._ss.patchMainAndTaskForLikut('confirm-checker', this.teudaNumsToChangeStatus)
        )
      );
      if (typeof res === 'string') return alert(this._text.store.couldntPatch);

      this.teudaNumsToChangeStatus = [];
      this.checkboxState = {};
      await this.getAllAfterCheckerChecked();
      this._bottomPopup.show(this._text.store.taskUpdatedSuccess);
    } catch (error) {
      alert(this._text.store.taskConnectionError);
    }
  }

  async changeStatusForTruckDistribution(status: 'approve' | 'reject') {
    if (!this.openedTruckDistributionManageReturns$.value?.length) return;
    const { DocID, DocNum } = this.openedTruckDistributionManageReturns$.value[0];
    const confirm = await this._alert.customConfirmAlert(
      `האם אתה בטוח שברצונך ל${status === 'approve' ? 'אשר' : 'בטל'} את תעודה ${DocNum}?`
    );

    if (!confirm) return;

    try {
      await firstValueFrom(this._truckDistribution.changeStatusOfReturnTask(DocID, status));
      this._bottomPopup.show(this._text.store.taskUpdatedSuccess);
      await this.getAllPODReturns();
    } catch (error) {
      alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
    }
  }

  async changeStatusForTheseLikutFromNoStatus() {
    const mode = this.popupMode$.value;
    let endpoint: 'assign-status-from-null-to-activate' | 'assign-status-from-null-to-cancelled';
    if (mode === 'activate') {
      endpoint = 'assign-status-from-null-to-activate';
    }
    if (mode === 'cancel') {
      endpoint = 'assign-status-from-null-to-cancelled';
    }

    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(
          this._ss.patchMainAndTaskForLikut(endpoint, this.teudaNumsToChangeStatus)
        )
      );
      if (typeof res === 'string') return alert(this._text.store.couldntPatch);

      this.teudaNumsToChangeStatus = [];
      this.checkboxState = {};
      await this.getAllNoStatus();
      this._bottomPopup.show(this._text.store.taskUpdatedSuccess);
    } catch (error) {
      alert(this._text.store.taskConnectionError);
    }
  }

  async assignLikutNewRoute(ev: MatSelectChange, teudanum: string) {
    const user = ev.source.value;
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._ss.assignLikutToUserNewRoute(teudanum, user))
      );
      if (typeof res === 'string') return alert(this._text.store.couldntPatch);

      await this.getAllUnassigned();
      this._bottomPopup.show(this._text.store.taskUpdatedSuccess);
    } catch (error) {
      alert(this._text.store.couldntPatch);
    }
  }

  async assignNewTruckLoading(ev: MatSelectChange, Extra4: string) {
    const AssignTo = ev.source.value;
    try {
      const res = await firstValueFrom(
        this.pipeADestroyer(this._truckLoading.assignTaskToUser({ AssignTo, Extra4 }))
      );
      if (typeof res === 'string') return alert(this._text.store.couldntPatch);

      await this.getAllUnassigned();
      this._bottomPopup.show(this._text.store.taskUpdatedSuccess);
    } catch (error) {
      alert(this._text.store.couldntPatch);
    }
  }

  ClearClientSearch() {
    this.resetForm();
    if (this.isTruckDistribution) return;
    this.refreshSubjectNewLikutRoutes('teudotDisplay');
  }

  SearchClient() {
    if (this.isTruckDistribution) return;
    this.refreshSubjectNewLikutRoutes('teudotDisplay');
  }

  buildAllTeudotObject(mode: 'likutNewRoutes' | 'likutNewRoutesItems') {
    if (mode === 'likutNewRoutes') {
      this.allTeudotNewRoutesObject$.next(
        this.allTeudotNewRoutes.reduce((p, c) => {
          p[c.TeudaNum] ||= [];
          p[c.TeudaNum].push(c);
          return p;
        }, {})
      );
    }
  }

  handleSetPageMode() {
    if (this.isManagePODReturns) {
      this.pageMode$.next('manage-returns');
      return;
    }
    if (this.isAssignmentOfLikut) {
      this.pageMode$.next('assignment');
      return;
    }
  }

  handleTitle() {
    if (this.isManagePODReturns) {
      this.title = this._text.store.manageReturnsTruckDistribution;
      return;
    }

    if (this.isManageSpecificStatuses) {
      this.title = this._text.store.manageCertainStatusReportTitle;
      return;
    }

    if (this.isAssignmentOfLikut) {
      this.title = this._text.store.taskAssignmentReport;
      return;
    }

    if (this.isNotFulfilled) {
      if (this.isTruckDistribution) {
        if (this.isOnlyAgent$.value) {
          this.title = `דוח משימות`;
          return;
        }
        this.title = this._text.store.manageNotFulfilledTruckDistribution;
        return;
      }
      this.title = this._text.store.manageNotFulfilled;
      return;
    }
    if (this.isNoStatus) {
      this.title = this._text.store.manageNoStatus;
    }

    if (this.isPODSupplied) {
      this.title = this._text.store.manageSuppliedTruckDistribution;
    }

    if (this.isConcentratedReport) {
      this.title = this._text.store.concentratedReport;
    }
  }

  overrideTableHeaders(
    to: 'default' | 'no-status' | 'part' | 'assignment' | 'concentrated' = 'default'
  ) {
    const mapArrayToHeader = (arr: string[]): typeof this._text.store.manageReportTableHeaders1 =>
      arr.map((text) => ({
        text,
        element: ['אשר', 'קובץ'].find((t) => t === text) ? 'button' : 'th',
      }));

    let arrayValues = ['תעודה'];

    switch (to) {
      case 'default':
        arrayValues = [...arrayValues, 'שם לקוח', 'שם מלקט', 'תאריך', 'שעה', 'שורות', 'סטטוס'];
        break;
      case 'part':
        arrayValues = [
          ...arrayValues,
          'אסמכתא',
          'שם לקוח',
          'שם מלקט',
          'תאריך',
          'שעה',
          'שורות',
          'סטטוס',
          'אשר',
        ];
        break;
      case 'no-status':
        arrayValues = [...arrayValues, 'אסמכתא', 'שם לקוח', 'ת. הזמנה', 'ת. אספקה', 'שורות', 'אשר'];
        break;
      case 'assignment':
        arrayValues = [...arrayValues, 'שם לקוח', 'ת. אספקה', 'שורות', 'בחר מלקט'];
        break;
      case 'concentrated':
        arrayValues = ['מפתח', 'ברקוד', 'שם פריט', 'כמות'];
        break;
      default:
        break;
    }

    this._text.store.manageReportTableHeaders1 = mapArrayToHeader(arrayValues);
  }

  determineIfShouldShowAreaColumn() {
    this.shouldShowAreaColumnInNoStatus = this.allTeudotNewRoutes.some((teuda) => !!teuda.AreaId);
    if (!this.shouldShowAreaColumnInNoStatus) return;

    let index = 2;
    if (this.isAssignmentOfLikut) index = 1;
    this._text.store.manageReportTableHeaders1.splice(index, 0, { text: 'אזור', element: 'th' });

    of(null)
      .pipe(
        delay(0),
        switchMap(() => this.areaMatSelect.openedChange.pipe(takeUntil(this.destroy$)))
      )
      .subscribe({
        next: (val) => {
          if (!val) {
            this.handleAdvancedSearch();
          }
        },
      });
  }

  initiaiteSubscriptions() {
    if (!this.isTruckDistribution) return;

    this.pipeADestroyer(this.shouldShowPDFPopup$).subscribe((boolean) => {
      if (boolean) {
        document.body.classList.add('no-scroll');
        return;
      }
      document.body.classList.remove('no-scroll');
    });
  }

  closePDFPopup() {
    this.shouldShowPDFPopup$.next(false);
    this.pdfSRC$.next('');
  }

  openPDFPopup(
    teuda:
      | TruckDistributionNotFulfilled
      | TruckDistributionPODSupplied
      | TruckDistributionManageReturnResponse
  ) {
    if (!teuda.OrgPDF) {
      alert('לא נמצא קובץ PDF');
      return;
    }

    this.shouldShowPDFPopup$.next(true);
    const isTeudaPODSupplied = (t): t is TruckDistributionPODSupplied => 'PDFfile' in t;
    const isTeudaReturn = (t): t is TruckDistributionManageReturnResponse => 'RPackQTY' in t;
    if (isTeudaReturn(teuda)) {
      if (!teuda.OrgPDF) {
        this.shouldShowPDFPopup$.next(false);
        alert('לא נמצא קובץ PDF');
        return;
      }
      this.pdfSRC$.next(
        this._truckDistribution.resolvePDFLink({ filename: teuda.OrgPDF, mode: 'PDFfile' })
      );
      return;
    }
    if (this.isPODSupplied && isTeudaPODSupplied(teuda)) {
      if (!teuda.PDFfile) {
        this.shouldShowPDFPopup$.next(false);
        alert('לא נמצא קובץ PDF');
        return;
      }
      this.pdfSRC$.next(
        this._truckDistribution.resolvePDFLink({ filename: teuda.PDFfile, mode: 'PDFfile' })
      );
      return;
    }
    this.pdfSRC$.next(
      this._truckDistribution.resolvePDFLink({ filename: teuda.OrgPDF, mode: 'OrgPDF' })
    );
  }

  sendExternalPrint() {
    let endpoint = '/mobil/dynamic-printable-report/create-and-print';

    if (environment.development) {
      endpoint = 'http://localhost:1000' + endpoint;
    } else {
      endpoint = this._ss.CustomerInformation.CustServer + endpoint;
    }

    const body = this.preparePrintData();

    body.payload.extraCSS = `
		th{
			border-bottom: 1px solid black;
			text-align:start;
		}
`;

    this.pipeADestroyer(this.http.post(endpoint, body)).subscribe({
      next: (res) => {
        console.log(res);
        this._bottomPopup.show('דוח נשלח להדפסה');
      },
      error: () => {
        alert('לא ניתן להדפיס את הדוח');
      },
    });
  }

  preparePrintData(): {
    payload: {
      title: string;
      subtitle: string;
      extraCSS?: string;
      columns: { displayColumnName: string; extraCSS?: string; data: any[] }[];
      totalRows: number;
    };
  } {
    let data = [];

    (this.pageMode$.value === 'manage-returns'
      ? of([])
      : this.teudotItemsDisplayNewRouteShown$
    ).subscribe({
      next: (value) => (data = value),
      error: () => {
        alert('לא ניתן להדפיס את הדוח');
      },
    });

    return {
      payload: {
        title: this.title,
        subtitle: this.getPrinterSubstitle(),
        columns: this.preparePrinterValues(data),
        totalRows: data.length,
      },
    };
  }

  preparePrinterValues(data: LikutConcentratedLine[] | TruckDistributionManageReturnResponse[]): {
    displayColumnName: string;
    data: any[];
  }[] {
    if (this.isConcentratedReport) {
      const finalValues = data as LikutConcentratedLine[];
      const keyToColumnDisplay: Partial<Record<keyof LikutConcentratedLine, string>> = {
        ProductId: 'מפתח',
        Barcode: 'ברקוד',
        ProductName: 'שם פריט',
        TeudaQuantity: 'כמות',
      };
      return Object.keys(keyToColumnDisplay).map((key) => ({
        displayColumnName: keyToColumnDisplay[key],
        data: finalValues.map((value) => value[key]),
      }));
    }

    return [];
  }

  getPrinterSubstitle() {
    let sub = '';

    if (this.form.controls.filterColumn.value?.length) {
      sub += `
			סוכנים: ${this.form.controls.filterColumn.value.join(', ')}`;
    }
    if (this.form.controls.filterColumn2.value?.length) {
      sub += `
			סינון לפי: ${this.form.controls.filterColumn2.value.join(', ')}`;
    }

    if (this.form.controls.ClientSearch.value) {
      sub += `
			שדה חיפוש: '${this.form.controls.ClientSearch.value}'`;
    }

    return sub;
  }

  async deleteRow(docNum) {
    const dialog = this.dialog.open(KanbanDeleteAssignmentPopupComponent);
    const val = await firstValueFrom(dialog.afterClosed());
    if (val) {
      try {
        await firstValueFrom(
          this._truckDistribution.assignKanbanTaskCancelStatus({
            DocNum: [docNum],
            remark: val.remark,
          })
        );
      } catch (error) {
        console.error('Failed to cancel task', error);
      }
    }
  }

  async changeAgent(clientId, DocNum) {
    const dialog = this.dialog.open(ChangeAgentPopupComponent, {
      width: '500px',
      direction: 'rtl',
      data: { clientId, DocNum },
    });
    await firstValueFrom(dialog.afterClosed());
    await this.updateTasks();
  }

  pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
    return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
  }
}
