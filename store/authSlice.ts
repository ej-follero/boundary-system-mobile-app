import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { supabase } from "@/lib/supabase";
import type { AuthUser, Driver } from "@/types";

async function fetchDriverProfile(userId: string): Promise<Driver | null> {
  const { data } = await supabase.from("drivers").select("*").eq("id", userId).single();
  return data as Driver | null;
}
import { api } from "./api";

interface AuthState {
  user: AuthUser | null;
  session: unknown;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  session: null,
  loading: true,
  error: null,
};

export const initAuth = createAsyncThunk(
  "auth/init",
  async (_, { dispatch }) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return { user: null, session: null };
    const driverRes = await supabase
      .from("drivers")
      .select("*")
      .eq("id", session.user.id)
      .single();
    const driver = driverRes.data as Driver | null;
    const role = (driver?.role as "driver" | "operator") || "driver";
    return {
      user: {
        id: session.user.id,
        email: session.user.email ?? null,
        phone: session.user.phone ?? null,
        role,
        driver: driver ?? undefined,
      } as AuthUser,
      session,
    };
  }
);

export const signIn = createAsyncThunk(
  "auth/signIn",
  async (
    { emailOrPhone, password }: { emailOrPhone: string; password: string },
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailOrPhone.trim(),
      password,
    });
    if (error) return rejectWithValue(error.message);
    if (!data.session?.user) return data;
    const driver = await fetchDriverProfile(data.session.user.id);
    return {
      ...data,
      user: {
        id: data.session.user.id,
        email: data.session.user.email ?? null,
        phone: data.session.user.phone ?? null,
        role: (driver?.role as "driver" | "operator") ?? "driver",
        driver: driver ?? undefined,
      } as AuthUser,
    };
  }
);

export const signUp = createAsyncThunk(
  "auth/signUp",
  async (
    {
      emailOrPhone,
      password,
      fullName,
      role,
    }: {
      emailOrPhone: string;
      password: string;
      fullName?: string;
      role?: "driver" | "operator";
    },
    { rejectWithValue, dispatch }
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email: emailOrPhone.trim(),
      password,
    });
    if (error) return rejectWithValue(error.message);
    if (data.user) {
      await supabase.from("drivers").upsert({
        id: data.user.id,
        phone: emailOrPhone.trim(),
        full_name: fullName || null,
        role: role || "driver",
      });
      dispatch(api.util.invalidateTags([{ type: "Drivers", id: "LIST" }]));
    }
    return data;
  }
);

export const signOut = createAsyncThunk("auth/signOut", async () => {
  await supabase.auth.signOut();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
      })
      .addCase(initAuth.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.session = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.session = action.payload.session;
        state.error = null;
        const payload = action.payload as { session?: { user?: unknown }; user?: AuthUser };
        if (payload.user) state.user = payload.user;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.session = null;
      });
  },
});

export const { setUser, clearError } = authSlice.actions;
export default authSlice.reducer;
