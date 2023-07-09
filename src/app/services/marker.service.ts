import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { circleMarker, LatLngExpression, LatLngTuple, Map, marker as Mark } from 'leaflet';

type MarkerPopupData = { TeudaTotal: string; TeudaCreateDate: string };
export type MarkerInfo = { longitude: string; latitude: string; data: MarkerPopupData };

@Injectable({
	providedIn: 'root',
})
export class MarkerService {
	constructor(private _http: HttpClient) {}

	addCoordinates(map: Map, coords: MarkerInfo[]) {
		for (const coord of coords) {
			const marker = Mark([+coord.latitude, +coord.longitude]);
			marker.bindPopup(this.generatePopupTemplate(coord.data));
			marker.addTo(map);
		}
	}

	private generatePopupTemplate(data: MarkerPopupData): string {
		return `<div style="text-align:right;">סה"כ: ${data.TeudaTotal}</div>
			<div style="text-align:right;">תאריך: ${data.TeudaCreateDate}</div>`;
	}
}
