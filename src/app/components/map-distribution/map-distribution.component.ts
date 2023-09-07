import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, map, Subject, takeUntil } from 'rxjs';
import { TruckDistributionMainSQL } from 'src/app/Interfaces/truck-distribution';
import { MarkerInfo } from 'src/app/services/marker.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { UtilService } from 'src/app/services/util.service';
import { MapDistributionPopupComponent } from './map-distribution-popup/map-distribution-popup.component';

@Component({
	selector: 'app-map-distribution',
	templateUrl: './map-distribution.component.html',
	styleUrls: ['./map-distribution.component.scss'],
})
export class MapDistributionComponent implements OnInit {
	constructor(public _util: UtilService, public _text: TextService, private _truckDistribution: TruckDistributionService, private _dialog: MatDialog) {}

	allTruckDistributionTeudot: TruckDistributionMainSQL[] = [];

	destroy$ = new Subject<void>();

	coordinates: MarkerInfo<TruckDistributionMainSQL>[] = [];
	coordinates$ = new BehaviorSubject<MarkerInfo<TruckDistributionMainSQL>[]>([]);
	shouldMapShow$ = this.coordinates$.pipe(map(array => !!array.length));

	ngOnInit(): void {
		// this.getAllInitialTasks();

		this._dialog.open(MapDistributionPopupComponent);
	}

	getAllInitialTasks() {
		this._truckDistribution
			.getAllTruckDistributionTasksForMain('assignment')
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string') return;

					this.allTruckDistributionTeudot = res.recordset.filter(task => task.Coordinates);

					this.coordinates = this.allTruckDistributionTeudot.map(task => ({ data: task, latitude: JSON.parse(task.Coordinates).latitude, longitude: JSON.parse(task.Coordinates).longitude }));
					this.coordinates$.next(this.coordinates);

					// this.buildData();
				},
				error: err => {
					console.error(err);
				},
			});
	}
}
