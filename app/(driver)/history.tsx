import { View, Text, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { useGetPaymentsByDriverQuery } from "@/store/api";
import { PaymentCard } from "@/components/PaymentCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function DriverHistoryScreen() {
  const userId = useSelector((s: { auth: { user: { id: string } | null } }) => s.auth.user?.id);
  const { data: payments, isLoading } = useGetPaymentsByDriverQuery(userId!, {
    skip: !userId,
  });

  if (isLoading) return <LoadingSpinner message="Loading history..." />;

  return (
    <ScrollView className="flex-1 bg-slate-900">
      <View className="p-4">
        <Text className="text-lg font-semibold text-white">Payment history</Text>
        <Text className="mt-1 text-sm text-slate-400">
          Your boundary payments and excess earnings
        </Text>
        <View className="mt-4 gap-3">
          {(payments ?? []).map((p) => (
            <PaymentCard key={p.id} payment={p} showProof />
          ))}
        </View>
        {(!payments || payments.length === 0) && (
          <Text className="mt-8 text-center text-slate-500">
            No payments yet. Check in to start.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
