import { View, Text, ScrollView, Pressable } from "react-native";
import { useGetAllPaymentsQuery } from "@/store/api";
import { EarningsChart } from "@/components/EarningsChart";

export default function OperatorReportsScreen() {
  const { data: payments } = useGetAllPaymentsQuery();

  const byDate = (payments ?? []).reduce(
    (acc, p) => {
      const d = p.date;
      if (!acc[d]) acc[d] = { total: 0, count: 0 };
      acc[d].total += p.amount_paid ?? 0;
      acc[d].count += 1;
      return acc;
    },
    {} as Record<string, { total: number; count: number }>
  );

  const sortedDates = Object.keys(byDate).sort().slice(-14);
  const chartData = sortedDates.map((d) => ({
    x: d.slice(5),
    y: byDate[d].total,
  }));

  const overdue = (payments ?? []).filter((p) => p.status === "overdue");
  const totalEarnings = (payments ?? []).reduce(
    (sum, p) => sum + (p.amount_paid ?? 0),
    0
  );

  const exportCSV = () => {
    const headers = "Date,Driver ID,Amount,Status,Excess\n";
    const rows = (payments ?? [])
      .map(
        (p) =>
          `${p.date},${p.driver_id},${p.amount_paid ?? ""},${p.status},${p.excess_earnings ?? ""}`
      )
      .join("\n");
    // In a real app, share or save file
    console.log(headers + rows);
  };

  return (
    <ScrollView className="flex-1 bg-slate-900">
      <View className="p-4">
        <Text className="text-lg font-semibold text-white">Reports</Text>
        <Text className="mt-1 text-sm text-slate-400">
          Daily/weekly earnings & overdue alerts
        </Text>

        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 rounded-xl bg-slate-800 p-4">
            <Text className="text-sm text-slate-400">Total (all time)</Text>
            <Text className="text-xl font-bold text-primary">
              ₱{totalEarnings.toLocaleString()}
            </Text>
          </View>
          <View className="flex-1 rounded-xl bg-slate-800 p-4">
            <Text className="text-sm text-slate-400">Overdue</Text>
            <Text className="text-xl font-bold text-red-400">
              {overdue.length}
            </Text>
          </View>
        </View>

        <Text className="mt-6 text-base font-semibold text-white">
          Earnings (last 14 days)
        </Text>
        {chartData.length > 0 ? (
          <View className="mt-2 h-52">
            <EarningsChart data={chartData} height={200} barColor="#0ea5e9" />
          </View>
        ) : (
          <Text className="mt-2 text-sm text-slate-500">No data yet</Text>
        )}

        <Pressable
          onPress={exportCSV}
          className="mt-6 rounded-xl bg-slate-800 py-3"
        >
          <Text className="text-center text-white">Export CSV (log to console)</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
