import { createSlice } from "@reduxjs/toolkit";
import type { Locale } from "@/types";

interface LocaleState {
  locale: Locale;
}

const initialState: LocaleState = {
  locale: "en",
};

const localeSlice = createSlice({
  name: "locale",
  initialState,
  reducers: {
    setLocale: (state, action: { payload: Locale }) => {
      state.locale = action.payload;
    },
    toggleLocale: (state) => {
      state.locale = state.locale === "en" ? "tl" : "en";
    },
  },
});

export const { setLocale, toggleLocale } = localeSlice.actions;
export default localeSlice.reducer;
