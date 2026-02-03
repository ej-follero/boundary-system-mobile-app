import { View, Text } from "react-native";

interface EarningsChartProps {
  data: Array<{ x: number | string; y: number }>;
  width?: number;
  height?: number;
  barColor?: string;
}

export function EarningsChart({ data }: EarningsChartProps) {
  const total = data.reduce((s, d) => s + d.y, 0);
  return (
    <View style={{ minHeight: 120, justifyContent: "center", paddingVertical: 16 }}>
      <Text style={{ color: "#94a3b8", fontSize: 12, marginBottom: 8 }}>
        Chart (native only)
      </Text>
      <Text style={{ color: "#22c55e", fontSize: 18, fontWeight: "600" }}>
        Total: ₱{total.toLocaleString()}
      </Text>
      <Text style={{ color: "#64748b", fontSize: 11, marginTop: 4 }}>
        {data.length} entries · Open in Expo Go for full chart
      </Text>
    </View>
  );
}
