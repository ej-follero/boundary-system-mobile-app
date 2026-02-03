import { View, Text, ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useGetDriverByIdQuery, useGetPaymentsByDriverQuery } from "@/store/api";
import { PaymentCard } from "@/components/PaymentCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { EarningsChart } from "../../../components/EarningsChart";

export default function OperatorDriverDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: driver, isLoading } = useGetDriverByIdQuery(id!, { skip: !id });
  const { data: payments } = useGetPaymentsByDriverQuery(id!, { skip: !id });

  if (isLoading || !driver) return <LoadingSpinner />;

  const chartData = (payments ?? [])
    .filter((p) => p.amount_paid != null)
    .slice(0, 14)
    .reverse()
    .map((p) => ({
      x: new Date(p.date).getDate(),
      y: p.amount_paid ?? 0,
    }));

  return (
    <ScrollView className="flex-1 bg-slate-900">
      <View className="p-4">
        <Text className="text-2xl font-bold text-white">
          {driver.full_name || driver.phone}
        </Text>
        <Text className="mt-1 text-slate-400">{driver.phone}</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Vehicle: {driver.vehicle_plate || "—"} · Boundary: ₱
          {driver.daily_boundary?.toLocaleString() ?? "1,200"}
        </Text>

        <Text className="mt-6 text-base font-semibold text-white">
          Payment history (chart)
        </Text>
        {chartData.length > 0 ? (
          <View className="mt-2 h-48">
            <EarningsChart data={chartData} height={180} barColor="#22c55e" />
          </View>
        ) : (
          <Text className="mt-2 text-sm text-slate-500">
            No payment data yet
          </Text>
        )}

        <Text className="mt-6 text-base font-semibold text-white">
          Recent payments
        </Text>
        <View className="mt-2 gap-3">
          {(payments ?? []).slice(0, 10).map((p) => (
            <PaymentCard key={p.id} payment={p} showProof />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
