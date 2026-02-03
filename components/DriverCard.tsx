import { View, Text, Pressable } from "react-native";
import type { Driver } from "@/types";
import type { PaymentStatus } from "@/types";

interface DriverCardProps {
  driver: Driver;
  todayStatus?: PaymentStatus | null;
  todayAmount?: number | null;
  onPress?: () => void;
}

const statusColors: Record<PaymentStatus, string> = {
  paid: "bg-green-500",
  pending: "bg-amber-500",
  overdue: "bg-red-500",
};

export function DriverCard({
  driver,
  todayStatus = "pending",
  todayAmount,
  onPress,
}: DriverCardProps) {
  const statusColor = statusColors[todayStatus] ?? "bg-gray-500";

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center rounded-xl bg-slate-800 p-4 dark:bg-slate-800"
    >
      <View className={`h-3 w-3 rounded-full ${statusColor}`} />
      <View className="ml-3 flex-1">
        <Text className="text-base font-semibold text-white">
          {driver.full_name || driver.phone || "No name"}
        </Text>
        <Text className="text-sm text-slate-400">
          {driver.vehicle_plate || "No vehicle"} · {driver.phone}
        </Text>
      </View>
      {todayAmount != null && (
        <Text className="text-sm font-medium text-primary">
          ₱{todayAmount.toLocaleString()}
        </Text>
      )}
    </Pressable>
  );
}
