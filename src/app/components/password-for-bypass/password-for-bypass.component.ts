import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { decompress } from 'lz-string';
import {
  BehaviorSubject,
  Observable,
  Subscription,
  Subject,
  takeUntil,
  filter,
  switchMap,
} from 'rxjs';

import { AllClients } from 'src/app/Interfaces/SQL-morning-responses';
import { StoreService } from 'src/app/services/store.service';
import { UtilService } from 'src/app/services/util.service';
import { ClientService } from 'src/app/services/client.service';

@Component({
  selector: 'app-password-for-bypass',
  templateUrl: './password-for-bypass.component.html',
  styleUrls: ['./password-for-bypass.component.scss'],
})
export class PasswordForBypassComponent implements OnInit, OnDestroy {
  constructor(
    public _ss: StoreService,
    public router: Router,
    public _fb: FormBuilder,
    public _acr: ActivatedRoute,
    private _util: UtilService,
    private clientService: ClientService
  ) {}

  allClients: AllClients[] = [];
  allClients$ = new BehaviorSubject<AllClients[]>(this.allClients);
  year = new Date().getFullYear();
  month = new Date().getMonth();
  shouldShowAgentSelectPopup = false;
  windowWidth = innerWidth;
  resizeObservable$: Observable<Event>;
  resizeSubscription$: Subscription = new Subscription();

  form = new FormGroup({
    agents: new FormControl(''),
    action: new FormControl(0),
  });

  selectedToEdit;

  isSendingInfo = false;
  infoSendingMessage = 'מעדכן';

  agents = [];

  document = document;

  history = history;

  Loading = true;

  searchControl = new FormControl<string>('', { nonNullable: true });

  destroy$ = new Subject<void>();

  company;

  actions = [
    { value: 1, text: 'פתח לקוח להזמנה' },
    // { value: 2, text: 'פתח אפשרות לשנות מחיר' },
  ];

  @ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

  passwordObject: { [agentid: string]: string } = {};

  ngOnInit(): void {
    this.company = this._acr.snapshot.queryParamMap.get('company') || 1;

    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem('CustomerInformation') !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
      } else {
        alert('קרתה שגיאה בקריאת נתונים');
        this.router.navigate(['admin']);
      }
    }

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
      this._ss.UserNameConnected = localStorage.getItem('UserName');
      this._ss.AgentIdConnected = localStorage.getItem('AgentId');
    } else {
      this.router.navigate(['login']);
    }

    this.fetchClients();
    this.fetchAgents();
  }

  private fetchClients() {
    this.clientService
      .getAllClientsFromDB()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (clients) => {
          if (clients && clients.length > 0) {
            this.processClientsData(clients);
          } else {
            this.fetchClientsFromServer();
          }
        },
        error: () => this.fetchClientsFromServer(),
      });

    // const clientsFromStorage = localStorage.getItem('AllClients');
    // const processData = (data: any[]) => {
    //   this.allClients = this.company ? data.filter((ac) => ac.company === this.company) : data;
    //   this.allClients$.next(this.allClients);
    //   this.Loading = false;
    // };
    // if (clientsFromStorage) {
    //   const decoded = JSON.parse(decompress(clientsFromStorage));
    //   processData(decoded);
    // } else {
    //   this._ss.GetAllClients().subscribe({
    //     next: (res: any) => processData(res.recordset),
    //     error: () => (this.Loading = false),
    //   });
    // }
  }

  private fetchClientsFromServer() {
    this._ss.GetAllClients().subscribe({
      next: (res: any) => this.processClientsData(res.recordset),
      error: () => (this.Loading = false),
    });
  }

  private processClientsData(data: any[]) {
    this.allClients = this.company ? data.filter((ac) => ac.company === this.company) : data;

    this.allClients$.next(this.allClients);
    this.Loading = false;
  }

  private fetchAgents() {
    this._ss.GetAllAgents().subscribe((res: any) => {
      this.agents = res.recordset;

      for (const ag of this.agents) {
        const control = this.createAgentControl(ag);
        this.form.addControl(ag.AgentID, control);
      }
    });
  }

  private createAgentControl(agent): FormControl {
    const control = new FormControl('');

    control.valueChanges
      .pipe(
        filter((val) => !!val),
        switchMap((val) =>
          this._util.getPasswordPIN({
            AgentID: agent.AgentID,
            CompanyNumber: this.selectedToEdit.ClientId,
            company: this.company,
            action: +val,
          })
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((pass) => {
        this.passwordObject[agent.AgentID] = pass;
      });

    return control;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  handleEditButton(client) {
    this.shouldShowAgentSelectPopup = true;
    this.selectedToEdit = client;
  }

  search() {
    this.virtualScroll.scrollToIndex(0);
    const rawValue = this.searchControl.value?.trim() || '';

    if (!rawValue) {
      this.allClients$.next(this.allClients);
      return;
    }
    const sanitizedValue = rawValue.replace(/[/*+\-?,]/g, '').toLowerCase();
    const filteredClients = this.allClients.filter(({ Client_Name, ClientId }) => {
      const name = Client_Name?.toLowerCase() || '';
      const id = ClientId?.toString().toLowerCase() || '';

      return name.includes(sanitizedValue) || id.includes(sanitizedValue);
    });

    this.allClients$.next(filteredClients);
  }

  SearchClear() {
    this.searchControl.reset();
    this.search();
  }

  closeEditPopup() {
    this.shouldShowAgentSelectPopup = this.isSendingInfo = false;
    this.selectedToEdit = null;
    this.form.reset();
    this.passwordObject = {};
  }
}
