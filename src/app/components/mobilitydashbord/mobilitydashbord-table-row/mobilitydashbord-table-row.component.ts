import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { DashbordTeudot } from 'src/app/Interfaces/SQL-reports-responses';
import { Teuda } from 'src/app/Interfaces/teuda';
import { StoreService } from 'src/app/services/store.service';

@Component({
	selector: 'app-mobilitydashbord-table-row',
	templateUrl: './mobilitydashbord-table-row.component.html',
	styleUrls: ['./mobilitydashbord-table-row.component.scss'],
})
export class MobilitydashbordTableRowComponent implements OnInit {
	private _ss = inject(StoreService);

	//required inputs
	@Input() teuda: DashbordTeudot;
	@Input() index: number;
	@Input() canEditTeuda: boolean;
	@Input() hasClientIdColumn: boolean;
	@Input() isTeudotForConfirm: boolean;
	@Input() hasTeudaProfitColumn: boolean;
	@Input() hasTeudaSupplyDateColumn: boolean;
	@Input() hasTeudaDeliveryCityColumn: boolean;
	@Input() HasMultipleCompanys: boolean;
	@Input() isActualAdmin: boolean;
	@Input() agentNameDisplay: string;
	@Input() SeeTrucks: string;

	@Input() clientIDKey: string;

	@Output() seeTeudaClicked = new EventEmitter<{ TeudaNum: string; index: number }>();
	@Output() editTeudaClicked = new EventEmitter<{ TeudaNum: string; teudaNewNum: string; index: number }>();
	@Output() seeClientClicked = new EventEmitter<{ teuda: DashbordTeudot }>();
	@Output() seeTrucksClicked = new EventEmitter<{ TeudaNum: string }>();

	shouldDisplayEditTeudaButton = false;

	constructor() {
		// validate all inputs are passed
		if (
			this.teuda == undefined ||
			this.index == undefined ||
			this.canEditTeuda == undefined ||
			this.hasClientIdColumn == undefined ||
			this.isTeudotForConfirm == undefined ||
			this.hasTeudaProfitColumn == undefined ||
			this.hasTeudaSupplyDateColumn == undefined ||
			this.agentNameDisplay == undefined ||
			this.clientIDKey == undefined
		) {
			throw new Error('All inputs must be passed');
		}
	}

	ngOnInit(): void {
		this.shouldDisplayEditTeudaButton = this.teuda?.TeudaStatus && ![0, 1].includes(this.teuda?.TeudaStatus) && (this.teuda.TeudaStatus !== 3 || this._ss.CustomerInformation.EditTeuda === 3);
	}

	seeTeuda() {
		const TeudaNum = this.teuda.TeudaNum;
		const index = this.index;
		document.body.classList.add('no-scroll');
		this.seeTeudaClicked.emit({ TeudaNum, index });
	}

	editTeuda() {
		const TeudaNum = this.teuda.TeudaNum;
		const teudaNewNum = this.teuda.TeudaNewNum;
		const index = this.index;
		this.editTeudaClicked.emit({ TeudaNum, teudaNewNum, index });
	}

	seeClient() {
		this.seeClientClicked.emit({ teuda: this.teuda });
	}
}
