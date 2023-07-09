import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { decompress } from 'lz-string';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { DateAdapter } from '@angular/material/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { TextService } from 'src/app/services/text.service';

type DocType = {
	DocType: string;
	DocName: string;
};

type Methods = 'GetAllOrdersOneAgent' | 'handleGetBrandTable' | 'getB2BOnlyOrders' | 'getB2BOrders' | 'handleGetAllReclamationOrders' | 'handleGetBrandTableAdmin';
@Component({
	selector: 'app-dohotbizoimazmanot',
	templateUrl: './dohotbizoimazmanot.component.html',
	styleUrls: ['./dohotbizoimazmanot.component.scss'],
})
export class DohotbizoimazmanotComponent implements OnInit, OnDestroy {
	constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private _date: DateAdapter<any, 'he-IL'>, public _text: TextService) {}

	public form: FormGroup;
	public AllOrdersBitzoimPerAgent;
	public AllOrdersBitzoimPerAgentSave;
	public Each = false;
	public Main = true;
	public TotalArrayChecked = 0;
	public TotalArray = 0;
	public ArrayChecked = [];

	showLogoutPopup = false;
	today = new Date();
	windowWidth: number;
	movingOffset = { x: 0, y: 0 };

	LoadingSeeTeuda = false;
	SeeTeudaLoaded = false;

	selectedTeudaToOpenPopup = null;

	document = document;

	destroy$: Subject<void> = new Subject();

	monthArrWithExistingMonths = new Array(12);

	showFilterPopup = false;

	remarks = [];

	isB2B = location.pathname.includes('b2b-to-agent');
	isB2BOnly = location.pathname.includes('b2b-only');
	isReclamations = location.pathname.includes('reclamation');
	isBrands = location.pathname.includes('brands');
	isBrandsAdmin = location.pathname.includes('brands-admin');

	isRemarkPopupOpen = false;

	title = 'ביצועים תעודות';

	docTypes;
	docTypesControl = new FormControl<Array<DocType>>([], { nonNullable: true });
	docTypeHash: { [key: number]: string } = {};

	checkedObject: { [key: string]: boolean } = {};

	datesFilter = [];

	canSeePrices = true;

	ngOnInit(): void {
		this._date.setLocale('he-IL');

		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}

		if (!this.isReclamations) {
			const docTypes = localStorage.getItem('AllDocTypesSave');

			if (docTypes) {
				this.docTypes = JSON.parse(decompress(docTypes));
			}

			console.log(this.docTypes);
		}

		let method: Methods = 'GetAllOrdersOneAgent';

		if (this.isBrands) {
			method = this.isBrandsAdmin ? 'handleGetBrandTableAdmin' : 'handleGetBrandTable';
			this.title = 'ביצועים מותגים';
		}

		if (this.isB2BOnly) {
			method = 'getB2BOnlyOrders';
			this.title = 'ביצועים תעודות B2B';
		}

		if (this.isB2B) {
			method = 'getB2BOrders';
			this.title = 'ביצועים תעודות B2B';
			this.canSeePrices = this._ss.CustomerInformation.B2BCanSeePrices !== '1';
		}

		if (this.isReclamations) {
			method = 'handleGetAllReclamationOrders';
			this.title = 'תעודות רקלמציה';
		}

		this._ss[method]().subscribe((res: any) => {
			if (!res.recordset) {
				alert('ישנה תקלת תקשורת, נסה שנית מאוחר יותר');
				return;
			}

			this.AllOrdersBitzoimPerAgentSave = this.AllOrdersBitzoimPerAgent = res.recordset;

			const datesSet: Set<string> = new Set(this.AllOrdersBitzoimPerAgent.map(perAgent => perAgent.TeudaDate.slice(0, 10)));

			this.datesFilter = [...datesSet];

			if (!this.isReclamations && !this.isBrands) {
				this.handleMatchDoctypes();
			}
		});

		window.scrollTo(0, 0);

		this.form = this._fb.group({
			Search: [''],
			from: [''],
			to: [''],
		});

		if (!this.isReclamations) {
			this.initiateSearchObservable();
		}

		if (this.isReclamations) {
			this.initiateReclamationSearchObservable();
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
		this.document.body.classList.remove('no-scroll');
	}

	public BackToDohotBizoim() {
		window.scrollTo(0, 0);
		if (this.Each === true || this.Last === true) {
			this.Main = true;
			this.Each = false;
			this.Last = false;
		} else {
			history.back();
		}
	}

	dateFilterFunction = (date: Date): boolean => {
		const dates = this.datesFilter;

		const actualDate = new Date(date.getTime() + 1000 * 60 * 60 * 2);

		return date ? dates.includes(actualDate.toISOString().slice(0, 10)) : false;
	};

	public ChooseDate() {
		if (!this.form.controls['from'].value || !this.form.controls['to'].value) return;

		this.ArrayChecked = [];
		this.TotalArrayChecked = 0;

		const threeHours = 1000 * 60 * 60 * 3;

		this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(biz => {
			const teudaDate = new Date(biz.TeudaDate.slice(0, 10)).getTime();

			if (this.form.controls['from'].value.toISOString().slice(0, 10) === this.form.controls['to'].value.toISOString().slice(0, 10)) {
				return new Date(teudaDate).toISOString().slice(0, 10) === new Date(this.form.controls['from'].value.getTime() + threeHours).toISOString().slice(0, 10);
			}

			return (
				teudaDate >= new Date(new Date(this.form.controls['from'].value.getTime() + threeHours).toISOString().slice(0, 10)).getTime() &&
				teudaDate <= new Date(new Date(this.form.controls['to'].value.getTime() + threeHours).toISOString().slice(0, 10)).getTime()
			);
		});

		if (this.docTypesControl.value.length) {
			this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgent.filter(order => {
				return this.docTypesControl.value.find(docType => docType.DocType === order.TeudaType);
			});
		}

		this.TotalArray = this.AllOrdersBitzoimPerAgent.reduce((prev, curr) => prev + +curr.TeudaTotalSum, 0);

		this.showFilterPopup = !this.showFilterPopup;
	}

	handleChangeDoctype(val) {
		if (val && val.length) {
			this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(order => {
				return val.find(docType => docType.DocType === order.TeudaType);
			});
		} else {
			this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave;
		}

		if (this.form.controls['from'].value || this.form.controls['to'].value) {
			const threeHours = 1000 * 60 * 60 * 3;

			this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgent.filter(biz => {
				const teudaDate = new Date(biz.TeudaDate.slice(0, 10)).getTime();

				if (this.form.controls['from'].value.toISOString().slice(0, 10) === this.form.controls['to'].value.toISOString().slice(0, 10)) {
					return new Date(teudaDate).toISOString().slice(0, 10) === new Date(this.form.controls['from'].value.getTime() + threeHours).toISOString().slice(0, 10);
				}

				return (
					teudaDate >= new Date(new Date(this.form.controls['from'].value.getTime() + threeHours).toISOString().slice(0, 10)).getTime() &&
					teudaDate <= new Date(new Date(this.form.controls['to'].value.getTime() + threeHours).toISOString().slice(0, 10)).getTime()
				);
			});
		}

		this.TotalArray = this.AllOrdersBitzoimPerAgent.reduce((prev, curr) => prev + +curr.TeudaTotalSum, 0);

		this.showFilterPopup = !this.showFilterPopup;
	}

	public OrderChecked(TeudaNum, TeudaTotalSum) {
		this.checkedObject[TeudaNum] = !this.checkedObject[TeudaNum];

		let data = this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum);

		if (data !== undefined) {
			this.ArrayChecked.splice(this.ArrayChecked.indexOf(this.ArrayChecked.find(ob => ob.TeudaNum === TeudaNum)), 1);

			this.TotalArrayChecked = 0;
			for (let x = 0; x < this.ArrayChecked.length; x++) {
				this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum;
			}
		} else {
			this.TotalArrayChecked = 0;

			this.ArrayChecked.push({ TeudaNum: TeudaNum, TeudaTotalSum: TeudaTotalSum });
			for (let x = 0; x < this.ArrayChecked.length; x++) {
				this.TotalArrayChecked += this.ArrayChecked[x].TeudaTotalSum;
			}
		}
	}

	public ChangeMonth() {
		window.scrollTo(0, 0);
		// this.AllOrdersBitzoimPerAgent = []
		this.ArrayChecked = [];
		this.TotalArrayChecked = 0;
		this.TotalArray = 0;
		this.checkedObject = {};

		setTimeout(() => {
			console.log(this.form.controls['Month'].value);

			if (this.form.controls['Month'].value.length) {
				this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(order => this.form.controls['Month'].value.includes(new Date(order.TeudaDate).getMonth()));
			} else {
				this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave;
			}
			for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
				this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum;
			}
		}, 100);
	}

	SearchClear() {
		this.form.controls['Search'].reset();
	}
	public Loading = false;
	public TeudotTableEach;
	public TeudotEach;
	public TeudotEachString;
	public Last = false;
	@ViewChild('teudotTableNames') rightSideOfTeudaProducts: ElementRef<HTMLTableCellElement>;

	public seeTeuda(TeudaNum, index) {
		console.log(this.AllOrdersBitzoimPerAgent);
		console.log(index);

		this.selectedTeudaToOpenPopup = this.AllOrdersBitzoimPerAgent[index];
		console.log(this.selectedTeudaToOpenPopup);
		this.LoadingSeeTeuda = true;
		this._ss.GetTeudotFirst(TeudaNum).subscribe(
			(res: any) => {
				this.TeudotTableEach = res.recordset;

				setTimeout(() => {
					if (!this.TeudotTableEach.length) {
						this._ss.GetTeudotEach(TeudaNum).subscribe(
							(res: any) => {
								this.TeudotEach = res.recordset;
								this.TeudotEachString = this.TeudotEach[0].DATAString;
								this.TeudotEach = JSON.parse(this.TeudotEach[0].DATAString);

								this.remarks = [
									this.TeudotEach[0].TeudaRemark1,
									this.TeudotEach[0].TeudaRemark2,
									this.TeudotEach[0].TeudaRemark3,
									this.TeudotEach[0].TeudaRemark4,
									this.TeudotEach[0].TeudaRemark5,
								].filter(r => r.length);

								console.log({ remarks: this.remarks, teuda: this.TeudotEach });

								if (this.TeudotEach[0].TeudaRemark) this.selectedTeudaToOpenPopup.remark = this.TeudotEach[0].TeudaRemark;

								this.SeeTeudaLoaded = true;
								this.LoadingSeeTeuda = false;
								setTimeout(() => {
									this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
								}, 10);
							},
							err => {
								alert('שגיאת שרת, אנא נסו שנית');
								this.LoadingSeeTeuda = false;
								this.document.body.classList.remove('no-scroll');
							},
						);
					} else {
						this.SeeTeudaLoaded = true;
						this.LoadingSeeTeuda = false;

						if (this.TeudotTableEach[0].TeudaRemark) this.selectedTeudaToOpenPopup.remark = this.TeudotTableEach[0].TeudaRemark;

						console.log(this.remarks);

						setTimeout(() => {
							this.rightSideOfTeudaProducts.nativeElement.scrollIntoView();
						}, 10);
					}
				}, 200);
			},
			err => {
				alert('שגיאת שרת, אנא נסו שנית');
				this.LoadingSeeTeuda = false;
				this.document.body.classList.remove('no-scroll');
			},
		);
	}

	handleClosePopup() {
		this.SeeTeudaLoaded = false;
		this.LoadingSeeTeuda = false;
		this.TeudotTableEach = [];
		this.selectedTeudaToOpenPopup = null;
		this.TeudotEach = [];
		this.remarks = [];
		document.body.classList.remove('no-scroll');
	}

	resetSort() {
		this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave;
		this.form.controls['from'].setValue([]);
		this.form.controls['to'].setValue([]);
		this.docTypesControl.setValue([]);
		this.showHideFilterPopup(false);

		this.SearchClear();
	}

	showHideFilterPopup(val: boolean): void {
		this.showFilterPopup = val;
	}

	showHideLogoutPopup(value: boolean): void {
		this.showLogoutPopup = value;
	}

	initiateSearchObservable() {
		this.form.controls['Search'].valueChanges.pipe(debounceTime(150), takeUntil(this.destroy$)).subscribe(val => {
			this.ArrayChecked = [];
			this.TotalArrayChecked = 0;
			this.TotalArray = 0;

			this.form.controls['from'].reset();
			this.form.controls['to'].reset();
			this.docTypesControl.reset();

			if (val) {
				this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(td =>
					new RegExp(val.toLowerCase().replace(/[\/*\+\-\?,]/g, ''), 'g').test(
						('' + td.Client_Name + td.TeudaNum + td.TeudaNewNum + (td.TuedaErpDocNum || '')).toLowerCase().replace(/[\/*\+\-\?,]/g, ''),
					),
				);

				this.document.querySelectorAll('input[type="checkbox"]').forEach(chckbx => ((chckbx as HTMLInputElement).checked = false));

				this.checkedObject = {};

				for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
					this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum;
				}
				return;
			}

			this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave;

			for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
				this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum;
			}

			this.document.querySelectorAll('.mat-checkbox').forEach(chckbx => ((chckbx as any as MatCheckbox).checked ? (chckbx as any as MatCheckbox).toggle() : null));

			this.checkedObject = {};
		});
	}

	initiateReclamationSearchObservable() {
		this.form.controls['Search'].valueChanges.pipe(debounceTime(150), takeUntil(this.destroy$)).subscribe(val => {
			if (val) {
				this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(td =>
					new RegExp(val.toLowerCase().replace(/[\/*\+\-\?,]/g, ''), 'g').test(('' + td.Client_Name + td.RekID).toLowerCase().replace(/[\/*\+\-\?,]/g, '')),
				);

				return;
			}

			this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave;
		});
	}

	isReclamationPopupOpen = false;
	reclamationSelected = null;

	openReclamationPopup(i: number) {
		this.isReclamationPopupOpen = true;
		this.reclamationSelected = this.AllOrdersBitzoimPerAgent[i];

		console.log(this.reclamationSelected);
	}

	handleMatchDoctypes() {
		const doctypeSet = new Set();

		for (let x = 0; x < this.AllOrdersBitzoimPerAgent.length; x++) {
			this.TotalArray += this.AllOrdersBitzoimPerAgent[x].TeudaTotalSum;

			doctypeSet.add(this.AllOrdersBitzoimPerAgent[x].TeudaType);

			if (this.AllOrdersBitzoimPerAgent[x].TeudaDate) {
				const monthOfOrder = new Date(this.AllOrdersBitzoimPerAgent[x].TeudaDate).getMonth();
				this.monthArrWithExistingMonths[monthOfOrder] = true;
			}
		}

		this.AllOrdersBitzoimPerAgentSave.sort((a, b) => new Date(a.TeudaDate).getTime() > new Date(b.TeudaDate).getTime());

		this.docTypes = Array.from(doctypeSet).map(type => {
			const doc = this.docTypes.find(docType => docType.DocType === type);
			if (doc) {
				return { DocName: doc.DocName, DocType: type };
			}
			return { DocName: type, DocType: type };
		});

		this.docTypeHash = this.docTypes.reduce((acc, docType) => {
			acc[docType.DocType] = docType.DocName;
			return acc;
		}, this.docTypeHash);

		// this.docTypesControl.valueChanges.pipe(debounceTime(150), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(val => {
		// 	if (val && val.length) {
		// 		this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave.filter(order => {
		// 			return val.find(docType => docType.DocType === order.TeudaType);
		// 		});
		// 	} else {
		// 		this.AllOrdersBitzoimPerAgent = this.AllOrdersBitzoimPerAgentSave;
		// 	}

		// 	this.form.controls['from'].reset()
		// 	this.form.controls['to'].reset()

		// });
	}
}
