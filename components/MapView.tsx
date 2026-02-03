import { useRef, useEffect } from "react";
import MapViewNative, { Marker } from "react-native-maps";
import { View, StyleSheet } from "react-native";

interface MapViewProps {
  latitude: number;
  longitude: number;
  markers?: Array<{ id: string; lat: number; lng: number; title?: string }>;
  showUserLocation?: boolean;
  className?: string;
}

const PH_BINANGONAN = { latitude: 14.4644, longitude: 121.1922 };
const DELTA = { latitudeDelta: 0.05, longitudeDelta: 0.05 };

export function MapView({
  latitude,
  longitude,
  markers = [],
  showUserLocation = true,
  className,
}: MapViewProps) {
  const mapRef = useRef<MapViewNative>(null);

  useEffect(() => {
    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        ...DELTA,
      },
      400
    );
  }, [latitude, longitude]);

  return (
    <View className={className}>
      <MapViewNative
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          ...PH_BINANGONAN,
          ...DELTA,
        }}
        showsUserLocation={showUserLocation}
        showsMyLocationButton
        mapType="standard"
      >
        {markers.map((m) => (
          <Marker
            key={m.id}
            coordinate={{ latitude: m.lat, longitude: m.lng }}
            title={m.title}
          />
        ))}
      </MapViewNative>
    </View>
  );
}
