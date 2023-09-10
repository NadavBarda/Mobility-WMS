import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, combineLatest, map, startWith, Subject, takeUntil } from 'rxjs';
import { TruckDistributionMainSQL, TruckDistributionUsers } from 'src/app/Interfaces/truck-distribution';
import { MapDistributionService } from 'src/app/services/map-distribution.service';
import { MarkerInfo } from 'src/app/services/marker.service';
import { TextService } from 'src/app/services/text.service';
import { TruckDistributionService } from 'src/app/services/truck-distribution.service';
import { Time, UtilService } from 'src/app/services/util.service';
import { MapDistributionPopupComponent } from './map-distribution-popup/map-distribution-popup.component';

@Component({
	selector: 'app-map-distribution',
	templateUrl: './map-distribution.component.html',
	styleUrls: ['./map-distribution.component.scss'],
})
export class MapDistributionComponent implements OnInit {
	constructor(
		public _util: UtilService,
		public _text: TextService,
		public _truckDistribution: TruckDistributionService,
		private _dialog: MatDialog,
		public _mapDistribution: MapDistributionService,
	) {}

	allTruckDistributionTeudot: TruckDistributionMainSQL[] = [];

	destroy$ = new Subject<void>();

	coordinates$ = new BehaviorSubject<MarkerInfo<TruckDistributionMainSQL>[]>([]);
	relevantTasks$ = new BehaviorSubject<MarkerInfo<TruckDistributionMainSQL>[]>([]);
	shouldMapShow$ = this.coordinates$.pipe(map(array => !!array.length));
	recalculateMap$ = new BehaviorSubject(false);

	agentsControl = new FormControl(this._truckDistribution.usersForAssignment$.value);

	ngOnInit(): void {
		// this.getAllInitialTasks();

		this.openDialog();

		this._truckDistribution.usersForAssignment$.pipe(takeUntil(this.destroy$)).subscribe(users => {
			this.agentsControl.setValue(users);
		});

		if (!this._truckDistribution.usersForAssignment$.value.length) {
			this._truckDistribution.updateDistributionUsersForAssignment();
		}

		this.setupInteractivity();

		this._dialog.afterAllClosed.subscribe(() => {
			this.coordinates$.next([]);
			this.getAllInitialTasks();
		});
	}

	getAllInitialTasks() {
		this._truckDistribution
			.getAllTruckDistributionTasksForMain('map', {
				date: new Date(this._mapDistribution.showDateControl.value.getTime() - new Date().getTimezoneOffset() * Time.minuteInMilliseconds).toISOString().slice(0, 10),
			})
			.pipe(takeUntil(this.destroy$))
			.subscribe({
				next: res => {
					if (typeof res === 'string') return;

					this.allTruckDistributionTeudot = res.recordset.filter(task => task.Coordinates);

					const coordinates = this.allTruckDistributionTeudot.map(task => ({ data: task, latitude: JSON.parse(task.Coordinates).latitude, longitude: JSON.parse(task.Coordinates).longitude }));
					this.coordinates$.next(coordinates);
				},
				error: err => {
					console.error(err);
				},
			});
	}

	setupInteractivity() {
		const tasks$ = this.coordinates$.pipe(startWith([] as MarkerInfo<TruckDistributionMainSQL>[]));
		const users$ = this.agentsControl.valueChanges.pipe(startWith([] as TruckDistributionUsers[]));

		combineLatest([tasks$, users$])
			.pipe(takeUntil(this.destroy$))
			.subscribe(([tasks, users]) => {
				let filtered = [...tasks];

				if (!users.length) {
					filtered = [];
				}

				const usersSet = new Set(users.map(user => user.AgentID));
				filtered = filtered.filter(task => usersSet.has(task.data.AssignTo));

				this.relevantTasks$.next(filtered);
				this.recalculateMap$.next(!this.recalculateMap$.value);
			});
	}

	openDialog() {
		this._dialog.open(MapDistributionPopupComponent);
	}
}
