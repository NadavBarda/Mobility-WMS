import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { MatOptionSelectionChange } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { decompress } from 'lz-string';
import { Subject, BehaviorSubject, fromEvent, takeUntil, debounceTime, distinctUntilChanged, catchError, throwError, map, filter, Observable } from 'rxjs';
import { LikutFromSql, LikutMainSQL, LikutStatus, LikutSubSQL, LikutUsers } from 'src/app/Interfaces/likut';
import { TruckLoadingAssignmentTable, TruckLoadingDisplay, TruckLoadingMainSQL, TruckLoadingUsers } from 'src/app/Interfaces/truck-loading';
import { LikutService } from 'src/app/services/likut.service';
import { LoadingService } from 'src/app/services/loading.service';
import { StoreService } from 'src/app/services/store.service';
import { TextService } from 'src/app/services/text.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { TEUDA_TYPES } from '../clients/clients.component';

type LikutDisplay = {
	teudot: LikutFromSql[];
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
};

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
};

@Component({
	selector: 'app-likut-reports',
	templateUrl: './likut-reports.component.html',
	styleUrls: ['./likut-reports.component.scss'],
})
export class LikutReportsComponent implements OnInit, OnDestroy {
	constructor(
		public _ss: StoreService,
		private _router: Router,
		private _fb: FormBuilder,
		public _likut: LikutService,
		public _truckLoading: TruckLoadingService,
		private _loading: LoadingService,
		private _snackbar: MatSnackBar,
		public _text: TextService,
		private _util: UtilService,
	) {}

	minDate = new Date();

	form = this._fb.nonNullable.group({
		FromDate: ['', Validators.required],
		ToDate: ['', [Validators.required, Validators.min(this.minDate.getTime())]],
		Agent: [<string[]>[]],
		Status: [<string[]>[]],
		ClientSearch: [''],
	});

	agentsToFilter = [];
	statusesToFilter = [];

	agentsToAssign: LikutUsers[] = [];

	Admin;

	windowWidth: number;
	history = history;

	showFilterPopup = false;

	destroy$: Subject<void> = new Subject();

	AllClients: Record<string, { Client_Name: string; Client_Id: string }> = {};

	isLikut = location.pathname.includes('likut');
	isTruckLoading = location.pathname.includes('truck-loading');

	AllProducts;
	isManageSpecificStatuses = location.pathname.includes('-part');
	isAssignmentOfLikut = location.pathname.includes('-assignment');
	isNotFulfilled = location.pathname.includes('-not-fulfilled');
	isNoStatus = location.pathname.includes('-no-status');

	allTeudot: LikutFromSql[] = [];
	allTeudotObject$: BehaviorSubject<Record<string, LikutFromSql[]>> = new BehaviorSubject({});
	teudotDisplay$: BehaviorSubject<LikutDisplay[]> = new BehaviorSubject([]);

	allTeudotNewRoutes: LikutMainSQL[] = [];
	allTeudotNewRoutesObject$: BehaviorSubject<Record<string, LikutMainSQL[]>> = new BehaviorSubject({});
	teudotDisplayNewRoute$: BehaviorSubject<LikutDisplayNewRoute[]> = new BehaviorSubject([]);

	truckLoadingAllAssignments$: BehaviorSubject<TruckLoadingAssignmentTable[]> = new BehaviorSubject([]);
	truckLoadingAllUsers$: BehaviorSubject<TruckLoadingUsers[]> = new BehaviorSubject([]);

	scrollY = 0;

	tableHeight: string | number = '';

	openedLikut$ = new BehaviorSubject<LikutFromSql[]>([]);
	openedLikutNewRoute$ = new BehaviorSubject<{ main: LikutMainSQL; sub: LikutSubSQL[] }>(undefined);
	openedTruckLoading$: BehaviorSubject<TruckLoadingMainSQL[]> = new BehaviorSubject([]);
	isLikutViewPopupOpen$ = this.openedLikut$.pipe(map(value => value.length));
	isLikutViewPopupOpenNewRoutes$ = this.openedLikutNewRoute$.pipe(map(value => value));
	isTruckLoadingPopupOpen$ = this.openedTruckLoading$.pipe(map(value => value.length));

	doesOpenedLikutHaveAnyRemarks$ = this.openedLikut$.pipe(filter(likut => Boolean(likut[0]?.TeudaRemark || likut[0]?.MelaketRemark || likut[0]?.CheckerRemark)));
	isChangeStatusesPopupConfirmationOpen$ = new BehaviorSubject(false);

	checkboxState: { [teudaNum: string]: boolean } = {};

	showQuantity = this._ss.CustomerInformation.LikutType === '0' || this._ss.CustomerInformation.LikutType === '1';
	showPackQuantity = this._ss.CustomerInformation.LikutType === '0' || this._ss.CustomerInformation.LikutType === '2';
	showLikutExtra1 = this._ss.CustomerInformation.LikutRemarkExtra1 === '1';

	teudaNumsToChangeStatus: string[] = [];

	title = this._text.store.manageTaskReportTitle;

	@ViewChild('teudotTableNames') rightSideOfPopup: ElementRef<HTMLTableCellElement>;

	async ngOnInit() {
		this._ss.OneClientInfoDebt = null;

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
			this._router.navigate(['login']);
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		this.windowWidth = window.innerWidth;

		// TODO - check if this is needed, window width is changed only in development
		fromEvent(window, 'resize')
			.pipe(takeUntil(this.destroy$))
			.subscribe((evt: any) => {
				this.windowWidth = evt.currentTarget.innerWidth;
			});

		this.handleTitle();
		this.overrideTableHeaders();
		window.scrollTo(0, 0);

		await this.updateLikut();

		this.form.controls.FromDate.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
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

	shouldClientCardPopupShow = false;

	openClientCardPopup(teuda) {
		// this.scrollY = scrollY;
		// const client = this.allClients.find(ac => ac.Client_Name == teuda.Client_Name);
		// if (client) {
		// 	document.body.classList.add('no-scroll');
		// 	this.shouldClientCardPopupShow = true;
		// 	this._ss.OneClientInfo = client;
		// 	setTimeout(() => {
		// 		window.scrollTo({ top: this.scrollY });
		// 	}, 0);
		// }
	}

	handleChangeLikutPopup(stateToChange: 'open' | 'close', likut?: LikutFromSql[]) {
		if (stateToChange === 'open') {
			this.openedLikut$.next(likut);
			document.body.classList.add('no-scroll');

			console.log(likut);

			setTimeout(() => {
				this.rightSideOfPopup.nativeElement.scrollIntoView();
			}, 0);
		}
		if (stateToChange === 'close') {
			this.openedLikut$.next([]);
			this.openedTruckLoading$.next([]);
			this.openedLikutNewRoute$.next(undefined);
			document.body.classList.remove('no-scroll');
		}
	}

	handleGetLikutDetails(task: LikutDisplayNewRoute) {
		const teudanumArray = [task.TeudaNum];
		this.pipeADestroyer(this._ss.getLikutByTeudaNumSub(teudanumArray)).subscribe({
			next: res => {
				if (typeof res === 'string') {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
					return;
				}

				this.openedLikutNewRoute$.next({ sub: res.recordset, main: this.allTeudotNewRoutesObject$.value[task.TeudaNum][0] });
				document.body.classList.add('no-scroll');

				setTimeout(() => {
					this.rightSideOfPopup.nativeElement.scrollIntoView();
				}, 0);
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	handleGetTruckLoadingWaveDetails(wave: string) {
		this.pipeADestroyer(this._truckLoading.getAllTruckLoadingTasksForMain('assignment', wave)).subscribe({
			next: res => {
				if (typeof res === 'string') {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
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
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	dateInvalid = false;

	handleDateChange(val) {
		if (val == 'from') {
			this.dateInvalid = this.form.controls.FromDate.invalid || this.form.controls.ToDate.invalid;
			console.log({ dateInvalid: this.dateInvalid, from: this.form.controls.FromDate.invalid, to: this.form.controls.ToDate.invalid });
		} else {
			if (!this.form.controls.FromDate.value || new Date(this.form.controls.FromDate.value).getTime() > new Date(this.form.controls.ToDate.value).getTime()) {
				const msg = !this.form.controls.FromDate.value ? "ערך 'מתאריך' אינו תקין" : "ערך 'עד תאריך' אינו יכול להיות קטן מערך 'מתאריך'";
				alert(msg);
				this.dateInvalid = true;
				this.form.controls.ToDate.reset();
			} else {
				this.dateInvalid = false;
			}
		}
	}

	handleAdvancedSearch() {
		this.refreshSubject('teudotDisplay');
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

	async updateLikut() {
		this._ss.closeMenu();
		await new Promise<void>((resolve, reject) => {
			this._loading.changeLoadingStatuses({ newMessage: `${this._text.store.updatingTasks}...` });

			if (this.isAssignmentOfLikut) {
				this.getAllUnassigned();
				if (this.isTruckLoading) {
					this.overrideTableHeaders('assignment');
					this.getTruckUsers();
					return resolve();
				}
				this.getMelaketUsers();
				return resolve();
			}
			if (this.isNotFulfilled) {
				this.getAllNotFulfilled();

				return resolve();
			}

			if (this.isNoStatus) {
				this.overrideTableHeaders('no-status');
				this.getAllNoStatus();
				return resolve();
			}

			if (this.isManageSpecificStatuses && this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
				this.getAllAfterCheckerChecked();
				return resolve();
			}

			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
				this.pipeADestroyer(this._ss.getAllForLikutReport('all-history')).subscribe({
					next: res => {
						if (typeof res === 'string') return resolve();

						this.allTeudotNewRoutes = res.recordset;

						this.agentsToFilter = [...new Set(this.allTeudot.map(teuda => teuda.User_Name))];
						this.statusesToFilter = [...new Set(this.allTeudot.map(teuda => teuda.LikutStatus))];

						console.log(res);

						resolve();
					},
					error: () => {
						alert(this._text.store.taskConnectionError);
						this._router.navigate(['home'], { replaceUrl: true });
					},
				});
				return;
			}

			this.pipeADestroyer(this._ss.getAllTeudotForLikut({ from: 2 })).subscribe({
				next: res => {
					if (typeof res === 'string') return resolve();

					this.allTeudot = res.recordset;

					this.agentsToFilter = [...new Set(this.allTeudot.map(teuda => teuda.User_Name))];
					this.statusesToFilter = [...new Set(this.allTeudot.map(teuda => teuda.LikutStatus))];

					console.log(res);

					resolve();
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
				},
			});
		});

		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.buildAllTeudotObject('likutNewRoutes');

			this.refreshSubjectNewLikutRoutes('teudotDisplay');

			this.refreshSubjectNewLikutRoutes('totalLikut');

			return;
		}

		this.buildAllTeudotObject('likut');

		this.refreshSubject('teudotDisplay');

		this.refreshSubject('totalLikut');
	}

	getTruckUsers() {
		this.pipeADestroyer(this._truckLoading.getAllTruckLoadingUsers()).subscribe({
			next: res => {
				if (typeof res === 'string') return;
				this.truckLoadingAllUsers$.next(res.recordset);
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	getAllUnassigned() {
		if (this.isTruckLoading) {
			this.pipeADestroyer(this._truckLoading.getTruckAssignment()).subscribe({
				next: res => {
					if (typeof res === 'string') return;
					this.truckLoadingAllAssignments$.next(res.recordset);
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
				},
			});

			return;
		}

		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.pipeADestroyer(this._ss.getAllForLikutReport('unassigned')).subscribe({
				next: res => {
					if (typeof res === 'string') return;
					this.allTeudotNewRoutes = res.recordset;

					this.buildAllTeudotObject('likutNewRoutes');

					this.refreshSubjectNewLikutRoutes('teudotDisplay');

					this.refreshSubjectNewLikutRoutes('totalLikut');
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
				},
			});
			return;
		}

		this.pipeADestroyer(this._ss.getAllLikutUnassigned()).subscribe({
			next: res => {
				if (typeof res === 'string') return;
				this.allTeudot = res.recordset;

				this.buildAllTeudotObject('likut');

				this.refreshSubject('teudotDisplay');

				this.refreshSubject('totalLikut');
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	getAllNotFulfilled() {
		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.pipeADestroyer(this._ss.getAllForLikutReport('not-fulfilled')).subscribe({
				next: res => {
					if (typeof res === 'string') return;
					this.allTeudotNewRoutes = res.recordset;

					this.buildAllTeudotObject('likutNewRoutes');

					this.refreshSubjectNewLikutRoutes('teudotDisplay');

					this.refreshSubjectNewLikutRoutes('totalLikut');
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
				},
			});
			return;
		}
		this.pipeADestroyer(this._ss.getAllLikutNotFulfilled()).subscribe({
			next: res => {
				if (typeof res === 'string') return;
				this.allTeudot = res.recordset;

				this.buildAllTeudotObject('likut');

				this.refreshSubject('teudotDisplay');

				this.refreshSubject('totalLikut');
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	getAllNoStatus() {
		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.pipeADestroyer(this._ss.getAllForLikutReport('no-status')).subscribe({
				next: res => {
					if (typeof res === 'string') return;
					this.allTeudotNewRoutes = res.recordset;

					this.buildAllTeudotObject('likutNewRoutes');

					this.refreshSubjectNewLikutRoutes('teudotDisplay');

					this.refreshSubjectNewLikutRoutes('totalLikut');
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
					this._router.navigate(['home'], { replaceUrl: true });
				},
			});
			return;
		}

		this.pipeADestroyer(this._ss.getAllLikutNoStatus()).subscribe({
			next: res => {
				if (typeof res === 'string') return;
				this.allTeudot = res.recordset;

				this.buildAllTeudotObject('likut');

				this.refreshSubject('teudotDisplay');

				this.refreshSubject('totalLikut');
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	getMelaketUsers() {
		this.pipeADestroyer(this._ss.getAllLikutUsers()).subscribe({
			next: res => {
				if (typeof res === 'string') return;

				this.agentsToAssign = res.recordset;
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	getAllAfterCheckerChecked() {
		this.pipeADestroyer(this._ss.getAllForLikutReport('all-after-checker')).subscribe({
			next: res => {
				if (typeof res === 'string') return;
				this.allTeudotNewRoutes = res.recordset;

				this.buildAllTeudotObject('likutNewRoutes');

				this.refreshSubjectNewLikutRoutes('teudotDisplay');

				this.refreshSubjectNewLikutRoutes('totalLikut');
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
				this._router.navigate(['home'], { replaceUrl: true });
			},
		});
	}

	refreshSubject(type: 'teudotDisplay' | 'totalLikut') {
		const displayTheseStatusesSet = new Set<string>();
		const agentsSet = new Set<string>();
		const statusesSet = new Set<string>();
		const day = Time.hour * 24;

		if (this.isManageSpecificStatuses) {
			displayTheseStatusesSet.add('3');
		} else {
			displayTheseStatusesSet.add('0');
			displayTheseStatusesSet.add('1');
			displayTheseStatusesSet.add('2');
			displayTheseStatusesSet.add('3');
			displayTheseStatusesSet.add('4');
			displayTheseStatusesSet.add('5');
			displayTheseStatusesSet.add('6');
		}

		const values = Object.values(this.allTeudotObject$.value).map(teudot => {
			const innerValues = teudot[0];
			const { Client_Id, LikutStatus, Client_Name, LikutDate, User_Name, TeudaNum, TotalLines, TeudaCreateDate, TeudaSupplyDate } = innerValues;

			agentsSet.add(User_Name);
			statusesSet.add(LikutStatus);

			let areAllQuantitiesCollected;

			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value && this.isNotFulfilled) {
				areAllQuantitiesCollected = false;
			} else {
				if (this.isLikutMainOrOldRoute(teudot)) {
					areAllQuantitiesCollected =
						//@ts-ignore
						teudot.filter(teuda => (teuda.LikutQty === teuda.TeudaQuantity || !this.showQuantity) && (teuda.LikutPackQty === teuda.TeudaPackQuantity || !this.showPackQuantity)).length ===
						teudot.length;
				}
			}

			return { Client_Id, LikutStatus, Client_Name, LikutDate, User_Name, TeudaNum, TotalLines, teudot, areAllQuantitiesCollected, TeudaCreateDate, TeudaSupplyDate };
		});

		this.agentsToFilter = [...agentsSet];
		this.statusesToFilter = [...statusesSet].sort((a, b) => +a - +b);

		if (type === 'teudotDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const { FromDate, ToDate, Agent, Status } = this.form.value;

			const filteredValues = (
				!len
					? values
					: values.filter(teuda => {
							if (len && len <= 2) {
								if (
									(teuda.Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
									(teuda.Client_Id ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
									(teuda.TeudaNum ?? '').toLowerCase().slice(0, len) === clientSearchValue
								) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = teuda.Client_Name.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = teuda.Client_Id.replace(/\s/g, '').toLowerCase(),
									teudaNum = teuda.TeudaNum.toLowerCase();

								if (typeof clientNameWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string' && typeof teudaNum === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if (
											(clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1) ||
											(teudaNum && teudaNum.indexOf(splitValue[j]) > -1)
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
				.filter(value => {
					if (this.isNoStatus) {
						if (
							FromDate &&
							ToDate &&
							!(
								(new Date(value.TeudaCreateDate).getTime() >= new Date(FromDate).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds &&
									new Date(value.TeudaCreateDate).getTime() <= new Date(ToDate).getTime() + day - new Date().getTimezoneOffset() * Time.minuteInMilliseconds) ||
								(new Date(value.TeudaSupplyDate).getTime() >= new Date(FromDate).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds &&
									new Date(value.TeudaSupplyDate).getTime() <= new Date(ToDate).getTime() + day - new Date().getTimezoneOffset() * Time.minuteInMilliseconds)
							)
						)
							return false;
						return true;
					}
					if (
						(Agent.length && !Agent.includes(value.User_Name)) ||
						(Status.length && !Status.includes(value.LikutStatus)) ||
						(FromDate &&
							ToDate &&
							!(
								new Date(value.LikutDate).getTime() >= new Date(FromDate).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds &&
								new Date(value.LikutDate).getTime() <= new Date(ToDate).getTime() + day - new Date().getTimezoneOffset() * Time.minuteInMilliseconds
							))
					)
						return false;
					return true;
				})
				.reduce((p, c) => {
					p[c.TeudaNum] = c;
					return p;
				}, {});

			if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			}

			this.teudotDisplay$.next(
				this.isNoStatus
					? values
							.filter(cl => {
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
							.map(cl => ({ ...cl, teudot: cl.teudot as LikutFromSql[] }))
					: values
							.filter(cl => {
								return filteredValues[cl.TeudaNum] && displayTheseStatusesSet.has(cl.LikutStatus);
							})
							.sort((a, b) => {
								// order by LikutStatus, LikutDate
								const num = +a.LikutStatus - +b.LikutStatus;

								if (!num) {
									return +new Date(a.LikutDate) - +new Date(b.LikutDate);
								}

								return num;
							}),
			);
		}

		if (type === 'totalLikut') {
			// const filtered = values.filter(cl => displayTheseStatusesSet.has(cl.LikutStatus));
			// // this.totalLikut$.next(filtered.length);
			// const completedStatusArray = new Set();
			// if (this._likut.isMelaketAgent) {
			// 	completedStatusArray.add('2');
			// }
			// if (this._likut.isCheckerAgent) {
			// 	completedStatusArray.add('3');
			// }
			// // this.totalLikutCompleted$.next(filtered.filter(likut => completedStatusArray.has(likut.status)).length);
		}
	}

	refreshSubjectNewLikutRoutes(type: 'teudotDisplay' | 'totalLikut') {
		const agentsSet = new Set<string>();
		const statusesSet = new Set<string>();
		const day = Time.hour * 24;

		const values = Object.values(this.allTeudotNewRoutesObject$.value).map(teudot => {
			const innerValues = teudot[0];
			const { Client_Id, LikutStatus, Client_Name, LikutDate, User_Name, TeudaNum, TotalLines, TeudaCreateDate, TeudaSupplyDate } = innerValues;

			agentsSet.add(User_Name);
			statusesSet.add(LikutStatus);

			let areAllQuantitiesCollected = true;

			if (this.isNotFulfilled) {
				areAllQuantitiesCollected = false;
			}

			return {
				Client_Id,
				LikutStatus,
				Client_Name,
				LikutDate,
				User_Name,
				TeudaNum,
				TotalLines,
				teudot: [...new Set(teudot.map(t => t.TeudaNum))],
				areAllQuantitiesCollected,
				TeudaCreateDate,
				TeudaSupplyDate,
			};
		});

		this.agentsToFilter = [...agentsSet];
		this.statusesToFilter = [...statusesSet].sort((a, b) => +a - +b);

		if (type === 'teudotDisplay') {
			const clientSearchValue: string = this.form.controls['ClientSearch'].value?.toLowerCase?.();
			const len = clientSearchValue?.length;
			const { FromDate, ToDate, Agent, Status } = this.form.value;

			const filteredValues = (
				!len
					? values
					: values.filter(teuda => {
							if (len && len <= 2) {
								if (
									(teuda.Client_Name ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
									(teuda.Client_Id ?? '').toLowerCase().slice(0, len) === clientSearchValue ||
									(teuda.TeudaNum ?? '').toLowerCase().slice(0, len) === clientSearchValue
								) {
									return true;
								}
								return false;
							}
							if (len > 2) {
								const splitValue = clientSearchValue.split(' ');

								let counter = 0;

								const clientNameWithoutSpaces = teuda.Client_Name.replace(/\s/g, '').toLowerCase(),
									clientidWitoutSpaces = teuda.Client_Id.replace(/\s/g, '').toLowerCase(),
									teudaNum = teuda.TeudaNum.toLowerCase();

								if (typeof clientNameWithoutSpaces === 'string' && typeof clientidWitoutSpaces === 'string' && typeof teudaNum === 'string') {
									for (let j = 0; j < splitValue.length; j++) {
										if (
											(clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
											(clientidWitoutSpaces && clientidWitoutSpaces.indexOf(splitValue[j]) > -1) ||
											(teudaNum && teudaNum.indexOf(splitValue[j]) > -1)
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
				.filter(value => {
					if (this.isNoStatus) {
						if (
							FromDate &&
							ToDate &&
							!(
								(new Date(value.TeudaCreateDate).getTime() >= new Date(FromDate).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds &&
									new Date(value.TeudaCreateDate).getTime() <= new Date(ToDate).getTime() + day - new Date().getTimezoneOffset() * Time.minuteInMilliseconds) ||
								(new Date(value.TeudaSupplyDate).getTime() >= new Date(FromDate).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds &&
									new Date(value.TeudaSupplyDate).getTime() <= new Date(ToDate).getTime() + day - new Date().getTimezoneOffset() * Time.minuteInMilliseconds)
							)
						)
							return false;
						return true;
					}
					if (
						(Agent.length && !Agent.includes(value.User_Name)) ||
						(Status.length && !Status.includes(value.LikutStatus)) ||
						(FromDate &&
							ToDate &&
							!(
								new Date(value.LikutDate).getTime() >= new Date(FromDate).getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds &&
								new Date(value.LikutDate).getTime() <= new Date(ToDate).getTime() + day - new Date().getTimezoneOffset() * Time.minuteInMilliseconds
							))
					)
						return false;
					return true;
				})
				.reduce((p, c) => {
					p[c.TeudaNum] = c;
					return p;
				}, {});

			this.teudotDisplayNewRoute$.next(
				this.isNoStatus
					? values
							.filter(cl => {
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
							.filter(cl => {
								return filteredValues[cl.TeudaNum];
							})
							.sort((a, b) => {
								// order by LikutStatus, LikutDate
								const num = +a.LikutStatus - +b.LikutStatus;

								if (!num) {
									return +new Date(a.LikutDate) - +new Date(b.LikutDate);
								}

								return num;
							}),
			);
		}

		if (type === 'totalLikut') {
			// const filtered = values.filter(cl => displayTheseStatusesSet.has(cl.LikutStatus));
			// // this.totalLikut$.next(filtered.length);
			// const completedStatusArray = new Set();
			// if (this._likut.isMelaketAgent) {
			// 	completedStatusArray.add('2');
			// }
			// if (this._likut.isCheckerAgent) {
			// 	completedStatusArray.add('3');
			// }
			// // this.totalLikutCompleted$.next(filtered.filter(likut => completedStatusArray.has(likut.status)).length);
		}
	}

	resetForm() {
		for (const control of Object.values(this.form.controls)) {
			control.reset();
		}
	}

	handleOpenStatusChangePopup() {
		const teudaNums = Object.entries(this.checkboxState).filter(entry => entry[1]);
		if (!teudaNums.length) {
			alert(this._text.store.noStatusChecked);
			return;
		}

		this.teudaNumsToChangeStatus = teudaNums.map(entry => entry[0]);

		this.isChangeStatusesPopupConfirmationOpen$.next(true);
	}

	changeStatusForTheseLikut() {
		if (this.isNoStatus) {
			this.changeStatusForTheseLikutFromNoStatus();
			return;
		}
		this.isChangeStatusesPopupConfirmationOpen$.next(false);

		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.pipeADestroyer(this._ss.patchMainAndTaskForLikut('confirm-checker', this.teudaNumsToChangeStatus)).subscribe({
				next: res => {
					if (typeof res === 'string') return alert(this._text.store.couldntPatch);

					this.teudaNumsToChangeStatus = [];
					this.checkboxState = {};

					this.getAllAfterCheckerChecked();

					this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
						direction: 'rtl',
						panelClass: ['snack-bar'],
					});
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
				},
			});
			return;
		}
		this.pipeADestroyer(this._ss.patchChangeStatusLikut(this.teudaNumsToChangeStatus, '4', { from: 2 })).subscribe({
			next: res => {
				if (typeof res === 'string') return alert(this._text.store.couldntPatch);

				this.allTeudot = res.recordset;

				this.agentsToFilter = [...new Set(this.allTeudot.map(teuda => teuda.User_Name))];
				this.statusesToFilter = [...new Set(this.allTeudot.map(teuda => teuda.LikutStatus))];

				console.log(res);

				this.buildAllTeudotObject('likut');

				this.refreshSubject('teudotDisplay');

				this.refreshSubject('totalLikut');

				this.teudaNumsToChangeStatus = [];
				this.checkboxState = {};

				this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
					direction: 'rtl',
					panelClass: ['snack-bar'],
				});
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
			},
		});
	}

	changeStatusForTheseLikutFromNoStatus() {
		this.isChangeStatusesPopupConfirmationOpen$.next(false);
		if (this._likut.isLikutAppActiveWithAlternateRoutes$.value) {
			this.pipeADestroyer(this._ss.patchMainAndTaskForLikut('assign-status-from-null-to-activate', this.teudaNumsToChangeStatus)).subscribe({
				next: res => {
					if (typeof res === 'string') return alert(this._text.store.couldntPatch);

					this.teudaNumsToChangeStatus = [];
					this.checkboxState = {};

					this.getAllNoStatus();

					this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
						direction: 'rtl',
						panelClass: ['snack-bar'],
					});
				},
				error: () => {
					alert(this._text.store.taskConnectionError);
				},
			});
			return;
		}
		this.pipeADestroyer(this._ss.assignStatusFromNull(this.teudaNumsToChangeStatus)).subscribe({
			next: res => {
				if (typeof res === 'string') return alert(this._text.store.couldntPatch);

				this.allTeudot = res.recordset;

				console.log(res);

				this.buildAllTeudotObject('likut');

				this.refreshSubject('teudotDisplay');

				this.refreshSubject('totalLikut');

				this.teudaNumsToChangeStatus = [];
				this.checkboxState = {};

				this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
					direction: 'rtl',
					panelClass: ['snack-bar'],
				});
			},
			error: () => {
				alert(this._text.store.taskConnectionError);
			},
		});
	}

	assignThisLikutToSelectedUser(ev: MatSelectChange, teuda: LikutDisplay) {
		const user = ev.source.value;
		const teudanum = teuda.TeudaNum;

		this.pipeADestroyer(this._ss.assignTeuda(teudanum, user)).subscribe({
			next: res => {
				if (typeof res === 'string') return alert(this._text.store.couldntPatch);

				this.getAllUnassigned();

				this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
					direction: 'rtl',
					duration: 3000,
					panelClass: ['snack-bar'],
				});
			},
			error: () => {
				alert(this._text.store.couldntPatch);
			},
		});
	}

	assignLikutNewRoute(ev: MatSelectChange, teudanum: string) {
		const user = ev.source.value;
		this.pipeADestroyer(this._ss.assignLikutToUserNewRoute(teudanum, user)).subscribe({
			next: res => {
				if (typeof res === 'string') return alert(this._text.store.couldntPatch);

				this.getAllUnassigned();

				this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
					direction: 'rtl',
					duration: 3000,
					panelClass: ['snack-bar'],
				});
			},
			error: () => {
				alert(this._text.store.couldntPatch);
			},
		});
	}

	assignNewTruckLoading(ev: MatSelectChange, Extra4: string) {
		const AssignTo = ev.source.value;
		this.pipeADestroyer(this._truckLoading.assignTaskToUser({ AssignTo, Extra4 })).subscribe({
			next: res => {
				if (typeof res === 'string') return alert(this._text.store.couldntPatch);

				this.getAllUnassigned();

				this._snackbar.open(this._text.store.taskUpdatedSuccess, 'סגור', {
					direction: 'rtl',
					duration: 3000,
					panelClass: ['snack-bar'],
				});
			},
			error: () => {
				alert(this._text.store.couldntPatch);
			},
		});
	}

	ClearClientSearch() {
		this.resetForm();
		this.refreshSubject('teudotDisplay');
	}

	SearchClient() {
		this.refreshSubject('teudotDisplay');
	}

	buildAllTeudotObject(mode: 'likut' | 'likutNewRoutes') {
		if (mode === 'likutNewRoutes') {
			this.allTeudotNewRoutesObject$.next(
				this.allTeudotNewRoutes.reduce((p, c) => {
					p[c.TeudaNum] ||= [];
					p[c.TeudaNum].push(c);
					return p;
				}, {}),
			);

			return;
		}
		this.allTeudotObject$.next(
			this.allTeudot.reduce((p, c) => {
				p[c.TeudaNum] ||= [];
				p[c.TeudaNum].push(c);
				return p;
			}, {}),
		);
	}

	handleTitle() {
		if (this.isManageSpecificStatuses) {
			this.title = this._text.store.manageCertainStatusReportTitle;
			return;
		}

		if (this.isAssignmentOfLikut) {
			this.title = this._text.store.taskAssignmentReport;
			return;
		}

		if (this.isNotFulfilled) {
			this.title = this._text.store.manageNotFulfilled;
			return;
		}
		if (this.isNoStatus) {
			this.title = this._text.store.manageNoStatus;
		}
	}

	overrideTableHeaders(to: 'default' | 'no-status' | 'assignment' = 'default') {
		if (to === 'default') {
			this._text.store.manageReportTableHeaders1 = ['תעודה', 'שם לקוח', 'שם מלקט', 'תאריך', 'שעה', 'שורות', 'סטטוס', 'אשר', 'בחר מלקט'];
		}

		if (to === 'no-status') {
			this._text.store.manageReportTableHeaders1 = ['תעודה', 'שם לקוח', 'ת. הזמנה', 'ת. אספקה', 'שורות', 'אשר'];
		}

		if (to === 'assignment') {
			if (this.isTruckLoading) {
				this._text.store.manageReportTableHeaders1 = ['גל', 'מספר', 'שיוך'];
			}
		}
	}

	pipeADestroyer<T>(storeServiceMethod: Observable<T>) {
		return this._util.pipeASubjectDestoryer(storeServiceMethod, this.destroy$);
	}

	// template type narrowers
	isLikutMainOrOldRoute(likut): likut is LikutFromSql {
		return 'LikutQty' in likut;
	}
}
