import { Injectable } from '@angular/core';
import { compress, decompress } from 'lz-string';
import { Alert, MsgType } from '../Interfaces/alerts';
import { StoreService } from './store.service';
import { UtilService } from './util.service';

//if localstorage is empty
const emptyArrayCompressed = compress(JSON.stringify(new Array()));

@Injectable({
	providedIn: 'root',
})
export class AlertService {
	Alerts: Alert[] = [];

	hasAlreadyAlertedAfterMorningDataLoad = (localStorage['alerted'] && JSON.parse(localStorage['alerted'])) || false;

	constructor(private _util: UtilService, private _ss: StoreService) {
		this.Alerts = JSON.parse(decompress(localStorage.getItem('Alerts') || emptyArrayCompressed));
	}

	handleAlertLogic(type: MsgType) {
		if (!this.Alerts?.length) return;

		this.handleFilterAndSendToAlert(type);
	}

	private handleFilterAndSendToAlert(filterBy: MsgType) {
		if (this.hasAlreadyAlertedAfterMorningDataLoad && filterBy === MsgType.afterUpdateLocal) return;
		const filtered = this.Alerts.filter(al => al.MsgType === filterBy && al.Active === '0');

		if (filtered.length) {
			if (filterBy === MsgType.enterProductsFromHour) {
				const onlyFromThisHourAndUp = filtered.filter(alert => alert.Extra1 && +alert.Extra1.slice(0, 2) <= new Date().getHours() && +alert.Extra1.slice(3, 5) <= new Date().getMinutes());
				console.log({ onlyFromThisHourAndUp });
				if (onlyFromThisHourAndUp.length) {
					this._util.alertJoinedArrayContent(onlyFromThisHourAndUp);
					return;
				}
			}
			this._util.alertJoinedArrayContent(filtered);

			if (filterBy === MsgType.afterUpdateLocal) {
				// this.Alerts = this.Alerts.filter(al => al.MsgType !== filterBy);
				localStorage.setItem('alerted', 'true');
				this.hasAlreadyAlertedAfterMorningDataLoad = true;
				localStorage.setItem('Alerts', compress(JSON.stringify(this.Alerts)));
			}
		}
	}

	refreshAlerts() {
		this._ss.getAlerts().subscribe({
			next: res => {
				if (res === 'ConnectionError' || res === 'RequestError') return null;

				this.Alerts = res.recordset;
				return this.Alerts;
			},
		});
	}
}
