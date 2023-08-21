import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import {
	TruckDistributionAssignmentTable,
	TruckDistributionDeliveryLinesResponse,
	TruckDistributionDisplay,
	TruckDistributionExtrasResponse,
	TruckDistributionFinishBody,
	TruckDistributionMainSQL,
	TruckDistributionSubSQL,
	TruckDistributionUsers,
} from '../Interfaces/truck-distribution';
import { AdminTypes } from '../Interfaces/users';
import { StoreService } from './store.service';
import { TextService } from './text.service';

@Injectable({
	providedIn: 'root',
})
export class TruckDistributionService {
	constructor(private _ss: StoreService, private _text: TextService) {}

	uniqueText: Partial<typeof this._text.store> = {
		mainTasks: `משימות הפצה`,
		teudaName: `תעודת הפצה`,
		name: {
			'1': 'שם הנהג',
			'2': 'שם מנהל',
			'3': 'לא בשימוש',
		},
		ordered: 'כמות',
		quantityCollected: { '0': `יחידות בפועל`, '0-2': 'אריזות בפועל', '1': 'כמות בפועל', '2': 'כמות בפועל' },
	};

	truckDistributionOpened: { sub: TruckDistributionSubSQL[]; task: TruckDistributionDisplay } = {
		sub: [],
		task: { clientid: '', clientName: '', status: '0', teudot: {}, totalRow: 0, totalTeudot: 0, address: '', phone: '', taskID: '', storageKey: '' },
	};

	deliveryLineChosen: TruckDistributionDeliveryLinesResponse = { Extra1: null, Extra2: null, Name: '', UserID: '' };

	Admin: AdminTypes | null = localStorage.getItem('Admin') as AdminTypes | null;

	worksIn: 'singles' | 'packs' | 'both' = 'singles';

	extras$ = new BehaviorSubject<TruckDistributionExtrasResponse[]>([]);
	extrasDisplay$ = this.extras$.pipe(map(extras => extras));

	private readonly pathEntry = 'mobil/truck-distribution';

	getAllTruckDistributionTasksForMain(mode: 'assignment' | 'clientsTask' | 'password', onlyAssigned?: string) {
		let endpoint = 'get-all-main-as-driver';

		if (mode === 'assignment') {
			if (!onlyAssigned) throw 'Not Allowed';
			endpoint = 'get-not-assigned/' + onlyAssigned;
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

	getAllTruckDistributionUsers() {
		return this._ss.get<TruckDistributionUsers>(`${this.pathEntry}/get-truck-distribution-users`);
	}

	getTruckAssignment(mode: 'main' = 'main') {
		let endpoint = '';

		if (mode === 'main') {
			endpoint = 'get-not-assigned';
		}
		return this._ss.get<TruckDistributionAssignmentTable>(`${this.pathEntry}/${endpoint}`);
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
