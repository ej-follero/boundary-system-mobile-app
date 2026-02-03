import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { router } from "expo-router";
import type { AppDispatch } from "@/store";
import { signIn, clearError } from "@/store/authSlice";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch<AppDispatch>();
  const { error, loading } = useSelector((s: { auth: { error: string | null; loading: boolean } }) => s.auth);
  const insets = useSafeAreaInsets();

  const handleLogin = async () => {
    if (!emailOrPhone.trim() || !password) return;
    const result = await dispatch(
      signIn({ emailOrPhone: emailOrPhone.trim(), password })
    );
    const payload = (result as { payload?: { user?: { role?: string } } })?.payload;
    if (payload?.user) {
      const role = payload.user.role ?? "driver";
      if (role === "operator") {
        router.replace("/(operator)/fleet");
      } else {
        router.replace("/(driver)");
      }
    }
  };

  const clearErrorOnInput = () => {
    if (error) dispatch(clearError() as never);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-slate-900"
    >
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 60,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-3xl font-bold text-white">BoundaryGrab</Text>
        <Text className="mt-2 text-slate-400">
          For Grab operators & drivers · Philippines
        </Text>

        <Text className="mt-10 text-sm font-medium text-slate-300">
          Email or phone
        </Text>
        <TextInput
          value={emailOrPhone}
          onChangeText={(t) => { setEmailOrPhone(t); clearErrorOnInput(); }}
          placeholder="e.g. driver@email.com"
          placeholderTextColor="#64748b"
          autoCapitalize="none"
          keyboardType="email-address"
          className="mt-1 rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white"
        />

        <Text className="mt-4 text-sm font-medium text-slate-300">
          PIN / Password
        </Text>
        <TextInput
          value={password}
          onChangeText={(t) => { setPassword(t); clearErrorOnInput(); }}
          placeholder="••••••••"
          placeholderTextColor="#64748b"
          secureTextEntry
          className="mt-1 rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white"
        />

        {error ? (
          <Text className="mt-3 text-sm text-red-400">{error}</Text>
        ) : null}

        <Pressable
          onPress={handleLogin}
          disabled={loading}
          className="mt-8 rounded-xl bg-primary py-4 active:opacity-90"
        >
          <Text className="text-center text-base font-semibold text-white">
            {loading ? "Signing in..." : "Login"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
