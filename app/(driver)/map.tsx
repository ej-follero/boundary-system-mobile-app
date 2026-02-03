import { View, Text } from "react-native";
import { useSelector } from "react-redux";
import { useGPS } from "@/hooks/useGPS";
import { MapView } from "@/components/MapView";

export default function DriverMapScreen() {
  const userId = useSelector((s: { auth: { user: { id: string } | null } }) => s.auth.user?.id);
  const { location, loading, error } = useGPS({ highAccuracy: true });

  if (loading || !location) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <Text className="text-slate-400">
          {loading ? "Getting location..." : "Enable GPS to see map"}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900 p-4">
        <Text className="text-center text-amber-400">{error}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-900">
      <MapView
        latitude={location.latitude}
        longitude={location.longitude}
        showUserLocation
        className="h-full w-full"
      />
      <View className="absolute bottom-4 left-4 right-4 rounded-lg bg-slate-800/95 p-3">
        <Text className="text-xs text-slate-400">Boundary zone · Rizal / Metro Manila</Text>
        <Text className="text-sm text-white">
          Your location: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
        </Text>
      </View>
    </View>
  );
}
