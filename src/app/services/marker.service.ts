import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { circleMarker, LatLngExpression, LatLngTuple, Map, marker as Mark, Marker } from 'leaflet';
import { TruckDistributionMainSQL } from '../Interfaces/truck-distribution';

export type TeudaMarkerPopupData = { TeudaTotal: string; TeudaCreateDate: string };
export type MarkerInfo<T> = { longitude: string; latitude: string; data: T };

interface PopupData {
	// Define the properties needed for the popup template
}

@Injectable({
	providedIn: 'root',
})
export class MarkerService {
	constructor(private _http: HttpClient) {}

	pastMarkers: Marker[] = [];
	markers: Marker[] = [];

	addCoordinates<T>(map: Map, coords: MarkerInfo<T>[], forTeuda = true) {
		for (const coord of coords) {
			const marker = Mark([+coord.latitude, +coord.longitude]);
			this.resolveMarkerModeAndAddPopupMarkup(marker, coord.data);

			marker.addTo(map);
			this.markers.push(marker);
		}
	}

	clearMap() {
		for (const marker of this.markers) {
			marker.remove();
		}

		this.markers = [];
	}

	private resolveMarkerModeAndAddPopupMarkup(marker: Marker, data: TeudaMarkerPopupData | TruckDistributionMainSQL | PopupData) {
		if (this.isTeudaData(data)) {
			marker.bindPopup(this.generateTeudaPopupTemplate(data));
			return;
		}

		if (this.isTruckDistributionData(data)) {
			marker.bindPopup(this.generateTruckPopupTemplate(data));
			return;
		}

		marker.bindPopup(this.generatePopupTemplate(data));
	}

	private generatePopupTemplate(data: PopupData): string {
		return ``;
	}
	private generateTruckPopupTemplate(data: TruckDistributionMainSQL): string {
		const divOuterLeft = '<div style="text-align:right;direction:rtl;">';
		//prettier-ignore
		const details = [
			`כתובת: ${data.Address}`,
			`מס' תעודה: ${data.DocNum}`,
			`סוכן: ${data.AssignTo}`,
			`הערה: ${data.Comment}`,
			// `חתימה: <img style="max-width:100%;" src="${data.SignatureString}" >`,
		];
		return details.map(detail => divOuterLeft + detail + '</div>').join('');
	}

	private generateTeudaPopupTemplate(data: TeudaMarkerPopupData) {
		return `<div style="text-align:right;">סה"כ: ${data.TeudaTotal}</div>
			<div style="text-align:right;">תאריך: ${data.TeudaCreateDate}</div>`;
	}

	isTeudaData(data: any): data is TeudaMarkerPopupData {
		return 'TeudaTotal' in data && 'TeudaCreateDate' in data;
	}

	isTruckDistributionData(data: any): data is TruckDistributionMainSQL {
		return 'PODDate' in data && 'DocNum' in data;
	}
}
