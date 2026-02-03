import { View } from "react-native";
import { CartesianChart, Bar } from "victory-native";

interface EarningsChartProps {
  data: Array<{ x: number | string; y: number }>;
  width?: number;
  height?: number;
  barColor?: string;
}

export function EarningsChart({
  data,
  width = 340,
  height = 180,
  barColor = "#22c55e",
}: EarningsChartProps) {
  return (
    <View style={{ height, width }}>
      <CartesianChart
        data={data}
        xKey="x"
        yKeys={["y"]}
        padding={{ top: 20, bottom: 40, left: 50, right: 20 }}
        axisOptions={{
          tickCount: { x: 5, y: 5 },
          labelColor: "#94a3b8",
          formatXLabel: (t: number | string) => `${t}`,
          formatYLabel: (y: number) => `₱${y / 1000}k`,
        }}
      >
        {({ points, chartBounds }) => (
          <Bar
            points={points.y}
            chartBounds={chartBounds}
            color={barColor}
          />
        )}
      </CartesianChart>
    </View>
  );
}
