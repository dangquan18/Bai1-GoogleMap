export interface DeliveryPoint {
  id: string;
  title: string;
  description: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  address: string;
}

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}
