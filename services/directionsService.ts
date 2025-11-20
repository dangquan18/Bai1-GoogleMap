import axios from "axios";
import { RouteCoordinate } from "../types/delivery";
import { Config } from "../config/app.config";

const GOOGLE_MAPS_API_KEY = Config.GOOGLE_MAPS_API_KEY;

export interface DirectionsResponse {
  routes: Array<{
    overview_polyline: {
      points: string;
    };
    legs: Array<{
      distance: {
        text: string;
        value: number;
      };
      duration: {
        text: string;
        value: number;
      };
    }>;
  }>;
  status: string;
}

/**
 * Giải mã polyline từ Google Directions API
 * @param encoded Chuỗi polyline đã mã hóa
 * @returns Mảng các tọa độ
 */
export const decodePolyline = (encoded: string): RouteCoordinate[] => {
  const poly: RouteCoordinate[] = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b;
    let shift = 0;
    let result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    poly.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }

  return poly;
};

/**
 * Gọi Google Directions API để lấy đường đi
 * @param origin Điểm bắt đầu
 * @param destination Điểm đích
 * @returns Thông tin về đường đi
 */
export const getDirections = async (
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number }
): Promise<{
  coordinates: RouteCoordinate[];
  distance: string;
  duration: string;
}> => {
  try {
    const url = "https://maps.googleapis.com/maps/api/directions/json";
    const params = {
      origin: `${origin.latitude},${origin.longitude}`,
      destination: `${destination.latitude},${destination.longitude}`,
      key: GOOGLE_MAPS_API_KEY,
      mode: "driving",
      language: "vi",
    };

    console.log("Calling Directions API with:", {
      url,
      params: { ...params, key: "AIzaSy***" },
    });

    const response = await axios.get<DirectionsResponse>(url, { params });

    console.log("Directions API response status:", response.data.status);

    if (response.data.status === "OK" && response.data.routes.length > 0) {
      const route = response.data.routes[0];
      const encodedPolyline = route.overview_polyline.points;
      const coordinates = decodePolyline(encodedPolyline);

      const leg = route.legs[0];

      console.log("Successfully decoded route:", {
        coordinatesCount: coordinates.length,
        distance: leg.distance.text,
        duration: leg.duration.text,
      });

      return {
        coordinates,
        distance: leg.distance.text,
        duration: leg.duration.text,
      };
    } else {
      console.error(
        "Directions API returned non-OK status:",
        response.data.status
      );
      console.error("Response data:", response.data);
      throw new Error(`Directions API error: ${response.data.status}`);
    }
  } catch (error: any) {
    console.error("Error fetching directions:", error);
    if (error.response) {
      console.error("Error response data:", error.response.data);
      console.error("Error response status:", error.response.status);
    }
    throw error;
  }
};
