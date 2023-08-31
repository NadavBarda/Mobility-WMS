import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, from, map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import tasksMock from '../../assets/tasksMock.json';
import {
	DistributionTaskAssignment,
	TruckDistributionAgentSpread,
	TruckDistributionAssignmentTable,
	TruckDistributionDeliveryLinesResponse,
	TruckDistributionTaskDisplayExtended,
	TruckDistributionExtrasResponse,
	TruckDistributionFinishBody,
	TruckDistributionMainSQL,
	TruckDistributionSubSQL,
	TruckDistributionUsers,
} from '../Interfaces/truck-distribution';
import { AdminTypes } from '../Interfaces/users';
import { ResponseFromExpress, StoreService } from './store.service';
import { TextService } from './text.service';

@Injectable({
	providedIn: 'root',
})
export class TruckDistributionService {
	constructor(private _ss: StoreService, private _text: TextService) {
		this.init();
	}

	uniqueText: Partial<typeof this._text.store> = {
		mainTasks: `משימות הפצה`,
		teudaName: `תעודת הפצה`,
		name: {
			'1': 'שם הנהג',
			'2': 'שם מנהל',
			'3': 'לא בשימוש',
		},
		ordered: 'כמות',
		quantityCollected: { '0': `יחידות בפועל`, '0-2': 'אריזות בפועל', '0-3': '', '1': 'כמות בפועל', '2': 'כמות בפועל' },
	};

	truckDistributionOpened: { sub: TruckDistributionSubSQL[]; task: TruckDistributionTaskDisplayExtended } = {
		sub: [],
		task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0, address: '', phone: '', taskID: '', storageKey: '' },
	};

	deliveryLineChosen: TruckDistributionDeliveryLinesResponse = { Extra1: null, Extra2: null, Name: '', UserID: '' };

	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	worksIn: 'singles' | 'packs' | 'both' = 'singles';

	allTasksForAssignment: DistributionTaskAssignment[] = [];
	allTasksForAssignment$ = new BehaviorSubject<DistributionTaskAssignment[]>([]);
	drivers$ = new BehaviorSubject<TruckDistributionUsers[]>([]);

	extras$ = new BehaviorSubject<TruckDistributionExtrasResponse[]>([]);
	extrasDisplay$ = this.extras$.pipe(map(extras => extras));

	private readonly pathEntry = 'mobil/truck-distribution';

	reportAgentDisplay: TruckDistributionAgentSpread = 'wrap';

	init() {
		if (this._ss.CustomerInformation?.LoadingAndDistribution_Reports && this._ss.CustomerInformation?.LoadingAndDistribution_Reports !== '0') {
			const split: string[] = this._ss.CustomerInformation?.LoadingAndDistribution_Reports.split('_');
			if (split.includes('1')) {
				this.reportAgentDisplay = 'wrap';
			}
			if (split.includes('2')) {
				this.reportAgentDisplay = 'multiselect';
			}
		}
	}

	getAllTruckDistributionTasksForMain(mode: 'assignment' | 'clientsTask' | 'password', onlyAssigned?: string) {
		let endpoint = 'get-all-main-as-driver';

		if (mode === 'assignment') {
			if (!onlyAssigned) {
				endpoint = 'get-all-for-assignment-kanban';
			} else {
				endpoint = 'get-not-assigned/' + onlyAssigned;
			}
		}

		if (mode === 'clientsTask') {
			if (onlyAssigned) {
				endpoint += '/' + onlyAssigned;
			}
		}

		if (mode === 'password') {
			endpoint = 'get-all-main-as-manager-for-password';
		}

		return this._ss.get<TruckDistributionMainSQL>(`${this.pathEntry}/${endpoint}`);
	}

	overrideText() {
		this._text.updateTextStore(this.uniqueText);
	}

	resetTruckDistributionState(options?: { clearStored?: boolean }) {
		const clearStored = options?.clearStored || false;
		if (clearStored) {
			this.deleteStoredTask();
		}

		this.truckDistributionOpened = { sub: [], task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0, address: '', phone: '', taskID: '', storageKey: '' } };
		this.deliveryLineChosen = { Extra1: null, Extra2: null, Name: '', UserID: '' };
	}

	deleteStoredTask() {
		const { clientid, address, status } = this.truckDistributionOpened.task;
		const key = `Task-${clientid},${status},${address}`;

		localStorage.removeItem(key);
	}

	populateDistributionUsers() {
		this.getAllTruckDistributionUsers().subscribe({
			next: res => {
				if (typeof res === 'string') {
					return;
				}

				this.drivers$.next(res.recordset);
			},
		});
	}

	private getAllTruckDistributionUsers() {
		return this._ss.get<TruckDistributionUsers>(`${this.pathEntry}/get-truck-distribution-users`);
	}

	private getTruckAssignment(mode: 'main' = 'main'): Observable<ResponseFromExpress<DistributionTaskAssignment | TruckDistributionAssignmentTable>> {
		if (!environment.production) {
			return from<Promise<ResponseFromExpress<DistributionTaskAssignment>>>(fetch('../components/kanban-assignment/tasksMock.json').then(val => val.json()));
		}

		let endpoint = '';

		if (mode === 'main') {
			endpoint = 'get-not-assigned';
		}
		return this._ss.get<TruckDistributionAssignmentTable>(`${this.pathEntry}/${endpoint}`);
	}

	populateDistributionAssignmentTasks() {
		this.getTruckAssignment().subscribe({
			next: res => {
				if (typeof res === 'string') return;

				const isTaskAssignment = (tasks: (TruckDistributionAssignmentTable | DistributionTaskAssignment)[]): tasks is TruckDistributionAssignmentTable[] =>
					Boolean(tasks.find(task => 'Extra4' in task));

				if (isTaskAssignment(res.recordset)) return;

				this.allTasksForAssignment = res.recordset as DistributionTaskAssignment[];
				this.allTasksForAssignment$.next(this.allTasksForAssignment);
			},
		});
	}

	finishTruckDistributionTask(body: TruckDistributionFinishBody[]) {
		return this._ss.patch(`${this.pathEntry}/finish-distribution-task-as-driver`, { lines: body });
	}

	getOneMainTruckDistributionTask(options: { docnums: string[] }) {
		let params = new HttpParams();

		params = params.appendAll({ DocNum: options.docnums });

		return this._ss.get<TruckDistributionMainSQL>(`${this.pathEntry}/get-one-main-as-driver`, params);
	}

	getTruckDistributionExtras() {
		return this._ss.get<TruckDistributionExtrasResponse>(`${this.pathEntry}/get-all-extras`);
	}

	getOneSubTruckDistributionTask(options: { docnums: string[] }) {
		let params = new HttpParams();

		params = params.appendAll({ DocNum: options.docnums });

		return this._ss.get<TruckDistributionSubSQL>(`${this.pathEntry}/get-sub-task-as-driver`, params);
	}

	markTaskAsOpenedByAgent(body: { DocNum: string[]; OpenedBy: string | null }) {
		let base = `${this.pathEntry}/mark-sub-task-as`;

		switch (body.OpenedBy) {
			case null:
			case '':
				return this._ss.patch(`${base}-free-driver`, body);

			default:
				return this._ss.patch(`${base}-opened-by-driver`, body);
		}
	}

	assignTaskToUser(body: { Extra4: string; AssignTo: string }) {
		return this._ss.patch(`${this.pathEntry}/set-not-assigned`, body);
	}

	getDeliveryLinesList() {
		return this._ss.get<TruckDistributionDeliveryLinesResponse>(`${this.pathEntry}/get-all-delivery-lines`);
	}

	async handleFileUpload(file: File) {
		const fd = new FormData();

		fd.append(file.name, file);

		try {
			const res = await fetch(`${this._ss.CustomerInformation.CustServer}/${this.pathEntry}/upload-camera-picture`, {
				method: 'POST',
				body: fd,
			});

			if (!res.ok) {
				const data = await res.json();
				console.log(data);
				return false;
			}

			console.log('finished fetch');
			return true;
		} catch (error) {
			console.log(error);
			return false;
		}
	}
}
