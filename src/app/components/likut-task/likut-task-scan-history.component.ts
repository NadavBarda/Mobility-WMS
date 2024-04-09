import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ScanHistoryItem } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';

@Component({
	selector: 'app-likut-task-scan-history',
	template: `
		<div class="wrapper">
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
					<tr *ngFor="let scan of data.scans">
						<td>{{ scan.barcode }}</td>
						<td>{{ scan.weight }}</td>
						<td>{{ scan.time | date : 'dd/MM/yy' }}</td>
						<td>
							<button mat-icon-button><mat-icon color="primary">close</mat-icon></button>
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	`,
	styles: [``],
})
export class LikutTaskScanHistoryComponent implements OnInit {
	constructor(public _likut: LikutService, @Inject(MAT_DIALOG_DATA) public data: { scans: ScanHistoryItem[] }) {}

	ngOnInit() {
		console.log('i live!!!');
	}
}
