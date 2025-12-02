import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { Router } from '@angular/router';
import {
  LikutUsers,
  LikutMainSQL,
  LikutConcentratedLine,
  LikutSubSQL,
  LikutStatus,
  LikutMainVeterinarySQL,
} from '@interfaces/likut';
import { ResponseFromExpress } from '@interfaces/SQL-interfaces';
import { AllClients } from '@interfaces/SQL-morning-responses';
import {
  TruckDistributionNotFulfilled,
  TruckDistributionPODSupplied,
  TruckDistributionManageReturnResponse,
  TruckDistributionSubSQL,
} from '@interfaces/truck-distribution';
import {
  TruckLoadingAssignmentTable,
  TruckLoadingUsers,
  TruckLoadingMainSQL,
} from '@interfaces/truck-loading';
import { AlertService } from '@services/alert.service';
import { BottomPopupService } from '@services/bottom-popup.service';
import { ExcelDataService } from '@services/excel-data.service';
import { LikutService } from '@services/likut.service';
import { LoadingService } from '@services/loading.service';
import { StorageService } from '@services/storage.service';
import { StoreService } from '@services/store.service';
import { TextService } from '@services/text.service';
import { TruckDistributionService } from '@services/truck-distribution.service';
import { TruckLoadingService } from '@services/truck-loading.service';
import { UtilService } from '@services/util.service';
import { Time } from '@utils/constants';
import {
  genericSearchingFunctionWithoutNullChecks,
  genericSearchingFunction,
} from '@utils/functions';
import { decompress } from 'lz-string';
import {
  Subject,
  BehaviorSubject,
  combineLatest,
  startWith,
  map,
  shareReplay,
  fromEvent,
  takeUntil,
  of,
  delay,
  switchMap,
  Observable,
  throwError,
  from,
  catchError,
} from 'rxjs';
import { environment } from 'src/environments/environment';

type LikutMainVeterinarySQLDisplay = LikutMainVeterinarySQL & {
  displayPrint: boolean;
  displayMadbeka: boolean;
  displayProduce: boolean;
};

@Component({
  selector: 'app-likut-manage-veterinary-report',
  templateUrl: './likut-manage-veterinary-report.component.html',
  styleUrls: ['./likut-manage-veterinary-report.component.scss'],
})
export class LikutManageVeterinaryReportComponent implements OnInit, OnDestroy {
  _ss = inject(StoreService);
  _likut = inject(LikutService);
  _text = inject(TextService);
  _util = inject(UtilService);
  _excelData = inject(ExcelDataService);

  private router = inject(Router);
  private fb = inject(FormBuilder);
  private _loading = inject(LoadingService);
  private _bottomPopup = inject(BottomPopupService);
  private _storage = inject(StorageService);
  private _alert = inject(AlertService);
  private http = inject(HttpClient);
  constructor() {}

  minDate = new Date();
  responsForExcelData = [];
  likutByTeudaNumSubHistory: any;
  clientName: string;
  subHistory: [] = [];
  allSubHistory: any[] = [];
  // openedLikutNewRoute$ = new BehaviorSubject<{ main: LikutMainSQL; sub: LikutSubSQL[] }>(undefined);

  form = this.fb.nonNullable.group({
    FromDate: ['', Validators.required],
    ToDate: ['', [Validators.required, Validators.min(this.minDate.getTime())]],
    Agent: [<string[]>[]],
    Status: [<string[]>[]],
    areas: [<string[]>[]],
    search: [''],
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

  AllProducts;

  pageMode$ = new BehaviorSubject<'' | 'manage-returns' | 'assignment'>('');

  isOnlyAgent$ = new BehaviorSubject(false);

  likutHist$ = new BehaviorSubject<LikutMainVeterinarySQL[]>([]);

  likutHistDisplay$ = combineLatest([
    this.likutHist$,
    this.form.controls.search.valueChanges.pipe(startWith('')),
  ]).pipe(
    map(([likutHist, inputValue]: [LikutMainVeterinarySQL[], string]) =>
      genericSearchingFunctionWithoutNullChecks(
        inputValue,
        likutHist,
        ['DocMobNum', 'TeudaNum', 'VetCode'],
        600
      )
    ),
    map((likutHist): LikutMainVeterinarySQLDisplay[] => {
      return likutHist.map((likut) => ({
        ...likut,
        displayPrint: likut.PrintStatus !== 0,
        displayProduce: likut.VetCode === null,
        displayMadbeka: likut.MadbekaStatus !== 0,
      }));
    })
  );

  truckLoadingAllAssignments$: BehaviorSubject<TruckLoadingAssignmentTable[]> = new BehaviorSubject(
    []
  );
  truckLoadingAllUsers$: BehaviorSubject<TruckLoadingUsers[]> = new BehaviorSubject([]);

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

  title = this._text.store.veterinaryLikutManagement;

  shouldShowAreaColumnInNoStatus = false;
  @ViewChild('teudotTableNames') rightSideOfPopup: ElementRef<HTMLTableCellElement>;
  @ViewChild('areaMatSelect') areaMatSelect: MatSelect;

  shouldShowPDFPopup$ = new BehaviorSubject(false);
  pdfSRC$ = new BehaviorSubject('');
  currentPage$ = new BehaviorSubject(1);

  totalShown$ = this.likutHistDisplay$.pipe(map((array) => array?.length || 0));

  shouldShowExternalPrintButton$ = new BehaviorSubject(false);
  arrayOfTeudaNum = [];

  async ngOnInit() {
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

    if (localStorage.getItem('Admin') !== null) {
      this.Admin = localStorage.getItem('Admin');
    }

    this.windowWidth = window.innerWidth;

    window.scrollTo(0, 0);

    await this.updateTasks();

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

  onCheckboxClick(row) {
    if (this.arrayOfTeudaNum.find((t) => t === row.DocMobNum) == undefined) {
      this.arrayOfTeudaNum.push(row.DocMobNum);
    } else {
      this.arrayOfTeudaNum = this.arrayOfTeudaNum.filter((t) => t !== row.DocMobNum);
    }
  }

  sentToExcel() {
    this._ss.sendTeudaNumToGetDetailsForEcxel(this.arrayOfTeudaNum).subscribe({
      next: (response) => {
        this.responsForExcelData = response;
        this._excelData.exportToExcelWithTemplate(
          this.responsForExcelData['data'].map((item) => Object.values(item)),
          'ExportedData',
          'assets/excel_templates/VetTemplate.xlsx'
        );
      },
      error: (error) => console.log(error),
    });
    console.log(this.responsForExcelData['data']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.body.classList.remove('no-scroll');
    this._loading.changeLoadingStatuses({ isLoading: false });
  }

  Restart() {
    window.location.reload();
  }

  clearSearch() {
    this.form.controls.search.reset();
  }

  async updateTasks() {
    this._ss.closeMenu();
    await new Promise<void>(async (resolve, reject) => {
      this._loading.changeLoadingStatuses({ newMessage: `${this._text.store.updatingTasks}...` });

      this.pipeADestroyer(this._ss.getAllForLikutReport('veterinary')).subscribe({
        next: (res) => {
          if (typeof res === 'string') return resolve();

          this.likutHist$.next(res.recordset as unknown as LikutMainVeterinarySQL[]);

          return resolve();
        },
        error: () => {
          alert(this._text.store.taskConnectionError);
          this.router.navigate(['home'], { replaceUrl: true });
        },
      });
    });
  }

  onButtonClick(mode: 'print' | 'madbeka' | 'produce', line: LikutMainVeterinarySQLDisplay) {
    this._loading.changeLoadingStatuses({ isLoading: true });

    this.pipeADestroyer(this._ss.changeLikutVeterinaryStatus(mode, line.DocMobNum))
      .pipe(switchMap((res) => (typeof res === 'string' ? throwError(() => new Error()) : of(res))))
      .subscribe({
        next: (res) => {
          this.updateTasks();
        },
        error: () => {
          alert(this._text.store.couldntPatch);
        },
      });
  }

  openPopup: boolean = false;

  async openPopupSubHistory(TeudaNum: string, client_name: string) {
    this.allSubHistory = [];
    document.body.classList.add('no-scroll');
    this.openPopup = true;
    this.clientName = client_name;
    await this._ss.getLikutByTeudaNumSubHistory(TeudaNum).subscribe((data) => {
      this.likutByTeudaNumSubHistory = Object.values(data['recordset']);
      for (let i = 0; i < this.likutByTeudaNumSubHistory.length; i++) {
        this.getSubScans(
          this.likutByTeudaNumSubHistory[i].TeudaNum,
          this.likutByTeudaNumSubHistory[i].TeudaLineNum,
          i
        );
      }
    });
  }

  closePopup() {
    this.openPopup = false;
    document.body.classList.remove('no-scroll');
  }

  async getSubScans(teudaNum: string, teudaLineNum: string, index) {
    from(this._ss.getSubScans(teudaNum, teudaLineNum))
      .pipe(
        catchError((err) => {
          console.log('err ' + err);
          return of([]);
        })
      )
      .subscribe({
        next: (data) => {
          this.subHistory = data.data;
          this.likutByTeudaNumSubHistory[index].isSub = this.subHistory.length > 0 ? true : false;
          this.likutByTeudaNumSubHistory[index].isOpenButton = false;
          this.allSubHistory = [...this.subHistory, ...this.allSubHistory];
          this.allSubHistory.sort((a, b) => a.ScanNum - b.ScanNum);
        },
        error: (err) => console.error('Error:', err),
      });
  }

  openSubHistoryTable(pte) {
    pte.isOpenButton = !pte.isOpenButton;
  }

  pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
    return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
  }
}
