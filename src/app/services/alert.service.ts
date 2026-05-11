import { ChangeDetectorRef, Injectable, NgZone } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { compress, decompress } from 'lz-string';
import { BehaviorSubject, map } from 'rxjs';
import { AlertDialogComponent } from '../components/alert-dialog/alert-dialog.component';
import { AlertDialogImageComponent } from '../components/alert-dialog-image/alert-dialog-image.component';
import { Alert, MsgType, MsgTypeOptions } from '../Interfaces/alerts';
import { IsAlertActivePipe } from '../Pipes/is-alert-active.pipe';
import { StoreService } from './store.service';
import { UserService } from './user.service';
import { UtilService } from './util.service';

//if localstorage is empty
const emptyArrayCompressed = compress(JSON.stringify([]));

const dummyAlert: Alert = {
  Active: '0',
  Company: 1,
  CreateDate: '',
  Extra1: '',
  Extra2: '',
  ID: 1,
  Msg: '',
  MsgType: '1000',
  Name: '',
  JSON: {},
};

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  __Alerts: Alert[] = [];
  alerts$ = new BehaviorSubject<Alert[]>([]);

  hasAgentsAlerts = false;

  hasAlreadyAlertedOnceToday: Record<string, boolean> = (() => {
    try {
      const parsed = localStorage['alerted'] ? JSON.parse(localStorage['alerted']) : {};
      return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  })();

  isAlertActive = IsAlertActivePipe.prototype.transform;

  get Alerts() {
    return this.__Alerts;
  }

  set Alerts(value: Alert[]) {
    this.__Alerts = value;
    this.alerts$.next(value);
  }

  agentAlerts$ = this.alerts$.pipe(
    map(
      (alerts) =>
        alerts.filter(
          (alert) =>
            alert.MsgType === '1000' &&
            alert.JSON.agents?.includes(this._ss.AgentIdConnected) &&
            this.isAlertActive(
              alert.Active,
              alert.JSON.date?.start || '0',
              alert.JSON.date?.end || '0'
            )
        ).length
    )
  );

  constructor(private _ss: StoreService, private dialog: MatDialog, private _user: UserService) {
    this.Alerts = JSON.parse(decompress(localStorage.getItem('Alerts') || emptyArrayCompressed));
    this.refreshAlertsParams();
  }

  handleAlertLogic(type: typeof MsgType[keyof typeof MsgType]['msgType']) {
    if (!this.Alerts?.length) return;

    const alerts = this.handleFilterRelevantAlerts(type);

    if (!alerts.length) return;
    this.handleOpenAlertDialog(alerts, type);
  }

  handleFilterRelevantAlerts(filterBy: typeof MsgType[keyof typeof MsgType]['msgType']) {
    if (this.hasAlreadyAlertedOnceToday[filterBy] && MsgTypeOptions[filterBy].onlyOnce) return [];

    let filtered = this.Alerts.filter(
      (al) =>
        al.MsgType === filterBy &&
        this.isAlertActive(al.Active, al.JSON.date?.start, al.JSON.date?.end)
    );

    if (MsgTypeOptions[filterBy].clients && this._ss.OneClientInfo?.ClientId) {
      const { ClientId } = this._ss.OneClientInfo;

      filtered = filtered.filter((al) => {
        if (!al.JSON.clients?.length) return true;

        return al.JSON.clients.includes(ClientId);
      });
    }

    if (MsgTypeOptions[filterBy].agents && this._ss.AgentIdConnected) {
      const agentid = this._ss.AgentIdConnected;

      filtered = filtered.filter((al) => {
        if (!al.JSON.agents?.length) return true;

        return al.JSON.agents.includes(agentid);
      });
    }

    if (MsgTypeOptions[filterBy].timeSensitive) {
      const onlyFromThisHourAndUp = filtered.filter(
        (alert) =>
          alert.JSON.time &&
          (+alert.JSON.time.slice(0, 2) < new Date().getHours() ||
            (+alert.JSON.time.slice(3, 5) <= new Date().getMinutes() &&
              +alert.JSON.time.slice(0, 2) === new Date().getHours()))
      );
      if (!onlyFromThisHourAndUp.length) return [];
      filtered = onlyFromThisHourAndUp;
    }

    if (MsgTypeOptions[filterBy].doctypes) {
      const doctypes = this._ss.DocType;
      const onlyFromThisDoctype = filtered.filter((alert) => {
        if (!alert.JSON.doctypes?.length) return true;

        return alert.JSON.doctypes.includes(doctypes);
      });

      if (!onlyFromThisDoctype.length) return [];
      filtered = onlyFromThisDoctype;
    }

    return filtered;
  }

  handleOpenAlertDialog(
    alerts: Alert[],
    filterBy: typeof MsgType[keyof typeof MsgType]['msgType']
  ) {
    const isImageAlert = alerts.some((al) => al.MsgType === '7000');
    const component: any = isImageAlert ? AlertDialogImageComponent : AlertDialogComponent;

    this.dialog.open(component, {
      width: isImageAlert ? '600px' : '400px',
      data: { alerts },
    });

    if (MsgTypeOptions[filterBy].onlyOnce) {
      this.hasAlreadyAlertedOnceToday[filterBy] = true;
      localStorage.setItem('alerted', JSON.stringify(this.hasAlreadyAlertedOnceToday));
      localStorage.setItem('Alerts', compress(JSON.stringify(this.Alerts)));
    }
  }

  refreshAlerts() {
    this._ss.getAlerts().subscribe({
      next: (res) => {
        if (res === 'ConnectionError' || res === 'RequestError') return null;

        this.Alerts = res.recordset.map((alert) => ({ ...alert, JSON: JSON.parse(alert.JSON) }));
      },
    });
  }

  customAlert(alert: Alert[] | string | string[]) {
    this.handleCustomAlert(alert);
  }

  customAlertConfirmWithoutCancel(alert: Alert[] | string | string[]) {
    this.handleCustomAlert(alert, { confirmActionWithoutCancel: true });
  }

  customConfirmAlert(alert: Alert[] | string | string[]) {
    return this.handleCustomAlert(alert, { confirmAction: true });
  }

  customConfirmAlertWithoutBackdropClose(alert: Alert[] | string | string[]) {
    return this.handleCustomAlert(alert, { confirmAction: true, disableBackdropClick: true });
  }

  private handleCustomAlert(
    alert: Alert[] | string | string[],
    options?: {
      confirmAction?: boolean;
      confirmActionWithoutCancel?: boolean;
      disableBackdropClick?: boolean;
    }
  ) {
    if (typeof alert === 'string') {
      alert = [{ ...dummyAlert, Msg: alert }] as Alert[];
    }

    if (Array.isArray(alert) && typeof alert[0] === 'string') {
      alert = alert.map((msg) => ({ ...dummyAlert, Msg: msg }));
    }

    const isImageAlert = alert.some((al) => al.MsgType === '7000');
    const component: any = isImageAlert ? AlertDialogImageComponent : AlertDialogComponent;

    const dialogRef = this.dialog.open(component, {
      width: isImageAlert ? '600px' : '400px',
      data: { alerts: alert, ...options },
      disableClose: options?.disableBackdropClick,
    });

    if (!options?.confirmAction) return null;

    return new Promise<boolean>((resolve) => {
      dialogRef.afterClosed().subscribe((result) => {
        resolve(result);
      });
    });
  }

  refreshAlertsParams() {
    this.hasAgentsAlerts = this._ss.CustomerInformation?.AgentPersonalAlert === '1';
  }

  handleToggleBlurRootElement({ forceState }: { forceState?: 'blur' | 'unblur' } = {}) {
    const appRoot = document.querySelector('app-root');
    if (appRoot) {
      switch (forceState) {
        case 'blur':
          appRoot.classList.add('blur');
          break;
        case 'unblur':
          appRoot.classList.remove('blur');
          break;
        default:
          appRoot.classList.toggle('blur');
      }
    }
  }
}
