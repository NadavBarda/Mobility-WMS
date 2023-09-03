import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { TruckDistributionTaskDisplayWithAssignment } from 'src/app/Interfaces/truck-distribution';
import { LoadingService } from 'src/app/services/loading.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';

@Component({
	selector: 'app-kanban-assignment-popup',
	templateUrl: './kanban-assignment-popup.component.html',
	styleUrls: ['./kanban-assignment-popup.component.scss'],
})
export class KanbanAssignmentPopupComponent implements OnInit, OnDestroy {
	constructor(
		private dialogRef: MatDialogRef<KanbanAssignmentPopupComponent>,
		@Inject(MAT_DIALOG_DATA) public data: TruckDistributionTaskDisplayWithAssignment,
		private _fb: FormBuilder,
		public _truckDistribution: TruckDistributionService,
		public _loading: LoadingService,
	) {}

	form = this._fb.nonNullable.group({
		date: [this.data.PODDate],
		agent: [this.data.AssignTo || ''],
	});

	destroy$ = new Subject<void>();

	ngOnInit(): void {
		this.init();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	init() {
		if (this.data.OpenedBy || this.data.status === '1') {
			this.form.disable();
		}

		this.form.controls.date.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			this._truckDistribution.taskAssigmentPopupDateChange.emit({ newDate: value, task: this.data });
		});

		this.form.controls.agent.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			value ||= null;
			this._truckDistribution.taskAssigmentPopupAgentChange.emit({ newAgent: value, task: this.data });
		});
	}

	onNoClick(): void {
		this.dialogRef.close();
	}
}
