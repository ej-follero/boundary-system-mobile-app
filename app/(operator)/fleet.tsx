import { useState } from "react";
import { View, Text, TextInput, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useGetDriversQuery, useGetAllPaymentsQuery } from "@/store/api";
import { useRealtimeAllPayments } from "@/hooks/useRealtimePayments";
import { DriverCard } from "@/components/DriverCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";

const today = new Date().toISOString().split("T")[0];

export default function OperatorFleetScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { data: drivers, isLoading } = useGetDriversQuery();
  const { data: allPayments } = useGetAllPaymentsQuery();
  useRealtimeAllPayments();

  const todayByDriver = (allPayments ?? []).reduce(
    (acc, p) => {
      if (p.date === today) {
        acc[p.driver_id] = {
          status: p.status,
          amount: p.amount_paid ?? 0,
        };
      }
      return acc;
    },
    {} as Record<string, { status: string; amount: number }>
  );

  const filtered =
    drivers?.filter(
      (d) =>
        !search.trim() ||
        (d.full_name?.toLowerCase().includes(search.toLowerCase()) ||
          d.phone?.includes(search) ||
          d.vehicle_plate?.toLowerCase().includes(search.toLowerCase()))
    ) ?? [];

  if (isLoading) return <LoadingSpinner message="Loading fleet..." />;

  return (
    <ScrollView className="flex-1 bg-slate-900">
      <View className="p-4">
        <Text className="text-lg font-semibold text-white">Fleet overview</Text>
        <Text className="mt-1 text-sm text-slate-400">
          Today's payment status · Tap driver for details
        </Text>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search driver, vehicle, phone..."
          placeholderTextColor="#64748b"
          className="mt-4 rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white"
        />

        <View className="mt-4 gap-3">
          {filtered.map((driver) => {
            const todayInfo = todayByDriver[driver.id];
            return (
              <DriverCard
                key={driver.id}
                driver={driver}
                todayStatus={
                  (todayInfo?.status as "pending" | "paid" | "overdue") ?? "pending"
                }
                todayAmount={todayInfo?.amount}
                onPress={() => router.push(`/(operator)/driver/${driver.id}`)}
              />
            );
          })}
        </View>

        {filtered.length === 0 && (
          <Text className="mt-8 text-center text-slate-500">
            No drivers match. Add drivers in Supabase or adjust search.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
