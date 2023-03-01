import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, Validators } from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { Router } from '@angular/router';
import { decompress, compress } from 'lz-string';
import { Subject, debounceTime, takeUntil, catchError, throwError, BehaviorSubject } from 'rxjs';
import { ToNormalNumberPipe } from 'src/app/Pipes/to-normal-number.pipe';
import { ReceiptsService } from 'src/app/services/receipts.service';
import { StoreService } from 'src/app/services/store.service';
import filterCharacters from '../../Helpers/removeProblematicCharacters';

type filterType = {
	name: string;
	value: string;
};
@Component({
	selector: 'app-vehicles-table',
	templateUrl: './vehicles-table.component.html',
	styleUrls: ['./vehicles-table.component.scss'],
})
export class VehiclesTableComponent implements OnInit {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) {}

	AllClients = [];
	AllClients$ = new BehaviorSubject(this.AllClients);
	AllClientsSearch;

	Loading = false;
	Date = new Date();
	Status;

	SearchStyleHelp;

	HasMultipleCompanys;
	online;

	Datetwo;

	datedate = '';
	datetime = '';

	Admin;

	LoadingClient = false;

	windowWidth;

	destroy$ = new Subject<void>();

	carTypes: filterType[] = [
		{ name: 'פרטי', value: 'privet' },
		{ name: '4x4', value: 'suv' },
		{ name: 'משאית', value: 'truck' },
		{ name: 'מצ"ה', value: 'traktor' },
	];

	checkboxes: filterType[] = [
		{ name: 'חילוץ', value: 'recue' },
		{ name: 'שינוע', value: 'shinua' },
		{ name: 'פרונט', value: 'front' },
		{ name: 'TPMS', value: 'tpms' },
		{ name: 'שבת', value: 'shabat' },
	];

	searchBranchControl = new FormControl<string>('');
	carTypeControl = new FormControl<string[]>([]);
	checkboxesFormGroup = this._fb.group({
		...this.checkboxes.reduce((prev, curr) => {
			prev[curr.value] = new FormControl<boolean>(false);
			return prev;
		}, {}),
	});

	@ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

	async ngOnInit() {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.online = window.navigator.onLine;
		this.windowWidth = window.innerWidth;

		if (!localStorage.getItem('UserName') && !localStorage.getItem('AgentId')) this.router.navigate(['login']);

		if (localStorage.getItem('Admin') !== null) {
			this.Admin = localStorage.getItem('Admin');
		}

		this.online = window.navigator.onLine;

		this._ss.UserNameConnected = localStorage.getItem('UserName');
		this._ss.AgentIdConnected = localStorage.getItem('AgentId');

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		this._ss.getBranches().subscribe({
			next: (res: any) => {
				this.AllClients = res.recordset;
				this.AllClients$.next(this.AllClients);
			},
			error: err => {},
		});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	BackToHome() {
		this.router.navigate(['home']);
	}

	GeneralFunction() {}

	AllClientsHelpSort = [];

	ScrollUp() {
		window.scrollTo(0, 0);
		this.virtualScroll.scrollToIndex(0);
	}

	showPopup = false;
	shopRange = false;
	shopFilter = false;
	emptyResult = false;
	delivery = false;

	showEmptyResult(): void {
		this.emptyResult = true;
	}

	showDelivery(): void {
		this.delivery = true;
	}

	showHideMenu(value: boolean): void {
		this._ss.burgerMenu = value;

		if (value) {
			this._ss.headerAbsolute = value;
			this._ss.burgerMenuNoScroll = value;
		} else {
			setTimeout(() => {
				this._ss.headerAbsolute = value;
				this._ss.burgerMenuNoScroll = value;
			}, 1000);
		}
	}

	AllClientsHelp;

	searchBranches() {
		this.AllClients$.next(!this.searchBranchControl.value ? this.AllClients : this.AllClients.filter(ac => ac.mikumname.includes(this.searchBranchControl.value)));

		if (this.carTypeControl.value.length) {
			console.log('object');
			this.filterByCartypes();
		}

		if (Object.entries(this.checkboxesFormGroup.value).filter(v => v[1]).length) {
			console.log('object1');
			this.filterByCheckboxes();
		}

		console.log(this.carTypeControl.value, this.checkboxesFormGroup.value);
	}

	filterByCartypes() {
		const val = this.AllClients$.value;

		this.AllClients$.next(
			val.filter(ac => {
				for (const typ of this.carTypeControl.value) {
					if (this.validator(ac, typ)) {
						return true;
					}
				}
				return false;
			}),
		);
	}

	filterByCheckboxes() {
		const val = this.AllClients$.value;

		console.log(Object.entries(this.checkboxesFormGroup.value).filter(v => v[1]));

		this.AllClients$.next(
			val.filter(ac => {
				for (const chk of Object.entries(this.checkboxesFormGroup.value).filter(v => v[1])) {
					console.log(chk);
					if (this.validator(ac, chk[0])) {
						return true;
					}
				}
				return false;
			}),
		);
	}

	validator = (obj: { [key: string]: string }, prop: string): boolean => prop in obj && obj[prop] === 'Y';

	clearSearch() {
		this.searchBranchControl.reset();
		this.carTypeControl.reset();
		this.checkboxesFormGroup.reset();
		this.AllClients$.next(this.AllClients);
	}

	preventInteraction(e: MatCheckboxChange) {
		e.source.checked = !e.checked;
	}
}
