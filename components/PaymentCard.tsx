import { View, Text, Image } from "react-native";
import type { Payment } from "@/types";

interface PaymentCardProps {
  payment: Payment;
  showProof?: boolean;
}

const statusLabel: Record<Payment["status"], string> = {
  paid: "Paid",
  pending: "Pending",
  overdue: "Overdue",
};

export function PaymentCard({ payment, showProof }: PaymentCardProps) {
  const dateStr = new Date(payment.date).toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <View className="rounded-xl bg-slate-800 p-4 dark:bg-slate-800">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-slate-300">{dateStr}</Text>
        <View
          className={`rounded-full px-2 py-0.5 ${
            payment.status === "paid"
              ? "bg-green-500/20"
              : payment.status === "overdue"
              ? "bg-red-500/20"
              : "bg-amber-500/20"
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              payment.status === "paid"
                ? "text-green-400"
                : payment.status === "overdue"
                ? "text-red-400"
                : "text-amber-400"
            }`}
          >
            {statusLabel[payment.status]}
          </Text>
        </View>
      </View>
      <View className="mt-2 flex-row flex-wrap gap-4">
        {payment.amount_paid != null && (
          <Text className="text-lg font-semibold text-white">
            ₱{payment.amount_paid.toLocaleString()} paid
          </Text>
        )}
        {payment.excess_earnings != null && payment.excess_earnings > 0 && (
          <Text className="text-sm text-primary">
            +₱{payment.excess_earnings.toLocaleString()} excess
          </Text>
        )}
      </View>
      {showProof && payment.earnings_proof && (
        <Image
          source={{ uri: payment.earnings_proof }}
          className="mt-2 h-24 w-full rounded-lg bg-slate-700"
          resizeMode="cover"
        />
      )}
    </View>
  );
}
