import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useSelector, useDispatch } from "react-redux";
import { useGetProfileQuery, useGetTodayPaymentQuery, useCreatePaymentMutation, useUpdatePaymentCheckoutMutation } from "@/store/api";
import { useGPS } from "@/hooks/useGPS";
import { uploadEarningsProof } from "@/lib/storage";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function CheckInScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ step?: string }>();
  const step = params.step ?? "checkin";
  const userId = useSelector((s: { auth: { user: { id: string } | null } }) => s.auth.user?.id);
  const { data: profile } = useGetProfileQuery(userId!, { skip: !userId });
  const { data: todayPayment } = useGetTodayPaymentQuery(userId!, { skip: !userId });
  const [createPayment] = useCreatePaymentMutation();
  const [updateCheckout] = useUpdatePaymentCheckoutMutation();
  const { location, loading: gpsLoading, refresh } = useGPS({ highAccuracy: true });

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [totalEarnings, setTotalEarnings] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const boundary = profile?.daily_boundary ?? 1200;
  const hasCheckIn = !!todayPayment?.checkin_gps;
  const isCheckOut = step === "checkout" || hasCheckIn;

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow access to photos to upload proof.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleCheckIn = async () => {
    if (!userId || !location) {
      Alert.alert("GPS required", "Please wait for location or enable GPS.");
      return;
    }
    setSubmitting(true);
    try {
      let proofUrl: string | undefined;
      if (imageUri) {
        const date = new Date().toISOString().split("T")[0];
        proofUrl = await uploadEarningsProof(userId, date, imageUri);
      }
      const date = new Date().toISOString().split("T")[0];
      await createPayment({
        driver_id: userId,
        date,
        checkin_gps: {
          type: "Point",
          coordinates: [location.longitude, location.latitude],
        },
        earnings_proof: proofUrl,
      }).unwrap();
      router.back();
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayPayment || !location) {
      Alert.alert("GPS required", "Please wait for location.");
      return;
    }
    const earnings = parseFloat(totalEarnings.replace(/[^0-9.]/g, ""));
    if (Number.isNaN(earnings) || earnings < 0) {
      Alert.alert("Invalid amount", "Enter today's total earnings.");
      return;
    }
    setSubmitting(true);
    try {
      const excess = Math.max(0, earnings - boundary);
      await updateCheckout({
        id: todayPayment.id,
        driver_id: userId!,
        checkout_gps: {
          type: "Point",
          coordinates: [location.longitude, location.latitude],
        },
        amount_paid: boundary,
        excess_earnings: excess,
      }).unwrap();
      router.back();
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!profile) return <LoadingSpinner />;

  return (
    <ScrollView className="flex-1 bg-slate-900">
      <View className="p-4">
        <Text className="text-xl font-bold text-white">
          {isCheckOut ? "Check-out" : "Check-in"}
        </Text>
        <Text className="mt-1 text-slate-400">
          {isCheckOut
            ? "Enter total earnings to compute excess"
            : "GPS + upload Grab earnings proof"}
        </Text>

        {gpsLoading ? (
          <Text className="mt-4 text-amber-400">Getting GPS...</Text>
        ) : location ? (
          <Text className="mt-2 text-sm text-slate-500">
            Location: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
          </Text>
        ) : null}

        {!isCheckOut && (
          <>
            <Pressable
              onPress={pickImage}
              className="mt-6 rounded-xl border-2 border-dashed border-slate-600 bg-slate-800 p-6"
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  className="h-40 w-full rounded-lg"
                  resizeMode="cover"
                />
              ) : (
                <Text className="text-center text-slate-400">
                  Tap to upload earnings proof (screenshot)
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={handleCheckIn}
              disabled={gpsLoading || submitting}
              className="mt-6 rounded-xl bg-primary py-4"
            >
              <Text className="text-center font-semibold text-white">
                {submitting ? "Submitting..." : "Submit check-in"}
              </Text>
            </Pressable>
          </>
        )}

        {isCheckOut && (
          <>
            <Text className="mt-6 text-slate-300">Total earnings today (₱)</Text>
            <TextInput
              value={totalEarnings}
              onChangeText={setTotalEarnings}
              placeholder="0"
              placeholderTextColor="#64748b"
              keyboardType="decimal-pad"
              className="mt-1 rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-xl text-white"
            />
            {totalEarnings && !Number.isNaN(parseFloat(totalEarnings)) && (
              <Text className="mt-2 text-primary">
                Excess: ₱
                {Math.max(
                  0,
                  parseFloat(totalEarnings.replace(/[^0-9.]/g, "")) - boundary
                ).toLocaleString()}
              </Text>
            )}
            <Pressable
              onPress={handleCheckOut}
              disabled={gpsLoading || submitting}
              className="mt-6 rounded-xl bg-primary py-4"
            >
              <Text className="text-center font-semibold text-white">
                {submitting ? "Submitting..." : "Submit check-out"}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}
