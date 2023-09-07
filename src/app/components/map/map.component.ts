import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { icon, LatLngTuple, Map, map, Marker, tileLayer } from 'leaflet';
import { BehaviorSubject, Subject, delay, takeUntil } from 'rxjs';
import { TruckDistributionMainSQL } from 'src/app/Interfaces/truck-distribution';
import { MarkerInfo, MarkerService, TeudaMarkerPopupData } from 'src/app/services/marker.service';
import { UtilService } from 'src/app/services/util.service';

const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const shadowUrl = 'assets/marker-shadow.png';
const iconDefault = icon({
	iconRetinaUrl,
	iconUrl,
	shadowUrl,
	iconSize: [25, 41],
	iconAnchor: [12, 41],
	popupAnchor: [1, -34],
	tooltipAnchor: [16, -28],
	shadowSize: [41, 41],
});
Marker.prototype.options.icon = iconDefault;

@Component({
	selector: 'app-map',
	templateUrl: './map.component.html',
	styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit, OnDestroy {
	constructor(private _marker: MarkerService, private _util: UtilService) {}

	@Input() coordinates: MarkerInfo<TeudaMarkerPopupData>[] = [];
	@Input() coordinatesDistribution: MarkerInfo<TruckDistributionMainSQL>[];
	@Output() isFullscreenEvent = new EventEmitter<boolean>();

	private map: Map;
	private isFullscreen = new BehaviorSubject(false);

	private destroy$ = new Subject<void>();

	private initMap(): void {
		this.map = map('map');

		if (this.coordinates.length) {
			this.map.fitBounds(this.coordinates.map(coord => [+coord.latitude, +coord.longitude] as LatLngTuple));
		}
		if (this.coordinatesDistribution.length) {
			this.map.fitBounds(this.coordinatesDistribution.map(coord => [+coord.latitude, +coord.longitude] as LatLngTuple));
		}

		const tiles = tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 18,
			minZoom: 3,
		});

		tiles.addTo(this.map);

		this.isFullscreen.pipe(delay(50), takeUntil(this.destroy$)).subscribe(() => {
			this.map.invalidateSize();
		});
	}

	ngAfterViewInit(): void {
		this.initMap();
		if (this.coordinates.length) {
			this._marker.addCoordinates(this.map, this.coordinates);
		}
		if (this.coordinatesDistribution.length) {
			this._marker.addCoordinates(this.map, this.coordinatesDistribution);
		}
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	handleFullscreenButtonPress() {
		this.isFullscreen.next(!this.isFullscreen.value);
		this.isFullscreenEvent.emit(this.isFullscreen.value);
	}

	handleClearAllMarkers() {
		this._marker.clearMap();
	}
}
