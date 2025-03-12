import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { StoreService } from '@services/store.service';
import { BehaviorSubject, combineLatest, map, of, Subject, takeUntil } from 'rxjs';
import { LikutTaskDisplayWithAssignment } from 'src/app/Interfaces/likut';
import { TruckDistributionTaskDisplayWithAssignment } from 'src/app/Interfaces/truck-distribution';
import { TruckLoadingTaskDisplayWithAssignment } from 'src/app/Interfaces/truck-loading';
import { TaskTextVisibilityPipe } from 'src/app/Pipes/task-text-visibility.pipe';
import { LikutService } from 'src/app/services/likut.service';
import { LoadingService } from 'src/app/services/loading.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { TruckLoadingService } from 'src/app/services/truck-loading.service';
import { SubAppModes } from '../../likut-clients/likut-clients.component';
import { KanbanDeleteAssignmentPopupComponent } from './kanban-delete-assignment-popup/kanban-delete-assignment-popup.component';

@Component({
	selector: 'app-kanban-assignment-popup',
	templateUrl: './kanban-assignment-popup.component.html',
	styleUrls: ['./kanban-assignment-popup.component.scss'],
})
export class KanbanAssignmentPopupComponent implements OnInit, OnDestroy {
	constructor(
		private dialogRef: MatDialogRef<KanbanAssignmentPopupComponent>,
		@Inject(MAT_DIALOG_DATA) public data: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment,
		private _fb: FormBuilder,
		public _truckDistribution: TruckDistributionService,
		public _truckLoading: TruckLoadingService,
		public _likut: LikutService,
		public _loading: LoadingService,
		private _ss: StoreService,
		private dialog: MatDialog,
	) {}

	form = this._fb.nonNullable.group({
		date: [''],
		agent: [this.data.AssignTo || ''],
	});

	shouldShowDate = this.determineDistributionTask(this.data) || this.determineLoadingTask(this.data);

	destroy$ = new Subject<void>();
	pageMode$ = new BehaviorSubject<SubAppModes>('truck-distribution');

	// showTaskDeleteButton$ = this.pageMode$.pipe(
	// 	map(mode => {
	// 		// if (mode === 'likut') return true;

	// 		// return false;
	// 		return true
	// 	}),
	// );

	showTaskDeleteButton$ = of(true);

	// PDFList$ = new BehaviorSubject([]);
	shouldShowPDFPopup$ = new BehaviorSubject(false);
	currentPage$ = new BehaviorSubject(1);
	PDFArray$ = new BehaviorSubject<string[]>([]);
	pdfSRC$ = combineLatest([this.PDFArray$, this.currentPage$]).pipe(map(([array, page]) => array[page - 1] || ''));
	moreThanOnePage$ = this.PDFArray$.pipe(map(array => array.length > 1));
	anyPDFsToShow$ = this.PDFArray$.pipe(map(pdfs => pdfs.length > 0));

	ngOnInit(): void {
		console.log(this._truckDistribution.usersForAssignment$);

		this.init();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	init() {
		this.resolvePageMode();

		if (this.determineLikutTask(this.data)) {
			this.form.controls.agent.setValue(this.data.AssignedTo || '');
		}

		if (this.determineDistributionTask(this.data)) {
			const PDFs = Object.values(this.data.teudot)
				.filter(teuda => teuda.OrgPDF)
				.map(teuda => this._truckDistribution.resolvePDFLink({ filename: teuda.OrgPDF, mode: 'OrgPDF' }));

			console.log(PDFs);

			this.PDFArray$.next(PDFs);
			// this.pdfSRC$.next(PDFs[0]);
			if (this.shouldShowDate) {
				this.form.controls.date.setValue(this.data.PODDate);
			}
		}
		if (this.determineLoadingTask(this.data)) {
			if (this.shouldShowDate) {
				this.form.controls.date.setValue(this.data.LoadDate);
			}
		}

		if (
			this.data.OpenedBy ||
			TaskTextVisibilityPipe.prototype.transform(this.data.status, this._truckLoading.Admin) ||
			TaskTextVisibilityPipe.prototype.transform(this.data.status, this._likut.Admin)
		) {
			this.form.disable();
		}

		this.form.controls.date.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			if (this.determineDistributionTask(this.data)) {
				this._truckDistribution.taskAssignmentPopupDateChange.emit({ newDate: value, task: this.data });
			}
			if (this.determineLoadingTask(this.data)) {
				this._truckLoading.taskAssignmentPopupDateChange.emit({ newDate: value, task: this.data });
			}
			// if (this.determineLikutTask(this.data)) {
			// 	this._likut.taskAssigmentPopupDateChange.emit({ newDate: value, task: this.data });
			// }
		});

		this.form.controls.agent.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
			value ||= null;
			if (this.determineDistributionTask(this.data)) {
				this._truckDistribution.taskAssignmentPopupAgentChange.emit({ newAgent: value, task: this.data });
			}
			if (this.determineLoadingTask(this.data)) {
				this._truckLoading.taskAssignmentPopupAgentChange.emit({ newAgent: value, task: this.data });
			}
			if (this.determineLikutTask(this.data)) {
				this._likut.taskAssignmentPopupAgentChange.emit({ newAgent: value, task: this.data });
			}
		});
	}

	onNoClick(): void {
		this.dialogRef.close();
	}

	deleteTask() {
		if (this.determineDistributionTask(this.data)) {
			const dialog = this.dialog.open(KanbanDeleteAssignmentPopupComponent);
			dialog
				.afterClosed()
				.pipe(takeUntil(this.destroy$))
				.subscribe(val => {
					if (val && this.determineDistributionTask(this.data)) {
						this.data.remark = val.remark;
						this._truckDistribution.taskAssignmentPopupCancelTask.emit(this.data);
					}
				});
			return;
		}
		const confirmation = confirm('האם אתה בטוח שברצונך למחוק משימה זו?');
		if (!confirmation) return;
		if (this.determineDistributionTask(this.data)) {
			this._truckDistribution.taskAssignmentPopupCancelTask.emit(this.data);
		}
		// if (this.determineLoadingTask(this.data)) {
		// 	this._truckLoading.deleteTask(this.data);
		// }
		if (this.determineLikutTask(this.data)) {
			this._likut.taskAssignmentPopupCancelTask.emit(this.data);
		}
		this.dialogRef.close();
	}

	resolvePageMode() {
		let path: SubAppModes;
		if (location.pathname.includes('truck-loading')) path = 'truck-loading';
		if (location.pathname.includes('truck-distribution')) path = 'truck-distribution';
		if (location.pathname.includes('likut')) path = 'likut';
		this.pageMode$.next(path);
	}

	togglePDFPopup(mode = false) {
		// if (mode && this.signatureState$.value.signed) return;
		this.shouldShowPDFPopup$.next(mode || !this.shouldShowPDFPopup$.value);
	}

	changePage(action: 'next' | 'previous') {
		if (action === 'next') {
			this.currentPage$.next(Math.min(this.currentPage$.value + 1, this.PDFArray$.value.length));
		}
		if (action === 'previous') {
			this.currentPage$.next(Math.max(this.currentPage$.value - 1, 1));
		}
	}

	determineDistributionTask(
		task: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment | LikutTaskDisplayWithAssignment,
	): task is TruckDistributionTaskDisplayWithAssignment {
		return 'PODDate' in task;
	}

	determineLoadingTask(task: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment | LikutTaskDisplayWithAssignment): task is TruckLoadingTaskDisplayWithAssignment {
		return 'LoadDate' in task;
	}

	determineLikutTask(task: TruckDistributionTaskDisplayWithAssignment | TruckLoadingTaskDisplayWithAssignment | LikutTaskDisplayWithAssignment): task is LikutTaskDisplayWithAssignment {
		return 'LikutDate' in task;
	}
}
