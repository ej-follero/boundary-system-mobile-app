import { View, Text, Pressable } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useGetProfileQuery } from "@/store/api";
import { signOut } from "@/store/authSlice";
import { toggleLocale } from "@/store/localeSlice";
import { router } from "expo-router";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function DriverProfileScreen() {
  const dispatch = useDispatch();
  const userId = useSelector((s: { auth: { user: { id: string } | null } }) => s.auth.user?.id);
  const locale = useSelector((s: { locale: { locale: string } }) => s.locale.locale);
  const { data: profile, isLoading } = useGetProfileQuery(userId!, {
    skip: !userId,
  });

  const handleSignOut = async () => {
    await dispatch(signOut() as never);
    router.replace("/(auth)/login");
  };

  if (isLoading || !profile) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-slate-900 p-4">
      <View className="rounded-2xl bg-slate-800 p-5">
        <Text className="text-2xl font-bold text-white">
          {profile.full_name || "Driver"}
        </Text>
        <Text className="mt-1 text-slate-400">{profile.phone}</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Vehicle: {profile.vehicle_plate || "—"}
        </Text>
        <Text className="mt-1 text-sm text-primary">
          Daily boundary: ₱{profile.daily_boundary?.toLocaleString() ?? "1,200"}
        </Text>
      </View>

      <Pressable
        onPress={() => dispatch(toggleLocale() as never)}
        className="mt-4 rounded-xl bg-slate-800 py-3"
      >
        <Text className="text-center text-white">
          Language: {locale === "en" ? "English" : "Tagalog"}
        </Text>
      </Pressable>

      <Pressable
        onPress={handleSignOut}
        className="mt-6 rounded-xl border border-red-500/50 py-3"
      >
        <Text className="text-center text-red-400">Sign out</Text>
      </Pressable>
    </View>
  );
}
