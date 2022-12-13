import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { decompress } from 'lz-string';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';

type Special = {
	id: number;
	specialID: number;
	name: string;
	startDate: Date;
	endDate: Date;
	status: boolean;
	productID: number;
	stock: number;
	clientID: number;
	company: number;
	packs: number;
	units: number;
	price: number;
};

type SpecialHash = {
	[specialID: number]: Special;
};

const specialMock: Special[] = [
	{
		id: 1,
		specialID: 1,
		name: 'מבצע דמה 1',
		startDate: new Date(),
		endDate: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
		status: false,
		productID: 1,
		stock: 50,
		clientID: 1,
		company: 1,
		packs: 0,
		units: 10,
		price: 10,
	},
	{
		id: 2,
		specialID: 1,
		name: 'מבצע דמה 1',
		startDate: new Date(),
		endDate: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
		status: false,
		productID: 2,
		stock: 50,
		clientID: 1,
		company: 1,
		packs: 0,
		units: 5,
		price: 20,
	},
	{
		id: 3,
		specialID: 2,
		name: 'מבצע דמה 2',
		startDate: new Date(),
		endDate: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
		status: true,
		productID: 2,
		stock: 50,
		clientID: 1,
		company: 1,
		packs: 0,
		units: 5,
		price: 20,
	},
	{
		id: 4,
		specialID: 2,
		name: 'מבצע דמה 2',
		startDate: new Date(),
		endDate: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
		status: true,
		productID: 3,
		stock: 50,
		clientID: 1,
		company: 1,
		packs: 0,
		units: 2,
		price: 20,
	},
	{
		id: 5,
		specialID: 3,
		name: 'מבצע דמה 3',
		startDate: new Date(),
		endDate: new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 30),
		status: true,
		productID: 2,
		stock: 50,
		clientID: 1,
		company: 1,
		packs: 2,
		units: 0,
		price: 20,
	},
];

@Component({
	selector: 'app-specials',
	templateUrl: './specials.component.html',
	styleUrls: ['./specials.component.scss'],
})
export class SpecialsComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) {}

	allSpecials = specialMock;
	allSpecials$ = new BehaviorSubject<Special[]>([]);

	allSpecialsSearch;

	OneTeudaAgent;

	UpdateSystem = false;

	Loading = false;

	Doc = new Set();
	DocArr = [];

	AgentSet = new Set();
	AgentArray = [];
	FilterLoading = false;

	LoadingBack = false;

	Math = window.Math;

	agents: FormControl;

	numOfItemsPerPage = 50;
	currentPage = 1;

	monthInMS = 1000 * 60 * 60 * 24 * 30;

	dateSortArr = [true, false, false, false, false];

	year = 31_104_000_000;

  dates = { min: new Date(), max: new Date(new Date().getTime() + this.year * 10) }; // 10 years max


	agentsToGet = [];

	destroy$: Subject<void> = new Subject();

	agentControl = new FormControl<string[]>([]);
	docTypeControl = new FormControl<string[]>([]);

  isEdittingSpecial = false;

	form = this._fb.group({
    name: ['', Validators.required],
    startDate:[this.dates.min, Validators.required],
    endDate:[this.dates.min, Validators.required],
	
    status: [true, Validators.required],
    clients: this._fb.array([]),
    products: this._fb.array([]),
	});

	ngOnInit(): void {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this._ss.CompanyNumForDuplicate = null;

		// this.form.controls.Agent.setValue([])
		// this.form.controls.DocType.setValue([])

		window.scrollTo(0, 0);

		this._ss.Betipul = 0;
		this._ss.TeudotDetailsEach = [];
		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}

		this.allSpecials$.pipe(takeUntil(this.destroy$));

		this.refreshSpecials();

		// if (this._ss.CustomerInformation.Submanagers == '1') {

		//   if (!this._ss.agentsOfSubmanager.length) {

		//     this._ss.getAdminAgents().subscribe({
		//       next: res => {

		//         if (typeof res == 'string') {
		//           alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית')
		//           return
		//         }

		//         this.agentsToGet = res.recordset.map(obj => obj.Agent)
		//         this.agentsToGet.push(this._ss.AgentIdConnected)

		//         this.getAllTeudot()

		//       },
		//       error: (err) => {
		//         alert("שגיאת שרת")
		//       },
		//     })

		//   } else {
		//     this.agentsToGet = this._ss.agentsOfSubmanager
		//     this.getAllTeudot()
		//   }

		// } else {

		//   this.getAllTeudot()
		// }

		// this.form.controls['Page'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
		// 	this.numOfItemsPerPage = Number(val);
		// 	this.currentPage =
		// 		Math.ceil(this.allSpecials.length / val) < this.currentPage
		// 			? Math.ceil(this.allSpecials.length / val)
		// 			: this.currentPage;
		// });
		// this.form.controls['FromDate'].valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
		// 	this.form.controls['ToDate'].reset();

		// 	this.minDate = new Date(val);
		// });
	}

	getAllSpecials() {
		// if (this._ss.SaveTeudotDohot === null) {
		// 	this._ss.GetAllTeudotAdmin(this._ss.AdminCompanyTeudot, this.agentsToGet).subscribe(res => {
		// 		console.log(res);
		// 		this.Loading = false;
		// 		this.allSpecialsSearch = res;
		// 		this.allSpecialsSearch = this.allSpecialsSearch.recordset;
		// 		this._ss.SaveTeudotDohot = this.allSpecialsSearch;
		// 		for (let x = 0; x < this.allSpecialsSearch.length; x++) {
		// 			this.allSpecialsSearch[x].ClientId = this.allSpecialsSearch[x].DocCustCode;
		// 			this.Doc.add(this.allSpecialsSearch[x].DocTypeName);
		// 			this.AgentSet.add(this.allSpecialsSearch[x].AgentId);
		// 		}
		// 		for (const val of this.Doc.values()) {
		// 			this.DocArr.push(val);
		// 		}
		// 		for (const val of this.AgentSet.values()) {
		// 			this.AgentArray.push(val);
		// 		}
		// 		this.AgentArray.sort((a, b) => a - b);
		// 		this._ss.adminBizoaSearchArrays = {
		// 			DocArr: this.DocArr,
		// 			AgentArray: this.AgentArray,
		// 		};
		// 		this.allSpecials = this.allSpecialsSearch;
		// 	});
		// } else {
		// 	this.Loading = false;
		// 	this.LoadingBack = true;
		// 	this.allSpecials = this.allSpecialsSearch = this._ss.SaveTeudotDohot;
		// 	if (this._ss.adminBizoaSearchArrays?.DocArr.length && this._ss.adminBizoaSearchArrays?.AgentArray.length) {
		// 		this.AgentArray = this._ss.adminBizoaSearchArrays.AgentArray;
		// 		this.DocArr = this._ss.adminBizoaSearchArrays.DocArr;
		// 	} else {
		// 		for (const client of this.allSpecials) {
		// 			this.AgentSet.add(client.AgentId);
		// 			this.Doc.add(client.DocTypeName);
		// 		}
		// 		for (const val of this.Doc.values()) {
		// 			this.DocArr.push(val);
		// 		}
		// 		for (const val of this.AgentSet.values()) {
		// 			this.AgentArray.push(val);
		// 		}
		// 	}
		// 	this.LoadingBack = false;
		// }
	}

	// dateInvalid = false;

	handleDateChange(val) {
		// 	this.dateSortArr = this.dateSortArr.map(() => false);
		// 	console.log(val);
		// 	if (val == 'from') {
		// 		this.dateInvalid = this.form.controls['FromDate'].invalid || this.form.controls['ToDate'].invalid;
		// 		console.log({
		// 			dateInvalid: this.dateInvalid,
		// 			from: this.form.controls['FromDate'].invalid,
		// 			to: this.form.controls['ToDate'].invalid,
		// 		});
		// 	} else {
		// 		if (
		// 			!this.form.controls['FromDate'].value ||
		// 			new Date(this.form.controls['FromDate'].value).getTime() >
		// 				new Date(this.form.controls['ToDate'].value).getTime()
		// 		) {
		// 			const msg = !this.form.controls['FromDate'].value
		// 				? "ערך 'מתאריך' אינו תקין"
		// 				: "ערך 'עד תאריך' אינו יכול להיות קטן מערך 'מתאריך'";
		// 			alert(msg);
		// 			this.dateInvalid = true;
		// 			this.form.controls['ToDate'].reset();
		// 		} else {
		// 			this.dateInvalid = false;
		// 		}
		// 	}
	}

	changeDateSort(val) {
		// this.dateSortArr = this.dateSortArr.map((bool, i) => val == i);
		// this.dateInvalid = false;
		// this.form.controls['FromDate'].reset();
		// this.form.controls['ToDate'].reset();
	}

	activateSpecial(id: number) {
		this.allSpecials = specialMock.map(item => {
			if (item.specialID == id) {
				item.status = !item.status;
			}
			return item;
		});
	}

	refreshSpecials() {
		const hash: SpecialHash = this.allSpecials.reduce((acc, item) => {
			acc[item.specialID] = item;
			return acc;
		}, {});

		this.allSpecials$.next(Object.values(hash));
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	toogleInput = false;
	toogleInputDate = false;
	showFilterPopup = false;
	searchActive = false;
	headerAbsolute = false;
	showLogoutPopup = false;

	showHideFilterPopup(value): void {
		this.showFilterPopup = value;
	}

	searchFocus(value): void {
		this.searchActive = value;
	}

	handleAdvancedSearch() {
		this.allSpecials = [];
		this.FilterLoading = true;
		this.currentPage = 1;

		const agentArr = this.form.controls['Agent'].value;
		const docArr = this.form.controls['DocType'].value;
		const dateFilter = this.dateSortArr.findIndex(d => d);

		console.log({ agentArr, docArr, dateFilter });

		let searcher;

		const startOfMonth = new Date();
		startOfMonth.setDate(0);
		const pastMonth = new Date();
		pastMonth.setDate(1);
		pastMonth.setMonth(new Date().getMonth() - 1 > -1 ? new Date().getMonth() - 1 : 11);

		const today = new Date();

		switch (dateFilter) {
			case 0:
				searcher = this.allSpecialsSearch;
				break;
			case 1:
				searcher = this.allSpecialsSearch.slice(0, 20);
				break;
			case 2:
				searcher = this.allSpecialsSearch.filter(
					client =>
						new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() >=
						startOfMonth.getTime(),
				);
				break;
			case 3:
				searcher = this.allSpecialsSearch.filter(
					client =>
						new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() >=
							pastMonth.getTime() &&
						new Date(client.DocCreateDate.split('-').reverse().join('-')).getTime() <
							startOfMonth.getTime(),
				);
				break;
			case 4:
				searcher = this.allSpecialsSearch.filter(
					client =>
						new Date(client.dtorder).getTime() > today.getTime() - this.monthInMS &&
						new Date(client.dtorder).getTime() < today.getTime(),
				);
				break;

			case -1:
				searcher = this.allSpecialsSearch.filter(
					client =>
						new Date(client.dtorder).getTime() >=
							new Date(this.form.controls['FromDate'].value).getTime() &&
						new Date(client.dtorder).getTime() <= new Date(this.form.controls['ToDate'].value).getTime(),
				);
				break;

			default:
				break;
		}

		if (agentArr.length && docArr.length) {
			for (let i = 0; i < searcher.length; i++) {
				if (agentArr.includes(searcher[i].AgentId) && docArr.includes(searcher[i].DocTypeName)) {
					this.allSpecials.push(searcher[i]);
				}
			}
			console.log({ searcher, clients: this.allSpecials });
		} else {
			for (let i = 0; i < searcher.length; i++) {
				if (!agentArr.length && !docArr.length) {
					this.allSpecials.push(searcher[i]);
				} else {
					if (agentArr.includes(searcher[i].AgentId) || docArr.includes(searcher[i].DocTypeName)) {
						this.allSpecials.push(searcher[i]);
					}
				}
			}
			// this.allSpecials = this.allSpecialsSearch
		}
		this.FilterLoading = false;

		this.showFilterPopup = false;
	}

	HelpAllClients = [];
	AgentFilter = [];

	FromDateVarMonth = 0;
	FromDateVarDay = 0;

	ToDateVarMonth = 0;
	ToDateVarDay = 0;

	PickMonth = 0;
	PickDay = 0;

	TeudaClicked(DocDocNum, Company, AgentId) {
		this.Loading = true;

		this.HelpAllClients = [];
		this._ss.GetOneTeudaAgentNew(DocDocNum, Company, AgentId).subscribe(res => {
			this._ss.TeudotDetailsEach = res;
			this._ss.TeudotDetailsEach = this._ss.TeudotDetailsEach.recordset;

			this.router.navigate(['dohotteudoteach']);
		});
	}
	BackToDohot() {
		history.back();
	}

	// SearchClear() {
	// 	window.scrollTo(0, 0);

	// 	const numOfItems = this.form.controls['Page'].value;

	// 	this.form.reset();
	// 	this.form.controls['Page'].setValue(numOfItems);
	// 	this.form.controls.Agent.setValue([]);
	// 	this.form.controls.DocType.setValue([]);
	// 	this.currentPage = 1;

	// 	this.HelpAllClients = [];
	// 	this.allSpecials = [];

	// 	this.dateSortArr = this.dateSortArr.map((bool, i) => i < 1);

	// 	let maxLoop = this.allSpecialsSearch.length;
	// 	for (let x = 0; x < maxLoop; x++) {
	// 		this.allSpecials.push(this.allSpecialsSearch[x]);
	// 	}
	// }
	// SearchClient() {
	// 	window.scrollTo(0, 0);

	// 	this.HelpAllClients = this.allSpecials = [];

	// 	this.currentPage = 1;

	// 	const value = this.form.controls['ClientSearch'].value?.toLowerCase?.();

	// 	if (!value) {
	// 		this.allSpecials = this.allSpecialsSearch;
	// 	} else {
	// 		const pattern = new RegExp(value.replace(/[\/*\+\-\?,]/g, ''), 'i');

	// 		this.allSpecials = this.allSpecialsSearch.filter(
	// 			client => pattern.test(client.Client_Name || '') || pattern.test(client.ClientId || ''),
	// 		);
	// 	}

	// 	this.currentPage =
	// 		Math.ceil(this.allSpecials.length / this.numOfItemsPerPage) < this.currentPage
	// 			? Math.ceil(this.allSpecials.length / this.numOfItemsPerPage)
	// 			: this.allSpecials.length && !this.currentPage
	// 			? 1
	// 			: this.currentPage;
	// }
}
