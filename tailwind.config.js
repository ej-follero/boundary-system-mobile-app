/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#22c55e", dark: "#16a34a", light: "#4ade80" },
        boundary: { DEFAULT: "#0ea5e9", dark: "#0284c7" },
        danger: "#ef4444",
        warning: "#f59e0b",
        surface: { light: "#f8fafc", dark: "#1e293b" },
      },
    },
  },
  plugins: [],
};
