import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { circleMarker, Map, marker as Mark } from 'leaflet';
import { MapPopupService } from './map-popup.service';

@Injectable({
	providedIn: 'root',
})
export class MarkerService {
	// capitals: string = '/assets/data/usa-capitals.geojson';

	constructor(private _http: HttpClient, private _mapPopup: MapPopupService) {}

	makeCapitalMarkers(map: Map): void {
		// this._http.get(this.capitals).subscribe((res: any) => {
		// 	for (const c of res.features) {
		// 		const lon = c.geometry.coordinates[0];
		// 		const lat = c.geometry.coordinates[1];
		// 		const marker = Mark([lat, lon]);
		// 		marker.addTo(map);
		// 	}
		// });
	}

	makeCapitalCircleMarkers(map: Map): void {
		// this._http.get(this.capitals).subscribe((res: any) => {
		// 	const maxPop = Math.max(...res.features.map(x => x.properties.population), 0);
		// 	for (const c of res.features) {
		// 		const lon = c.geometry.coordinates[0];
		// 		const lat = c.geometry.coordinates[1];
		// 		const circle = circleMarker([lat, lon], { radius: MarkerService.scaledRadius(c.properties.population, maxPop) });
		// 		circle.bindPopup(this._mapPopup.makeCapitalPopup(c.properties));
		// 		circle.addTo(map);
		// 	}
		// });
	}

	static scaledRadius(val: number, maxVal: number): number {
		return 20 * (val / maxVal);
	}
}
