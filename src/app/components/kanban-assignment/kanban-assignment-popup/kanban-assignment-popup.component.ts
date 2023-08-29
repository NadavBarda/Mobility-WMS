import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DistributionTaskAssignment } from 'src/app/Interfaces/truck-distribution';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';

@Component({
	selector: 'app-kanban-assignment-popup',
	templateUrl: './kanban-assignment-popup.component.html',
	styleUrls: ['./kanban-assignment-popup.component.scss'],
})
export class KanbanAssignmentPopupComponent implements OnInit {
	constructor(
		private dialogRef: MatDialogRef<KanbanAssignmentPopupComponent>,
		@Inject(MAT_DIALOG_DATA) public data: DistributionTaskAssignment,
		private _fb: FormBuilder,
		public _truckDistribution: TruckDistributionService,
	) {}

	form = this._fb.nonNullable.group({
		date: [this.data.date],
		agent: [this.data.agent],
	});

	ngOnInit(): void {}

	changeDay() {}

	onNoClick(): void {
		this.dialogRef.close();
	}
}
