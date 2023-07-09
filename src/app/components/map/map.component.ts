import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { icon, LatLngTuple, Map, map, Marker, tileLayer } from 'leaflet';
import { MarkerInfo, MarkerService } from 'src/app/services/marker.service';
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
export class MapComponent implements AfterViewInit {
	constructor(private _marker: MarkerService, private _util: UtilService) {}

	@Input() coordinates: MarkerInfo[];

	// dummyCoordinates: MarkerInfo[] = [
	// 	{
	// 		latitude: 32.0985643,
	// 		longitude: 34.9067341,
	// 		data: { TeudaCreateDate: this._util.returnDateFormatted(new Date(), { isTrueISO: true, onlyTime: false }), TeudaTotal: this._util.returnNumberAsCurrencyShekel(10_000) },
	// 	},
	// 	{
	// 		latitude: 31.7585643,
	// 		longitude: 35.2067341,
	// 		data: { TeudaCreateDate: this._util.returnDateFormatted(new Date(), { isTrueISO: true, onlyTime: false }), TeudaTotal: this._util.returnNumberAsCurrencyShekel(10_000) },
	// 	},
	// ];

	private map: Map;

	private initMap(): void {
		this.map = map('map');

		this.map.fitBounds(this.coordinates.map(coord => [+coord.latitude, +coord.longitude] as LatLngTuple));

		// zoom 14

		const tiles = tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 18,
			minZoom: 3,
		});

		tiles.addTo(this.map);
	}

	ngAfterViewInit(): void {
		this.initMap();
		this._marker.addCoordinates(this.map, this.coordinates);
	}
}
