import { View, Text, Pressable } from "react-native";
import { Link, Stack } from "expo-router";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View className="flex-1 items-center justify-center bg-slate-900 p-4">
        <Text className="text-xl font-semibold text-white">Page not found</Text>
        <Link href="/" asChild>
          <Pressable className="mt-4 rounded-xl bg-primary px-6 py-3">
            <Text className="text-white">Go to Home</Text>
          </Pressable>
        </Link>
      </View>
    </>
  );
}
