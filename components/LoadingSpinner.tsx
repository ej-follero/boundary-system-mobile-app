import { View, ActivityIndicator, Text } from "react-native";

interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message }: LoadingSpinnerProps) {
  return (
    <View className="flex-1 items-center justify-center bg-slate-900 p-6">
      <ActivityIndicator size="large" color="#22c55e" />
      {message && (
        <Text className="mt-3 text-sm text-slate-400">{message}</Text>
      )}
    </View>
  );
}
