import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { LatLngTuple, Map, map, tileLayer } from 'leaflet';
import { MarkerService } from 'src/app/services/marker.service';
import { ClientResponse, Coordinate, MapMarker } from '@interfaces/map';
import { GeolocationService } from '@ng-web-apis/geolocation';
import { take } from 'rxjs';
import { HttpService } from '../../services/http.service';
import { StoreService } from '@services/store.service';

const demoMapMarker: MapMarker = {
  latitude: 32.0069513,
  longitude: 34.7630199,
  data: [
    {
      title: 'אריק המלשין',
      data: 'Data 1',
    },
    {
      title: 'Marker 2',
      data: 'Data 2',
    },
  ],
};

// \\\\bbsrv\\rep\\2025\\4\\1990167.pdf
// Define constants locally to avoid global scope pollution

@Component({
  selector: 'app-map-standalone',
  standalone: true,
  imports: [CommonModule],
  template: ` <div class="map-container" #mapContainer></div> `,
  styleUrls: ['./map.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLElement>;

  @Input() coordinates: MapMarker[] = [demoMapMarker];
  @Input() customZoom?: number;

  @Output() readonly isFullscreenEvent = new EventEmitter<boolean>();

  private markerService = inject(MarkerService);
  private storeService = inject(StoreService);
  private readonly geolocation$ = inject(GeolocationService);
  private httpService = inject(HttpService);
  private map?: Map;
  private isFullscreen = false;
  private readonly CENTER: LatLngTuple = [32.0069513, 34.7630199];
  private center?: Coordinate;
  @Input() radius?: number = 5;

  ngAfterViewInit(): void {
    this.initMap();
    this.centerOnUserLocation();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;
    if (changes['coordinates'] || changes['radius']) {
      this.refreshMapLayers();
      if (changes['radius'] && !changes['coordinates']) {
        this.getNearestStops();
      }
    }

    if (changes['customZoom'] && this.customZoom) {
      this.map.setZoom(this.customZoom);
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    if (!this.mapContainer) return;

    this.map = map(this.mapContainer.nativeElement, {
      center: this.CENTER,
      zoom: this.customZoom || 9,
    });

    tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 3,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    this.refreshMapLayers();
  }

  private centerOnUserLocation(): void {
    this.geolocation$.pipe(take(1)).subscribe((position) => {
      if (!this.map) return;
      this.center = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      this.map.setView([this.center.latitude, this.center.longitude], this.customZoom || 13);
      this.getNearestStops();
    });
  }

  private getNearestStops(): void {
    if (!this.center || !this.radius) return;
    const url = `/mobil/get-clients-by-gps/${this.center.latitude}/${this.center.longitude}/${this.radius}/${this.storeService.AgentIdConnected}`;
    this.httpService
      .get<{ recordset: ClientResponse[] }>(url)
      .subscribe((res) => this.handleClientsResponse(res.recordset));
  }

  /**
   * Central logic to clear and redraw markers/paths
   */
  private refreshMapLayers(): void {
    if (!this.map) return;
    this.markerService.clearMap();
    this.markerService.addCoordinates(this.map, this.coordinates);
    this.adjustBounds();
  }

  private handleClientsResponse(clientsData: ClientResponse[]): void {
    const myMarker = this.buildMyMarkers();
    const markers = this.buildMarkers(clientsData);
    this.markerService.addCoordinates(this.map, [myMarker, ...markers]);
  }

  private buildMyMarkers(): MapMarker {
    return {
      latitude: this.center.latitude,
      longitude: this.center.longitude,
      data: [
        {
          title: 'אני',
          data: 'אני',
        },
      ],
    };
  }

  private buildMarkers(clientsData: ClientResponse[]): MapMarker[] {
    return clientsData.map((client) => ({
      latitude: client.lat,
      longitude: client.lon,
      data: [
        {
          title: client.Client_Name,
          data: client.ClientId,
        },
      ],
    }));
  }

  private adjustBounds(): void {
    if (!this.map) return;

    const allCoords: LatLngTuple[] = [];

    if (this.coordinates?.length) {
      this.coordinates.forEach((c) => allCoords.push([+c.latitude, +c.longitude]));
    }
    if (allCoords.length > 0) {
      this.map.fitBounds(allCoords, { padding: [20, 20] }); // Added padding for aesthetics
    } else {
      this.map.setView(this.CENTER, this.customZoom || 9);
    }
  }

  handleFullscreenButtonPress(): void {
    this.isFullscreen = !this.isFullscreen;
    this.isFullscreenEvent.emit(this.isFullscreen);

    setTimeout(() => {
      this.map?.invalidateSize();
    }, 200);
  }
}
