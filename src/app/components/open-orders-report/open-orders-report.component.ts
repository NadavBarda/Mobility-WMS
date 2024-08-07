import { AfterViewInit, Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, fromEvent, takeUntil, map, Observable, combineLatest, startWith, shareReplay, switchMap, merge, of } from 'rxjs';
import { LikutConcentratedLine, LikutMainSQL, LikutStatus, LikutSubSQL, LikutUsers } from 'src/app/Interfaces/likut';
import { ResponseFromExpress } from 'src/app/Interfaces/SQL-interfaces';
import { AllClients } from 'src/app/Interfaces/SQL-morning-responses';
import { TruckDistributionManageReturnResponse, TruckDistributionNotFulfilled, TruckDistributionPODSupplied, TruckDistributionSubSQL } from 'src/app/Interfaces/truck-distribution';
import { TruckLoadingAssignmentTable, TruckLoadingMainSQL, TruckLoadingUsers } from 'src/app/Interfaces/truck-loading';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { LikutService } from 'src/app/services/likut.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { genericSearchingFunction, genericSearchingFunctionWithoutNullChecks } from 'src/app/Utility/functions';
import { environment } from 'src/environments/environment';

import { StorageService } from 'src/app/services/storage.service';
import { AlertService } from 'src/app/services/alert.service';
import { FormattedLog } from 'src/app/Utility/FormattedConsole';
import { HttpClient, HttpParams } from '@angular/common/http';
import { OpenOrdersResponse } from 'src/app/Interfaces/SQL-reports-responses';

@Component({
	selector: 'app-open-orders-report',
	templateUrl: './open-orders-report.component.html',
	styleUrls: ['./open-orders-report.component.scss'],
})
export class OpenOrdersReportComponent implements OnInit, OnDestroy, AfterViewInit {
	private _ss = inject(StoreService);
	private _text = inject(TextService);
	private _util = inject(UtilService);

	private router = inject(Router);
	private fb = inject(FormBuilder);
	private _loading = inject(LoadingService);
	private _bottomPopup = inject(BottomPopupService);
	private _storage = inject(StorageService);
	private _alert = inject(AlertService);
	private http = inject(HttpClient);
	constructor() {}

	form = this.fb.nonNullable.group({
		search: [''],
	});

	pageMode$ = new BehaviorSubject<'open-orders' | 'open-orders-admin'>('open-orders');

	openedOrderSelected$ = new BehaviorSubject<OpenOrdersResponse[] | null>(null);
	shouldDisplayPopup$ = this.openedOrderSelected$.pipe(map(val => !!val?.length));

	openOrders$ = new BehaviorSubject<OpenOrdersResponse[]>([]);
	openOrdersDisplay$ = combineLatest([this.openOrders$, this.form.controls.search.valueChanges.pipe(startWith(''))]).pipe(
		map(([orders, search]) => {
			if (!search) {
				return orders;
			}

			return orders.filter(order => {
				return order.ClientName.includes(search) || order.ClientId.includes(search) || order.OrderNum.includes(search);
			});
		}),
		map(orders =>
			Object.values(
				orders.reduce((acc, order) => {
					acc[order.OrderNum] ||= [];
					acc[order.OrderNum].push(order);

					return acc;
				}, {} as Record<string, OpenOrdersResponse[]>),
			),
		),
	);
	totalDisplayed$ = this.openOrdersDisplay$.pipe(map(orders => orders.length));
	destroy$: Subject<void> = new Subject();

	title$ = this.pageMode$.pipe(
		map(mode => {
			switch (mode) {
				case 'open-orders':
				case 'open-orders-admin':
					return 'תעודות שלא סופקו';

				default:
					return '';
			}
		}),
	);

	@ViewChild('thead') thead: ElementRef<HTMLTableSectionElement>;
	@ViewChild('dynamicHeightTBody') dynamicHeightTBody: ElementRef<HTMLTableSectionElement>;
	@ViewChild('header') header: ElementRef<HTMLElement>;

	ngOnInit(): void {
		if (location.pathname.includes('admin')) {
			this.pageMode$.next('open-orders-admin');
		}

		this.fetchOpenOrders();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	ngAfterViewInit(): void {
		const thead = this.thead.nativeElement;
		const tbody = this.dynamicHeightTBody.nativeElement;
		const header = this.header.nativeElement;

		if (!thead || !tbody || !header) return;

		const zoom = num => (window.innerWidth > 767 && window.innerWidth < 1100 ? num / 1.5 : num);

		tbody.style.setProperty('--dynamic-height', `${zoom(window.innerHeight - thead.clientHeight - header.clientHeight)}px`);
	}

	goBack() {
		history.back();
	}

	restart() {
		location.reload();
	}

	togglePopupState(order: OpenOrdersResponse[] | null = null) {
		this.openedOrderSelected$.next(order);
	}

	fetchOpenOrders() {
		let agent: string;
		if (this.pageMode$.value === 'open-orders') {
			agent = this._ss.AgentIdConnected || localStorage.getItem('AgentId');
		}

		this._ss
			.getOpenedOrders({ agentId: agent })
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string') {
						alert('לא ניתן להביא נתונים מהשרת');
						this.goBack();
						return;
					}

					this.openOrders$.next(res.recordset);
				},
				error: err => {
					console.error(err);
				},
			});
	}
}
