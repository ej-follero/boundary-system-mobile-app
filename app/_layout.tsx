import "../global.css";
import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useDispatch, useSelector } from "react-redux";
import * as SplashScreen from "expo-splash-screen";
import { View, ActivityIndicator } from "react-native";
import { Provider } from "react-redux";
import { store } from "@/store";
import { initAuth } from "@/store/authSlice";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user, loading } = useSelector((s: { auth: { user: unknown; loading: boolean } }) => s.auth);

  useEffect(() => {
    (async () => {
      await dispatch(initAuth() as never);
      await SplashScreen.hideAsync();
    })();
  }, [dispatch]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/(auth)/login");
      return;
    }
    const role = (user as { role?: string })?.role;
    if (role === "operator") {
      router.replace("/(operator)/fleet");
    } else {
      router.replace("/(driver)");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="light" />
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutNav />
    </Provider>
  );
}
