import {
  AfterViewInit,
  Component,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { icon, IconOptions, LatLngTuple, Map, map, Marker, tileLayer } from 'leaflet';
import { BehaviorSubject, Subject, delay, takeUntil, combineLatest } from 'rxjs';
import { TruckDistributionMainSQL } from 'src/app/Interfaces/truck-distribution';
import {
  MarkerInfo,
  MarkerService,
  TeudaMarkerPopupData,
  generateNewIcon,
} from 'src/app/services/marker.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private _marker = inject(MarkerService);
  constructor() {}

  @Input() coordinates: MarkerInfo<TeudaMarkerPopupData>[] = [];
  @Input() coordinatesDistribution: MarkerInfo<TruckDistributionMainSQL>[] = [];
  @Input() shouldRecalculate: BehaviorSubject<boolean>;
  @Input() customZoom: number;
  @Output() readonly isFullscreenEvent = new EventEmitter<boolean>();

  private map: Map;
  private isFullscreen = new BehaviorSubject(false);

  private destroy$ = new Subject<void>();

  private readonly CENTER: LatLngTuple = [32.0069513, 34.7630199];

  private initMap(): void {
    this.map = map('map');

    // this.handleFitBounds();

    const tiles = tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 3,
    });

    tiles.addTo(this.map);

    // this.isFullscreen.pipe(delay(50), takeUntil(this.destroy$)).subscribe(() => {
    // 	this.map.invalidateSize();
    // });

    this.shouldRecalculate.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this._marker.clearMap();

      setTimeout(() => {
        this.handleSetMarkers();
        this.handleDrawPaths();
        this.handleFitBounds();
      }, 0);
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
    // this.handleSetMarkers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  handleSetMarkers() {
    if (!this.coordinates.length && !this.coordinatesDistribution.length) {
      return;
    }
    if (this.coordinates.length) {
      this._marker.addCoordinates(this.map, this.coordinates);
    }
    if (this.coordinatesDistribution.length) {
      this._marker.addCoordinatesTruckDistribution(this.map, this.coordinatesDistribution);
    }
  }

  handleDrawPaths() {
    if (!this.coordinates.length && !this.coordinatesDistribution.length) {
      return;
    }
    // if (this.coordinates.length) {
    // 	this._marker.drawPath(this.map, this.coordinates);
    // }
    if (this.coordinatesDistribution.length) {
      this._marker.drawPathDistribution(this.map, this.coordinatesDistribution);
    }
  }

  handleFitBounds() {
    if (this.coordinates.length) {
      this.map.fitBounds(
        this.coordinates.map((coord) => [+coord.latitude, +coord.longitude] as LatLngTuple)
      );
    }
    if (this.coordinatesDistribution.length) {
      this.map.fitBounds(
        this.coordinatesDistribution.map(
          (coord) => [+coord.latitude, +coord.longitude] as LatLngTuple
        )
      );
    }

    if (!this._marker.markers.length) {
      this.map.setView(this.CENTER, 9);
    }

    if (this.customZoom) {
      this.map.setZoom(this.customZoom);
    }
  }

  handleFullscreenButtonPress() {
    this.isFullscreen.next(!this.isFullscreen.value);
    this.isFullscreenEvent.emit(this.isFullscreen.value);
  }
}
