import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Subject, takeUntil, of, switchMap, throwError } from 'rxjs';
import { StoreService } from 'src/app/services/store.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
	selector: 'app-report-table',
	templateUrl: './report-table.component.html',
	styleUrls: ['./report-table.component.scss'],
})
export class ReportTableComponent implements OnInit, OnDestroy {
	private _util = inject(UtilService);
	private _ss = inject(StoreService);
	constructor() {}

	allocations = [];

	pageMode$ = new BehaviorSubject<'allocations'>('allocations');

	history = history;

	loading = true;

	destroy$ = new Subject<void>();

	agentsToGet = [];

	ngOnInit(): void {
		this.loadAllocations();
	}

	async loadAllocations() {
		await new Promise<void>(resolve => {
			if (this._ss.agentsOfSubmanager?.length) {
				this.agentsToGet = this._ss.agentsOfSubmanager;
				return resolve();
			}

			if (this._ss.CustomerInformation.Submanagers !== '1') {
				return resolve();
			}

			this._ss
				.getAdminAgents()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res == 'string') {
							alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית');
							this.history.back();
							return;
						}

						this.agentsToGet = res.recordset.map(obj => obj.Agent);
						this.agentsToGet.push(this._ss.AgentIdConnected);

						return resolve();
					},
					error: err => {
						alert('שגיאת שרת');
						this.history.back();
					},
				});
		});
		this._ss
			.getAllotcationReports()
			.pipe(
				switchMap(res => (typeof res === 'string' ? throwError(() => new Error(res)) : of(res))),
				takeUntil(this.destroy$),
			)
			.subscribe({
				next: res => {
					if (this.agentsToGet.length) {
						res.recordset = res.recordset.filter(alloc => this.agentsToGet.includes(alloc.agent));
					}

					this.allocations = res.recordset;
					this.loading = false;
				},
				error: err => {
					alert('ישנה תקלה בטעינת נתונים, אנא נסה שנית מאוחר יותר');
					this.history.back();
				},
			});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	valuesObject = {
		main: ['agent', 'agentname', 'productid', 'productname', 'fromdate', 'todate', 'muktze', 'nutzal', 'yetra', 'status'],
	} as const;

	translateForSort<T extends keyof typeof this.valuesObject = keyof typeof this.valuesObject>(value: typeof this.valuesObject[T][number], screen: T = Object.keys(this.valuesObject)[0] as T): void {
		let i: number,
			arrayToSort = this.allocations;

		i = this.valuesObject[screen].findIndex(arr => arr === value);

		if (i === undefined || i === -1) {
			console.log('i should never show');
			return;
		}

		this._util.sortWithIndex(value, i, arrayToSort);
	}
}
