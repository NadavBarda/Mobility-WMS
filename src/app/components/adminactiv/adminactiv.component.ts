import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { BaseComponent } from '../base-component/base.component';
import { UtilService } from 'src/app/services/util.service';
import { utils, writeFile } from 'xlsx';
import { DatePipe } from '@angular/common';

type Active = {
	VisitID: string;
	ClientID: string;
	CreateDate: string;
	ResonID: string;
	Remark: string;
	ClientName: string;
	Client_Name: string;
	company: number;
	Latitude: string;
	Longitude: string;
	ResDesc: string;
	AgentID: string;
	VisitTimeZone: string;
	DATAString: string;
	string?: any;
	ResonVisitText?: string;
};

@Component({
	selector: 'app-adminactiv',
	templateUrl: './adminactiv.component.html',
	styleUrls: ['./adminactiv.component.scss'],
})
export class AdminactivComponent extends BaseComponent implements OnInit {
	constructor(public override _ss: StoreService, public router: Router, public _fb: FormBuilder, private _util: UtilService) {
		super(_ss);
	}

	public form: FormGroup;
	// showActivityProducts = true;
	burgerMenu = false;
	burgerMenuNoScroll = false;
	headerAbsolute = false;
	// showLogoutPopup = false;

	public Agents;
	public AllClients;
	public AllClientsName;
	public AllClientsSearch;

	public Dates = [];
	public Names = [];

	isAdmin = location.pathname.includes('admin');
	hasString = false;
	hasReasonVisitText = false;

	isPopupOpen = false;
	selectedActive: Active | null = null;

	windowWidth = innerWidth;

	ngOnInit(): void {
		if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
			this._ss.UserNameConnected = localStorage.getItem('UserName');
			this._ss.AgentIdConnected = localStorage.getItem('AgentId');
		} else {
			this.router.navigate(['login']);
		}

		this.form = this._fb.group({
			Agent: ['all', Validators.required],
			Date: ['all', Validators.required],
			Name: ['all', Validators.required],
			ClientSearch: ['', Validators.required],
		});

		if (this._ss.CustomerInformation.CustChange1 !== '1') {
			this._ss.GetAllReportsAdmin().subscribe(res => {
				this.AllClients = res;
				this.AllClients = this.AllClients.recordset;
				if (!this.isAdmin) {
					this.AllClients = this.AllClients.filter(ac => ac.AgentID === this._ss.AgentIdConnected);
				}

				if (localStorage.getItem('AllClients') !== null) {
					this.AllClientsName = decompress(localStorage.getItem('AllClients'));
					this.AllClientsName = JSON.parse(this.AllClientsName);

					for (let x = 0; x < this.AllClientsName.length; x++) {
						for (let y = 0; y < this.AllClients.length; y++) {
							this.AllClients[y].ClientId = this.AllClients[y].ClientID;
							if (this.AllClientsName[x].ClientId === this.AllClients[y].ClientID) {
								this.AllClients[y].Client_Name = this.AllClientsName[x].Client_Name;
								this.AllClients[y].Client_Name = this.AllClientsName[x].ClientName;
							}
						}
					}

					this.AllClientsSearch = this.AllClients;

					for (let x = 0; x < this.AllClientsSearch.length; x++) {
						let data = this.Dates.find(ob => ob.CreateDate.toString().slice(0, 10) === this.AllClientsSearch[x].CreateDate.toString().slice(0, 10));
						if (data === undefined) {
							this.Dates.push(this.AllClientsSearch[x]);
						}
					}
					for (let x = 0; x < this.AllClientsSearch.length; x++) {
						let data = this.Names.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
						if (data === undefined) {
							this.Names.push(this.AllClientsSearch[x]);
						}
					}
				}

				if (this.isAdmin) {
					this._ss.GetAllAgents().subscribe(res => {
						this.Agents = res;
						this.Agents = this.Agents.recordset;
					});
				}
			});
		} else {
			this._ss.GetAllReportsAdminnew().subscribe(async (res: any) => {
				this.AllClients = res;
				this.AllClients = this.AllClients.recordset;

				if (!this.isAdmin) {
					this.AllClients = this.AllClients.filter(ac => ac.AgentID === this._ss.AgentIdConnected);
				}

				await new Promise<void>(resolve => {
					this._ss.GetAllReportsAgentReasons(1).subscribe({
						next: (res: any) => {
							if (!res.recordset) return resolve();
							const reasons = res.recordset.filter(r => [2, 3].includes(r.rem));

							console.log(reasons);

							if (reasons.length) {
								for (const client of this.AllClients) {
									if (client.DATAString) {
										this.hasString = true;
										const string = JSON.parse(client.DATAString);
										const reason = reasons.find(rs => rs.rid === string.ResonVisitID);
										if (reason) {
											client.ResonVisitText = reason.rds;
											this.hasReasonVisitText = true;
										}
									}
								}
							}
							resolve();
						},
						error: err => {
							resolve();
						},
					});
				});

				if (localStorage.getItem('AllClients') !== null) {
					this.AllClientsName = decompress(localStorage.getItem('AllClients'));
					this.AllClientsName = JSON.parse(this.AllClientsName);

					for (let x = 0; x < this.AllClientsName.length; x++) {
						for (let y = 0; y < this.AllClients.length; y++) {
							this.AllClients[y].ClientId = this.AllClients[y].ClientID;
							if (this.AllClientsName[x].ClientId === this.AllClients[y].ClientID) {
								if (this.AllClientsName[x].Client_Name) {
									this.AllClients[y].Client_Name = this.AllClients[y].ClientName = this.AllClientsName[x].Client_Name;
								}
							}
							this.AllClients[y].string = JSON.parse(this.AllClients[y].DATAString);
							// replace "" if exists in string. might be unnecessarily complex
							this.AllClients[y].string.Exit &&= this.AllClients[y].string.Exit.replaceAll('"', '');
						}
					}

					this.AllClientsSearch = this.AllClients;

					for (let x = 0; x < this.AllClientsSearch.length; x++) {
						let data = this.Dates.find(ob => ob.CreateDate.toString().slice(0, 10) === this.AllClientsSearch[x].CreateDate.toString().slice(0, 10));
						if (data === undefined) {
							this.Dates.push(this.AllClientsSearch[x]);
						}
					}

					for (let x = 0; x < this.AllClientsSearch.length; x++) {
						let data = this.Names.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
						if (data === undefined) {
							this.Names.push(this.AllClientsSearch[x]);
						}
					}
				}

				if (this.isAdmin) {
					this._ss.GetAllAgents().subscribe(res => {
						this.Agents = res;
						this.Agents = this.Agents.recordset;
					});
				}
			});
		}
	}

	public BackToAdmin() {
		history.back();
	}
	public AgentReports() {
		this.AllClients = [];

		if (this.form.controls['Agent'].value === 'all') {
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				this.AllClients.push(this.AllClientsSearch[x]);
			}
		} else {
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}

		this.FilterSearches();
	}
	public DateReports() {
		this.AllClients = [];

		if (this.form.controls['Date'].value === 'all') {
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				this.AllClients.push(this.AllClientsSearch[x]);
			}
		} else {
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}

		this.FilterSearches();
	}
	public NameReports() {
		this.AllClients = [];

		if (this.form.controls['Name'].value === 'all') {
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				this.AllClients.push(this.AllClientsSearch[x]);
			}
		} else {
			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}

		this.FilterSearches();
	}
	public FilterSearches() {
		if (this.form.controls['Agent'].value === 'all' && this.form.controls['Date'].value === 'all' && this.form.controls['Name'].value === 'all') {
			this.AllClients = [];

			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				this.AllClients.push(this.AllClientsSearch[x]);
			}
		}

		if (this.form.controls['Agent'].value !== 'all' && this.form.controls['Date'].value !== 'all' && this.form.controls['Name'].value !== 'all') {
			this.AllClients = [];

			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (
					this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value &&
					this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value &&
					this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value
				) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}

		if (this.form.controls['Name'].value === 'all' && this.form.controls['Date'].value !== 'all' && this.form.controls['Agent'].value !== 'all') {
			this.AllClients = [];

			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value && this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}

		if (this.form.controls['Date'].value === 'all' && this.form.controls['Agent'].value !== 'all' && this.form.controls['Name'].value !== 'all') {
			this.AllClients = [];

			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value && this.AllClientsSearch[x].AgentID === this.form.controls['Agent'].value) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}

		if (this.form.controls['Agent'].value === 'all' && this.form.controls['Date'].value !== 'all' && this.form.controls['Name'].value !== 'all') {
			this.AllClients = [];

			for (let x = 0; x < this.AllClientsSearch.length; x++) {
				if (this.AllClientsSearch[x].ClientID === this.form.controls['Name'].value && this.AllClientsSearch[x].CreateDate === this.form.controls['Date'].value) {
					this.AllClients.push(this.AllClientsSearch[x]);
				}
			}
		}
	}

	openPopup(activ: Active) {
		this.selectedActive = activ;
		this.isPopupOpen = true;
	}

	handleClosePopup() {
		this.isPopupOpen = false;
		this.selectedActive = null;
	}

	valuesObject = {
		First: ['Client_Name', 'AgentID', 'ClientID', 'CreateDate', 'CreateDate', 'ResDesc', 'Remark', 'ResonVisitText'],
	} as const;

	translateForSort(value: typeof this.valuesObject[typeof screen][number], screen: keyof typeof this.valuesObject = Object.keys(this.valuesObject)[0] as keyof typeof this.valuesObject): void {
		let i: number, arrayToSort: any[];

		i = this.valuesObject[screen].findIndex(arr => arr === value);

		if (screen === 'First') {
			arrayToSort = this.AllClients;
		}

		if (i === undefined || i === -1) {
			console.log('i should never show');
			return;
		}

		this._util.sortWithIndex(value, i, arrayToSort);
	}

	// showHideLogoutPopup(value: boolean): void {
	// 	this.showLogoutPopup = value;
	// }

	downloadCSV() {
		const dataObject: { array: any[]; headers: string[]; filename: string; extension: 'csv' } = { array: [], headers: [], filename: '', extension: 'csv' };

		// const { transform } = new DatePipe('en-IL','GMT');

		// <th class="report-table__table-head-name sortable-clickable" style="width: 110px" (click)="translateForSort('CreateDate', 'First')">תאריך</th>
		// <th class="report-table__table-head-name sortable-clickable" style="width: 150px" (click)="translateForSort('Client_Name', 'First')">לקוח</th>
		// <th class="report-table__table-head-name sortable-clickable" style="width: 120px" (click)="translateForSort('ResDesc', 'First')">סיכום ביקור</th>
		// <th class="report-table__table-head-name sortable-clickable" style="width: 60px" *ngIf="isAdmin" (click)="translateForSort('AgentID', 'First')">סוכן</th>

		dataObject.array = this.AllClients.map(b => {
			const obj: any = {
				תאריך: this._util.returnDateFormatted(b.CreateDate, true),
				לקוח: b.Client_Name,
				'סיכום ביקור': b.ResDesc,
			};
			if (this.isAdmin) {
				obj.סוכן = b.AgentID;
			}
			return obj;
		});

		dataObject.headers = ['תאריך', 'לקוח', 'סיכום ביקור'];

		if (this.isAdmin) {
			dataObject.headers.push('סוכן');
		}

		dataObject.filename = 'ביקורים';

		const ws = utils.json_to_sheet(dataObject.array, {
			header: dataObject.headers,
			// skipHeader: true,
		});

		// ws['!cols'] = [
		// 	{ width: 20 }, // קוד לקוח
		// 	{ width: 40 }, // שם לקוח
		// 	{ width: 20 }, // מכירות השנה
		// 	{ width: 20 }, // מכירות אשתקד
		// 	{ width: 30 }, // קצב התקדמות באחוזים
		// 	{ width: 20 }, // חברה
		// ];

		const wb = utils.book_new();
		utils.book_append_sheet(wb, ws, 'Data');
		writeFile(wb, `${dataObject.filename}.${dataObject.extension}`, { bookType: dataObject.extension, sheet: 'Data', compression: true, cellStyles: true });
	}
}
