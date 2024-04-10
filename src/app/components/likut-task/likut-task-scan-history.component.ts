import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ScanHistoryItem } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';

@Component({
	selector: 'app-likut-task-scan-history',
	template: `
		<div mat-dialog-content class="wrapper">
			<div class="title">
				<h2>Scan History</h2>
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
					<tr *ngFor="let scan of data">
						<td>{{ scan.barcode }}</td>
						<td>{{ scan.weight }}</td>
						<td>{{ scan.time | date : 'dd/MM/yy' }}</td>
						<td>
							<button mat-icon-button (click)="_likut.handleRemoveScanFromHistory(scan.time)"><mat-icon color="primary">close</mat-icon></button>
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
export class LikutTaskScanHistoryComponent implements OnInit {
	constructor(private dialogRef: MatDialogRef<LikutTaskScanHistoryComponent>, public _likut: LikutService, @Inject(MAT_DIALOG_DATA) public data: ScanHistoryItem[]) {}

	// TODO Instead of injecting, use a service to get the data, and then display it in the table
	ngOnInit() {
		console.log('i live!!!');
	}

	onYesClick() {
		this.dialogRef.close();
	}
}
