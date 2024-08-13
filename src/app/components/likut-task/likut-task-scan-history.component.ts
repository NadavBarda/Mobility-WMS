import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { ScanHistoryItem } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';

@Component({
	selector: 'app-likut-task-scan-history',
	template: `
		<div mat-dialog-content class="wrapper">
			<div class="title">
				<h2>סריקות</h2>
			</div>

			<table>
				<thead>
					<tr>
						<th>פריט</th>
						<th>משקל</th>
						<th>שעה</th>
						<th>הסר</th>
					</tr>
				</thead>
				<tbody>
					<tr *ngFor="let scan of _likut.scansDisplay$ | async">
						<td>{{ scan.barcode }}</td>
						<td>{{ scan.weight | number : '1.0-3' }}</td>
						<td>{{ scan.time | date : 'HH:mm:ss' }}</td>
						<td>
							<button mat-icon-button (click)="_likut.handleRemoveScanFromHistory(scan.id)"><mat-icon color="primary">close</mat-icon></button>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<div mat-dialog-actions>
			<button mat-button (click)="onYesClick()" cdkFocusInitial>סגור</button>
		</div>
	`,
	styles: [
		`
			.wrapper {
				direction: rtl;
			}
		`,
	],
})
export class LikutTaskScanHistoryComponent implements OnInit, OnDestroy {
	_likut = inject(LikutService);
	private dialogRef = inject(MatDialogRef<LikutTaskScanHistoryComponent>);

	constructor(@Inject(MAT_DIALOG_DATA) public data: ScanHistoryItem[]) {}

	destroy$ = new Subject<void>();

	// TODO Instead of injecting, use a service to get the data, and then display it in the table
	ngOnInit() {
		this._likut.scansDisplay$.pipe(takeUntil(this.destroy$)).subscribe(data => {
			if (!data.length) {
				this.dialogRef.close();
			}
		});
	}

	onYesClick() {
		this.dialogRef.close();
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
