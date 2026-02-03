import { View, Text, Pressable, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { router } from "expo-router";
import { useGetProfileQuery, useGetTodayPaymentQuery } from "@/store/api";
import { useGPS } from "@/hooks/useGPS";
import { useRealtimePayments } from "@/hooks/useRealtimePayments";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function DriverDashboard() {
  const userId = useSelector((s: { auth: { user: { id: string } | null } }) => s.auth.user?.id);
  const { data: profile } = useGetProfileQuery(userId!, { skip: !userId });
  const { data: todayPayment } = useGetTodayPaymentQuery(userId!, { skip: !userId });
  const { location, loading: gpsLoading, refresh } = useGPS({ highAccuracy: true });
  useRealtimePayments(userId ?? undefined);

  if (!profile) return <LoadingSpinner message="Loading profile..." />;

  const boundary = profile.daily_boundary ?? 1200;
  const isPaid = todayPayment?.status === "paid";
  const hasCheckIn = !!todayPayment?.checkin_gps;

  return (
    <ScrollView className="flex-1 bg-slate-900">
      <View className="p-4">
        <Text className="text-lg text-slate-300">
          Kumusta, {profile.full_name || "Driver"}
        </Text>
        <Text className="mt-1 text-2xl font-bold text-white">
          Today's boundary: ₱{boundary.toLocaleString()}
        </Text>

        <View className="mt-6 rounded-2xl bg-slate-800 p-5">
          <Text className="text-sm font-medium text-slate-400">
            Today's status
          </Text>
          <View className="mt-2 flex-row items-center gap-2">
            <View
              className={`h-3 w-3 rounded-full ${
                isPaid ? "bg-green-500" : todayPayment?.status === "overdue" ? "bg-red-500" : "bg-amber-500"
              }`}
            />
            <Text className="text-lg font-semibold text-white">
              {isPaid ? "Paid" : todayPayment?.status === "overdue" ? "Overdue" : "Pending"}
            </Text>
          </View>
          {location && (
            <Text className="mt-2 text-xs text-slate-500">
              GPS: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)} (acc. ~{location.accuracy?.toFixed(0) ?? "?"}m)
            </Text>
          )}
        </View>

        <Pressable
          onPress={isPaid ? undefined : () => router.push("/(driver)/checkin")}
          disabled={gpsLoading || isPaid}
          className={`mt-6 rounded-2xl py-5 ${isPaid ? "bg-slate-700" : "bg-primary active:opacity-90"}`}
        >
          <Text className="text-center text-xl font-bold text-white">
            {isPaid
              ? "Paid today"
              : hasCheckIn
              ? "CHECK-OUT"
              : `CHECK-IN  ₱${boundary.toLocaleString()}`}
          </Text>
          <Text className="mt-1 text-center text-sm text-white/80">
            {gpsLoading ? "Getting GPS..." : "GPS + earnings proof"}
          </Text>
        </Pressable>

        {todayPayment?.excess_earnings != null && todayPayment.excess_earnings > 0 && (
          <View className="mt-4 rounded-xl bg-green-500/20 p-4">
            <Text className="text-sm text-slate-300">Excess earnings today</Text>
            <Text className="text-2xl font-bold text-primary">
              +₱{todayPayment.excess_earnings.toLocaleString()}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
