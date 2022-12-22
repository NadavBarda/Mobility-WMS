import { Component, OnDestroy, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { compress, decompress } from 'lz-string';
import { Users } from 'src/app/Interfaces/users';
import { BehaviorSubject, catchError, from, map, mergeMap, of, Subject, takeUntil } from 'rxjs';
import { IDropdownSettings } from 'ng-multiselect-dropdown';

@Component({
	selector: 'app-dohotlekohothovot',
	templateUrl: './dohotlekohothovot.component.html',
	styleUrls: ['./dohotlekohothovot.component.css'],
})
export class DohotlekohothovotComponent implements OnInit, OnDestroy {
	constructor(private _ss: StoreService, private router: Router, private _fb: FormBuilder) {}

	form: FormGroup;
	AllClients;
	AllClientsSearch;
	AllProducts;
	ItemExtraOne = [];

	agents = new FormControl<string[]>([]);

	ShowCompanys;

	HasMultipleCompanys;

	MainAc;

	longestName = 0;

	windowWidth = document.body.clientWidth;

	isAdmin = this.router.url.includes('admin');

	destroy$ = new Subject<void>();

	agentsForAdmin: Users[] = [];

	allClientsSum$ = new BehaviorSubject(0);

	showFilterPopup = false;

	loading = true;

	TotalArray = 0

	checkedArray = [];
	checkedArray$ = new BehaviorSubject(this.checkedArray.reduce((prev, curr) => prev + curr.COD, 0));

	dropdownList = [];
	selectedItems = [];
	dropdownSettings:IDropdownSettings = {};




	async ngOnInit() {
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
		if (this._ss.CustomerInformation === null) {
			if (localStorage.getItem('CustomerInformation') !== null) {
				this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'));
				this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation);
			}
		}
		//////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

		this.HasMultipleCompanys = localStorage.getItem('HasMultipleCompanys');

		if (this.HasMultipleCompanys === '2') {
			if (localStorage.getItem('ShowCompanys') !== null) {
				this.ShowCompanys = localStorage.getItem('ShowCompanys');
				this.ShowCompanys = JSON.parse(this.ShowCompanys);
			} else {
				this._ss.GetComppanys().subscribe(res => {
					this.ShowCompanys = res;
					this.ShowCompanys = this.ShowCompanys.recordset;
					localStorage.setItem('ShowCompanys', JSON.stringify(this.ShowCompanys));
				});
			}
		}

		this._ss.ClientFromDohot = 0;

		this._ss.OneClientInfoDebt = null;
		this._ss.AllMismachimClient = null;

		window.scrollTo(0, 0);


		this.form = this._fb.group({
			ClientSearch: ['', Validators.required],
			Company: ['', Validators.required],
			agents:this.agents,
		});

		const [UserName, AgentId, AllClients] = [localStorage.getItem('UserName'), localStorage.getItem('AgentId'), localStorage.getItem('AllClients')];

		if (UserName === null || AgentId === null || AllClients === null) {
			this.router.navigate(['login']);
		}

		this._ss.UserNameConnected = UserName;
		this._ss.AgentIdConnected = AgentId;

		this.AllClients = JSON.parse(decompress(AllClients));

		console.log(performance.now());

		this.dropdownList = [
			{ item_id: 1, item_text: 'Mumbai' },
			{ item_id: 2, item_text: 'Bangaluru' },
			{ item_id: 3, item_text: 'Pune' },
			{ item_id: 4, item_text: 'Navsari' },
			{ item_id: 5, item_text: 'New Delhi' }
		  ];
		  this.selectedItems = [
			{ item_id: 3, item_text: 'Pune' },
			{ item_id: 4, item_text: 'Navsari' }
		  ];
		  this.dropdownSettings = {
			idField: 'item_id',
			textField: 'item_text',
			selectAllText: 'סמן הכל',
			unSelectAllText: 'הוצא סימון',
			itemsShowLimit: 1,
			// allowSearchFilter: true,
		  };


		if (this.isAdmin) {
			this.AllClients = this.AllClients.map(client => ({...client, agent:[]}))
			await this.handleAdminGetAllClients();
		}

		console.log(performance.now());
		this.AllClientsSearch =
			this.MainAc =
			this.AllClients =
				this.AllClients.filter(client => {
					if (client.COD != 0) {
						// Hijack loop
						this.longestName = Math.max(this.longestName, client.Client_Name.length);
						return true;
					}
					return false;
				});

		console.log(this.AllClients);

		this.allClientsSum$.next(this.AllClients.reduce((prev, curr) => prev + curr.COD, 0));

		this.loading = false;

		setTimeout(() => {
			if (
				this._ss.OneClientInfo !== null &&
				document.getElementById('Client' + this._ss.OneClientInfo.ClientId) !== null &&
				document.getElementById('Client' + this._ss.OneClientInfo.ClientId) !== undefined
			) {
				var elmnt = document.getElementById('Client' + this._ss.OneClientInfo.ClientId);
				elmnt.scrollIntoView({ block: 'center' });

				this._ss.OneClientInfo = null;
			}
		}, 100);
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleCheck(client){
		const included = this.checkedArray.findIndex(checked => checked.ClientId === client.ClientId)
		if(included > -1){
			this.checkedArray.splice(included, 1)
		}else{
			this.checkedArray.push(client)
		}
		this.checkedArray$.next(this.checkedArray.reduce((prev, curr) => prev + curr.COD, 0));
	}

	async handleAdminGetAllClients() {
		await this.handleGetAgents();
		try {
			await this.handleGetAdminStats();
		} catch (error) {
			alert('אירעה שגיאה בטעינת הנתונים');
		}
	}

	async handleGetAgents() {
		try {
			this.agentsForAdmin = await this.getAgentsList();
		} catch (error) {}
	}

	async getAgentsList() {
		return await new Promise<Users[]>((resolve, rej) => {
			this._ss
				.GetAllAgents()
				.pipe(takeUntil(this.destroy$))
				.subscribe({
					next: res => {
						if (typeof res === 'object' && res.recordset) {
							res.recordset.sort((a, b) => +a.AgentID - +b.AgentID);
							return resolve(res.recordset);
						}

						rej();
					},
					error: err => {
						console.log({ err });
						rej();
					},
				});
		});
	}

	async handleGetAdminStats() {
		return new Promise<void>((resolve, rej) => {
			const agentsArr$ = this.agentsForAdmin.map(ag => this._ss.GetAllClients(ag.AgentID).pipe(map(res=>({...res,agent:ag.AgentID})),catchError(err => of({ recordset: [] }))));

			const MAX_PARALLEL_QUERIES = 1;
			const observables = agentsArr$;
			from(observables)
				.pipe(
					mergeMap(observable => observable, MAX_PARALLEL_QUERIES),
					takeUntil(this.destroy$),
				)
				.subscribe({
					next: (partialResults: any) => {
						this.AllClients = this.AllClients.concat(partialResults.recordset.map((clt: any) => ({ ...clt, agent: [partialResults.agent] })));
					},
					complete: () => {
						this.AllClients = Object.values(
							this.AllClients.reduce((p, c) => {
								if (!p[c.ClientId]) {
									p[c.ClientId] = c;
								} else {
									p[c.ClientId].agent = [...p[c.ClientId].agent, ...c.agent];
								}

								return p;
							}, {}),
						);

						resolve();
					},
				});
		});
	}

	ChangeCompany() {
		window.scrollTo(0, 0);
		this.AllClientsSearch = [];

		for (let x = 0; x < this.MainAc.length; x++) {
			if (this.MainAc[x].company === JSON.parse(this.form.controls['Company'].value)) {
				// this.AllClients.push(this.MainAc[x])
				this.AllClientsSearch.push(this.MainAc[x]);
			}
		}
		this.AllClients = this.AllClientsSearch;
	}

	BackToDohot() {
		history.back();
	}

	MoveToClientCard(ClientId, company) {
		if (this.isAdmin)return
		this._ss.ClientFromDohot = 1;

		this.AllProducts = decompress(localStorage.getItem('AllProducts'));
		this.AllProducts = JSON.parse(this.AllProducts);

		for (let x = 0; x < this.AllProducts.length; x++) {
			if (this.AllProducts[x].ItemExtra1 !== null && this.AllProducts[x].ItemExtra1 !== undefined) {
				let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
				if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
					this.ItemExtraOne.push(this.AllProducts[x]);
				}
			}
		}

		this._ss.ItemExtra = this.ItemExtraOne;

		for (let x = 0; x < this.AllClients.length; x++) {
			if (this.AllClients[x].ClientId === ClientId && this.AllClients[x].company === company) {
				this._ss.OneClientInfo = this.AllClients[x];
				break;
			}
		}

		this.router.navigate(['client-card']);
	}

	navigateToHovot(e: Event, ClientId: string, company: number) {
		if (this.isAdmin)return
		e.stopPropagation();

		this._ss.OneClientInfo = this.AllClients.find(ac => ac.ClientId === ClientId && ac.company === company);

		this._ss.GetOneClientInfoDebt(ClientId).subscribe((res: any) => {
			this._ss.OneClientInfoDebt = res.recordset;

			this.router.navigate(['client-hovot']);
		});
	}

	MlayOne = false;
	IdOne = false;
	NameOne = false;

	SortMlay() {
		this.IdOne = false;
		this.NameOne = false;

		if (this.MlayOne === false) {
			this.AllClients = [...this.AllClients].sort(function (a, b) {
				return a.COD - b.COD;
			});
			this.MlayOne = true;
		} else {
			this.AllClients = [...this.AllClients].sort(function (a, b) {
				return b.COD - a.COD;
			});
			this.MlayOne = false;
		}
	}

	SortName() {
		this.MlayOne = false;
		this.IdOne = false;

		if (this.NameOne === false) {
			this.AllClients.sort((a, b) => new Intl.Collator('he').compare(a.Client_Name, b.Client_Name));
		} else {
			this.AllClients.sort((a, b) => new Intl.Collator('he').compare(b.Client_Name, a.Client_Name));
		}

		this.NameOne = !this.NameOne;
	}

	SortId() {
		this.MlayOne = false;
		this.NameOne = false;

		if (this.IdOne === false) {
			this.AllClients.sort((a, b) => new Intl.Collator('he').compare(a.ClientId, b.ClientId));
		} else {
			this.AllClients.sort((a, b) => new Intl.Collator('he').compare(b.ClientId, a.ClientId));
		}

		this.IdOne = !this.IdOne;
	}

	trackBy(index: number, client: any): string {
		return client.ClientId;
	}

	refreshSubjects(mode: 'allClientsSum') {

		if (mode === 'allClientsSum') {

		  this.allClientsSum$.next(this.AllClients.reduce((acc, curr) => acc + curr.COD, 0))
		  return
		}

	}

	SearchClear() {
		if (this.loading) return;
		this.AllClients = this.AllClientsSearch;
		this.form.reset();

		this.refreshSubjects('allClientsSum')
	}

	SearchClient() {
		if (this.loading) return;

		if (this.form.controls['ClientSearch'].value === null) return;

		this.form.controls['agents'].setValue([]);

		window.scrollTo(0, 0);
		this.AllClients = [];

		const clientSearchValue = this.form.controls['ClientSearch'].value.toLowerCase();
		const clientSearchValueLength = clientSearchValue.length;

		if (!clientSearchValue) {
			this.SearchClear();
			return;
		}

		const len = clientSearchValueLength;

		if (len <= 2) {
			for (let i = 0; i < this.AllClientsSearch.length; i++) {
				if (
					(this.AllClientsSearch[i].Client_Name || '').toString().slice(0, len).toLowerCase() === clientSearchValue ||
					(this.AllClientsSearch[i].ClientId || '').toString().slice(0, len).toLowerCase() === clientSearchValue
				) {
					this.AllClients.push(this.AllClientsSearch[i]);
				}
			}
		}

		if (len > 2) {
			const splitValue = clientSearchValue.split(' ');

			for (let i = 0; i < this.AllClientsSearch.length; i++) {
				let counter = 0;

				const clientNameWithoutSpaces = (this.AllClientsSearch[i].Client_Name || '').replace(/\s/g, '').toLowerCase(),
						clientIdWithoutSpaces = (this.AllClientsSearch[i].ClientId || '').replace(/\s/g, '').toLowerCase();

				// V8 optimizes this if statement, maybe
				if (typeof clientIdWithoutSpaces === 'string' && typeof clientNameWithoutSpaces === 'string') {
					for (let j = 0; j < splitValue.length; j++) {
						if ((clientNameWithoutSpaces && clientNameWithoutSpaces.indexOf(splitValue[j]) > -1) ||
							 (clientIdWithoutSpaces && clientIdWithoutSpaces.indexOf(splitValue[j]) > -1)) {
							counter++;
						}
					}
				}

				if (counter === splitValue.length) {
					this.AllClients.push(this.AllClientsSearch[i]);
				}
			}
		}

		this.refreshSubjects('allClientsSum')
	}

	handleAdvancedSearch() {

		this.form.controls['ClientSearch'].setValue('');

		if (this.form.controls['agents'].value && this.form.controls['agents'].value.length) {
			this.AllClients = this.AllClientsSearch.filter(client => {
				for (const a of client.agent) {
					if (this.form.controls['agents'].value.includes(a)) {
						return true;
					}
				}
				return false;

			})
		}

		this.refreshSubjects('allClientsSum')

		this.showFilterPopup = false;
	}

	onItemSelect(item: any) {
		console.log(item);
	  }
	  onSelectAll(items: any) {
		console.log(items);
	  }
}
