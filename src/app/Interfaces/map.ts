export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface MarkerDetail<T = unknown> {
  title: string;
  data: T;
}

export interface MapMarker extends Coordinate {
  data: MarkerDetail[];
}

export interface ClientResponse {
  ClientId: string;
  Client_Name: string;
  lat: number;
  lon: number;
  Distance_KM: number;
}
