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
import { icon, IconOptions, LatLngTuple, Map, map, tileLayer } from 'leaflet';
import { TruckDistributionMainSQL } from 'src/app/Interfaces/truck-distribution';
import { MarkerInfo, MarkerService, TeudaMarkerPopupData } from 'src/app/services/marker.service';
import { Coordinate, MapMarker } from '@interfaces/map';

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

  @Input() coordinates: MapMarker[] = [];
  @Input() coordinatesDistribution: MarkerInfo<TruckDistributionMainSQL>[] = [];
  @Input() customZoom?: number;

  @Output() readonly isFullscreenEvent = new EventEmitter<boolean>();

  private markerService = inject(MarkerService);
  private map?: Map;
  private isFullscreen = false;
  private readonly CENTER: LatLngTuple = [32.0069513, 34.7630199];

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.map && (changes['coordinates'] || changes['coordinatesDistribution'])) {
      this.refreshMapLayers();
    }

    if (this.map && changes['customZoom'] && this.customZoom) {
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

  /**
   * Central logic to clear and redraw markers/paths
   */
  private refreshMapLayers(): void {
    if (!this.map) return;

    this.markerService.clearMap();

    if (this.coordinates?.length) {
      this.markerService.addCoordinates(this.map, this.coordinates);
    }
    if (this.coordinatesDistribution?.length) {
      this.markerService.addCoordinatesTruckDistribution(this.map, this.coordinatesDistribution);
    }

    // Draw Paths
    if (this.coordinatesDistribution?.length) {
      this.markerService.drawPathDistribution(this.map, this.coordinatesDistribution);
    }

    // Fit Bounds
    this.adjustBounds();
  }

  private adjustBounds(): void {
    if (!this.map) return;

    const allCoords: LatLngTuple[] = [];

    if (this.coordinates?.length) {
      this.coordinates.forEach((c) => allCoords.push([+c.latitude, +c.longitude]));
    }
    if (this.coordinatesDistribution?.length) {
      this.coordinatesDistribution.forEach((c) => allCoords.push([+c.latitude, +c.longitude]));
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

    // Pro-Tip: When container size changes (fullscreen), Leaflet needs to know
    setTimeout(() => {
      this.map?.invalidateSize();
    }, 200);
  }
}
