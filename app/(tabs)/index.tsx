import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import { getDirections } from "@/services/directionsService";
import { DELIVERY_POINTS } from "@/constants/deliveryPoints";
import { DeliveryPoint, RouteCoordinate } from "@/types/delivery";

// Hàm tính khoảng cách giữa 2 điểm (Haversine formula)
const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Bán kính Trái Đất (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function HomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null
  );
  const [isTracking, setIsTracking] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<DeliveryPoint | null>(
    null
  );
  const [routeCoordinates, setRouteCoordinates] = useState<RouteCoordinate[]>(
    []
  );
  const [routeInfo, setRouteInfo] = useState<{
    distance: string;
    duration: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const mapRef = useRef<any>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(
    null
  );

  useEffect(() => {
    requestLocationPermission();
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Lỗi", "Ứng dụng cần quyền truy cập vị trí để hoạt động!");
        return;
      }
      getCurrentLocation();
    } catch (error) {
      console.error("Error requesting location permission:", error);
      Alert.alert("Lỗi", "Không thể yêu cầu quyền truy cập vị trí!");
    }
  };

  const getCurrentLocation = async () => {
    try {
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);

      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    } catch (error) {
      console.error("Error getting location:", error);
      Alert.alert("Lỗi", "Không thể lấy vị trí hiện tại!");
    }
  };

  const toggleTracking = async () => {
    if (!isTracking) {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Lỗi", "Cần cấp quyền truy cập vị trí để theo dõi!");
          return;
        }

        locationSubscription.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          (newLocation) => {
            setLocation(newLocation);
            if (mapRef.current) {
              mapRef.current.animateToRegion({
                latitude: newLocation.coords.latitude,
                longitude: newLocation.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              });
            }
          }
        );

        setIsTracking(true);
        Alert.alert("Thành công", "Đã bật chế độ theo dõi vị trí!");
      } catch (error) {
        console.error("Error starting location tracking:", error);
        Alert.alert("Lỗi", "Không thể bật chế độ theo dõi vị trí!");
      }
    } else {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
        locationSubscription.current = null;
      }
      setIsTracking(false);
      Alert.alert("Đã tắt", "Đã tắt chế độ theo dõi vị trí!");
    }
  };

  const handleMarkerPress = async (point: DeliveryPoint) => {
    if (!location) {
      Alert.alert("Lỗi", "Chưa xác định được vị trí hiện tại!");
      return;
    }

    setSelectedPoint(point);
    setLoading(true);

    try {
      console.log("Getting directions from:", {
        from: { lat: location.coords.latitude, lng: location.coords.longitude },
        to: { lat: point.coordinate.latitude, lng: point.coordinate.longitude },
      });

      const directions = await getDirections(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
        point.coordinate
      );

      console.log("Directions received:", {
        coordinatesCount: directions.coordinates.length,
        distance: directions.distance,
        duration: directions.duration,
      });

      setRouteCoordinates(directions.coordinates);
      setRouteInfo({
        distance: directions.distance,
        duration: directions.duration,
      });

      if (mapRef.current) {
        mapRef.current.fitToCoordinates(
          [
            {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            },
            point.coordinate,
          ],
          {
            edgePadding: { top: 100, right: 100, bottom: 300, left: 100 },
            animated: true,
          }
        );
      }
    } catch (error: any) {
      console.error("Error getting directions:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });

      // Hiển thị thông báo lỗi chi tiết hơn
      let errorMessage = "Không thể lấy đường đi!";
      let useSimpleLine = false;

      if (error.response?.data?.status === "ZERO_RESULTS") {
        errorMessage = "Không tìm thấy đường đi giữa 2 điểm này!";
        useSimpleLine = true;
      } else if (error.response?.data?.status === "OVER_QUERY_LIMIT") {
        errorMessage =
          "Đã vượt quá giới hạn API! Hiển thị đường thẳng tạm thời.";
        useSimpleLine = true;
      } else if (
        error.response?.data?.status === "REQUEST_DENIED" ||
        error.message?.includes("REQUEST_DENIED")
      ) {
        errorMessage =
          "API Key chưa được kích hoạt Directions API!\n\n" +
          "📝 Cách fix:\n" +
          "1. Truy cập console.cloud.google.com\n" +
          '2. Enable "Directions API"\n' +
          "3. Bỏ restrictions cho API Key\n" +
          "4. Đợi 2-5 phút\n\n" +
          "Tạm thời hiển thị đường thẳng.";
        useSimpleLine = true;
      } else if (error.message?.includes("Network")) {
        errorMessage = "Lỗi kết nối mạng! Kiểm tra internet và thử lại.";
      }

      Alert.alert("Lỗi chỉ đường", errorMessage);

      // Nếu là lỗi API, vẽ đường thẳng tạm thời
      if (useSimpleLine) {
        const straightLine = [
          {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          point.coordinate,
        ];
        setRouteCoordinates(straightLine);

        // Tính khoảng cách thẳng (tạm thời)
        const distance = calculateDistance(
          location.coords.latitude,
          location.coords.longitude,
          point.coordinate.latitude,
          point.coordinate.longitude
        );
        setRouteInfo({
          distance: `~${distance.toFixed(1)} km (đường thẳng)`,
          duration: "~" + Math.round(distance * 3) + " phút (ước tính)",
        });
      } else {
        setRouteCoordinates([]);
        setRouteInfo(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const clearRoute = () => {
    setSelectedPoint(null);
    setRouteCoordinates([]);
    setRouteInfo(null);
  };

  if (!location) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang lấy vị trí...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        followsUserLocation={isTracking}
      >
        {/* Marker cho vị trí hiện tại */}
        <Marker
          coordinate={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          }}
          title="Vị trí của bạn"
          pinColor="blue"
        />

        {/* Markers cho các điểm giao hàng */}
        {DELIVERY_POINTS.map((point) => (
          <Marker
            key={point.id}
            coordinate={point.coordinate}
            title={point.title}
            description={point.description}
            onPress={() => handleMarkerPress(point)}
            pinColor={selectedPoint?.id === point.id ? "green" : "red"}
          />
        ))}

        {/* Vẽ đường đi */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#007AFF"
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* Nút điều khiển */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            styles.trackingButton,
            isTracking && styles.trackingActiveButton,
          ]}
          onPress={toggleTracking}
        >
          <Text style={styles.buttonText}>
            {isTracking ? "⏸ Tắt theo dõi" : "▶ Bật theo dõi vị trí"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={getCurrentLocation}>
          <Text style={styles.buttonText}>📍 Vị trí hiện tại</Text>
        </TouchableOpacity>
      </View>

      {/* Thông tin điểm giao hàng */}
      {selectedPoint && (
        <View style={styles.infoContainer}>
          <ScrollView>
            <View style={styles.infoHeader}>
              <Text style={styles.infoTitle}>{selectedPoint.title}</Text>
              <TouchableOpacity onPress={clearRoute} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.infoDescription}>
              {selectedPoint.description}
            </Text>
            <Text style={styles.infoAddress}>📍 {selectedPoint.address}</Text>

            {loading ? (
              <ActivityIndicator
                size="small"
                color="#007AFF"
                style={styles.loader}
              />
            ) : (
              routeInfo && (
                <View style={styles.routeInfo}>
                  <View style={styles.routeInfoItem}>
                    <Text style={styles.routeInfoLabel}>Khoảng cách:</Text>
                    <Text style={styles.routeInfoValue}>
                      {routeInfo.distance}
                    </Text>
                  </View>
                  <View style={styles.routeInfoItem}>
                    <Text style={styles.routeInfoLabel}>Thời gian:</Text>
                    <Text style={styles.routeInfoValue}>
                      {routeInfo.duration}
                    </Text>
                  </View>
                </View>
              )
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  controlsContainer: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 40,
    right: 16,
    gap: 8,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  trackingButton: {
    backgroundColor: "#34C759",
  },
  trackingActiveButton: {
    backgroundColor: "#FF9500",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  infoContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "40%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: "#666",
  },
  infoDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  infoAddress: {
    fontSize: 14,
    color: "#007AFF",
    marginBottom: 16,
  },
  loader: {
    marginVertical: 16,
  },
  routeInfo: {
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  routeInfoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  routeInfoLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  routeInfoValue: {
    fontSize: 14,
    color: "#000",
    fontWeight: "bold",
  },
});
