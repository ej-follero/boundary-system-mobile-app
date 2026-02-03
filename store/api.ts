import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { supabase } from "@/lib/supabase";
import type { Driver, Payment, Vehicle } from "@/types";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Driver", "Drivers", "Payment", "Payments", "Vehicle", "Vehicles"],
  endpoints: (build) => ({
    getProfile: build.query<Driver | null, string>({
      queryFn: async (userId) => {
        const { data, error } = await supabase
          .from("drivers")
          .select("*")
          .eq("id", userId)
          .maybeSingle();
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: (data as Driver) ?? null };
      },
      providesTags: (_, __, id) => [{ type: "Driver", id }],
    }),

    getDrivers: build.query<Driver[], void>({
      queryFn: async () => {
        const { data, error } = await supabase
          .from("drivers")
          .select("*")
          .eq("role", "driver")
          .order("full_name");
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: (data || []) as Driver[] };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map((d) => ({ type: "Driver" as const, id: d.id })),
              { type: "Drivers", id: "LIST" },
            ]
          : [{ type: "Drivers", id: "LIST" }],
    }),

    getDriverById: build.query<Driver, string>({
      queryFn: async (id) => {
        const { data, error } = await supabase
          .from("drivers")
          .select("*")
          .eq("id", id)
          .single();
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: data as Driver };
      },
      providesTags: (_, __, id) => [{ type: "Driver", id }],
    }),

    getPaymentsByDriver: build.query<Payment[], string>({
      queryFn: async (driverId) => {
        const { data, error } = await supabase
          .from("payments")
          .select("*")
          .eq("driver_id", driverId)
          .order("date", { ascending: false })
          .limit(60);
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: (data || []) as Payment[] };
      },
      providesTags: (_, __, driverId) => [
        { type: "Payments", id: driverId },
      ],
    }),

    getTodayPayment: build.query<Payment | null, string>({
      queryFn: async (driverId) => {
        const today = new Date().toISOString().split("T")[0];
        const { data, error } = await supabase
          .from("payments")
          .select("*")
          .eq("driver_id", driverId)
          .eq("date", today)
          .maybeSingle();
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: (data as Payment) || null };
      },
      providesTags: (_, __, driverId) => [
        { type: "Payments", id: driverId },
        { type: "Payment", id: driverId },
      ],
    }),

    getAllPayments: build.query<Payment[], void>({
      queryFn: async () => {
        const { data, error } = await supabase
          .from("payments")
          .select("*")
          .order("date", { ascending: false })
          .limit(200);
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: (data || []) as Payment[] };
      },
      providesTags: [{ type: "Payments", id: "ALL" }],
    }),

    createPayment: build.mutation<
      Payment,
      { driver_id: string; date: string; checkin_gps?: { type: "Point"; coordinates: [number, number] }; earnings_proof?: string }
    >({
      queryFn: async (payload) => {
        const { data, error } = await supabase
          .from("payments")
          .insert({
            driver_id: payload.driver_id,
            date: payload.date,
            checkin_gps: payload.checkin_gps ?? null,
            earnings_proof: payload.earnings_proof || null,
            status: "pending",
          })
          .select()
          .single();
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: data as Payment };
      },
      invalidatesTags: (_, __, arg) => [
        { type: "Payments", id: arg.driver_id },
        { type: "Payments", id: "ALL" },
      ],
    }),

    updatePaymentCheckout: build.mutation<
      Payment,
      {
        id: string;
        driver_id: string;
        checkout_gps?: { type: "Point"; coordinates: [number, number] };
        amount_paid: number;
        excess_earnings: number;
      }
    >({
      queryFn: async (payload) => {
        const { data, error } = await supabase
          .from("payments")
          .update({
            checkout_gps: payload.checkout_gps ?? null,
            amount_paid: payload.amount_paid,
            excess_earnings: payload.excess_earnings,
            status: "paid",
            paid_at: new Date().toISOString(),
          })
          .eq("id", payload.id)
          .select()
          .single();
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: data as Payment };
      },
      invalidatesTags: (_, __, arg) => [
        { type: "Payments", id: arg.driver_id },
        { type: "Payments", id: "ALL" },
        { type: "Payment", id: arg.driver_id },
      ],
    }),

    getVehicles: build.query<Vehicle[], void>({
      queryFn: async () => {
        const { data, error } = await supabase
          .from("vehicles")
          .select("*");
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: (data || []) as Vehicle[] };
      },
      providesTags: [{ type: "Vehicles", id: "LIST" }],
    }),

    upsertDriver: build.mutation<
      Driver,
      Partial<Driver> & { id?: string; phone: string }
    >({
      queryFn: async (payload) => {
        const { id, ...rest } = payload;
        const body = id
          ? { ...rest, id }
          : { ...rest, role: rest.role || "driver" };
        const { data, error } = await supabase
          .from("drivers")
          .upsert(body, { onConflict: "id" })
          .select()
          .single();
        if (error) return { error: { status: error.code, data: error.message } };
        return { data: data as Driver };
      },
      invalidatesTags: [{ type: "Drivers", id: "LIST" }],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useGetDriversQuery,
  useGetDriverByIdQuery,
  useGetPaymentsByDriverQuery,
  useGetTodayPaymentQuery,
  useGetAllPaymentsQuery,
  useCreatePaymentMutation,
  useUpdatePaymentCheckoutMutation,
  useGetVehiclesQuery,
  useUpsertDriverMutation,
} = api;
