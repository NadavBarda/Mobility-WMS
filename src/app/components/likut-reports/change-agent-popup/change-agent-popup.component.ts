import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SubAppModes } from '@components/likut-clients/likut-clients.component';
import { TruckDistributionUsers } from '@interfaces/truck-distribution';
import { TruckDistributionService } from '@services/truck-distribution.service';
import { BehaviorSubject } from 'rxjs';

@Component({
	selector: 'app-change-agent-popup',
	templateUrl: './change-agent-popup.component.html',
	styleUrls: ['./change-agent-popup.component.scss'],
})
export class ChangeAgentPopupComponent implements OnInit {
	constructor(
		private dialogRef: MatDialogRef<ChangeAgentPopupComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any,

		private _fb: FormBuilder,
		public _truckDistribution: TruckDistributionService,
	) {}

	pageMode$ = new BehaviorSubject<SubAppModes>('truck-distribution');

	ngOnInit(): void {
		this._truckDistribution.updateDistributionUsersForAssignment();
		console.log(this._truckDistribution.usersForAssignment$);
		console.log(this.data);
	}

	// usersForAssignment$ = new BehaviorSubject<TruckDistributionUsers[]>([]);

	form = this._fb.nonNullable.group({
		agent: [this.data.clientId],
	});

	saveChanges() {
		this._truckDistribution.assignKanbanTaskToAgent({ DocNum: [[this.data.DocNum].toString()], AssignTo: this.form.value.agent.toString() }).subscribe();
	}

	closeDialog(): void {
		this.dialogRef.close();
	}
}
