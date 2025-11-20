/**
 * Configuration file cho ứng dụng
 * Chứa các API keys, constants và settings
 */

export const Config = {
  // Google Maps API Key
  GOOGLE_MAPS_API_KEY: "AIzaSyAOVYRIgupAurZup5y1PRh8Ismb1A3lLao",

  // Map settings
  MAP_SETTINGS: {
    DEFAULT_LATITUDE: 20.9678, // Hà Đông, Hà Nội
    DEFAULT_LONGITUDE: 105.775,
    DEFAULT_DELTA: 0.05,
    TRACKING_DELTA: 0.01,
  },

  // Location tracking settings
  LOCATION_SETTINGS: {
    ACCURACY: "High", // High, Balanced, Low
    TIME_INTERVAL: 5000, // milliseconds
    DISTANCE_INTERVAL: 10, // meters
  },

  // Polyline settings
  ROUTE_SETTINGS: {
    STROKE_COLOR: "#007AFF",
    STROKE_WIDTH: 4,
  },

  // Marker colors
  MARKER_COLORS: {
    USER_LOCATION: "blue",
    DELIVERY_POINT: "red",
    SELECTED_POINT: "green",
  },

  // UI settings
  UI_SETTINGS: {
    INFO_CONTAINER_MAX_HEIGHT: "40%",
    CONTROLS_TOP_IOS: 60,
    CONTROLS_TOP_ANDROID: 40,
  },
};

export default Config;
