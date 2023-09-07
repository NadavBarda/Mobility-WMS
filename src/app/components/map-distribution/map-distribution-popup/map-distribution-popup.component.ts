import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { UtilService } from 'src/app/services/util.service';

@Component({
	selector: 'app-map-distribution-popup',
	templateUrl: './map-distribution-popup.component.html',
	styleUrls: ['./map-distribution-popup.component.scss'],
})
export class MapDistributionPopupComponent implements OnInit {
	loadingMainQuery = false;
	loadingAgents = false;
	agents = [];
	dates = {
		min: (() => {
			const d = new Date();
			d.setFullYear(d.getFullYear() - 1);
			return d;
		})(),
		max: new Date(),
	};

	constructor(private _fb: FormBuilder, private _date: DateAdapter<any, 'he-IL'>, private _util: UtilService) {}

	ngOnInit(): void {
		this._date.setLocale('he-IL');
	}

	form = this._fb.group({
		// Company: ['', Validators.required],
		Search: [''],
		from: [new Date(), Validators.required],
		to: [new Date(), Validators.required],
		Agent: [null],
	});

	handleFormSubmit() {
		this.loadingMainQuery = true;

		let { from, to, Agent } = this.form.value;

		let toAdd = [];

		if (Agent && Agent.length) {
			toAdd = [Agent, true];
		}

		from = new Date(Intl.DateTimeFormat('en-il', {}).format(new Date(+from)).split('/').reverse().join('/'));
		to = new Date(Intl.DateTimeFormat('en-il', {}).format(new Date(+to)).split('/').reverse().join('/'));

		from = this._util.translateDateForServer(from);
		to = this._util.translateDateForServer(to);

		to.setHours(24 - new Date().getTimezoneOffset() / 60);
	}

	handleError() {
		alert('ישנה תקלת תקשורת, אנא נסה שנית מאוחר יותר');
		history.back();
		return;
	}

	changeDateValue(val: 'month' | 'year') {
		const { from, to } = this.form.value;

		if (val === 'month') {
			from.setMonth(from.getMonth() - 1);
			// to.setMonth(to.getMonth() - 1);
		} else {
			from.setFullYear(from.getFullYear() - 1);
			// to.setFullYear(to.getFullYear() - 1);
		}

		this.form.patchValue({ from, to });

		// this.handleFormSubmit();
	}
}
