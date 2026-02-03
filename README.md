# BoundaryGrab

Production-ready React Native (Expo) app for Grab operators and drivers in the Philippines. Daily boundary system with check-in/check-out, GPS tracking, earnings proof upload, and operator fleet dashboard.

## Tech stack

- **Expo SDK 51** + Expo Router (file-based)
- **React Navigation** (bottom tabs + stack)
- **NativeWind** (Tailwind CSS)
- **Redux Toolkit** + RTK Query (Supabase)
- **Supabase** (Auth, Postgres, Storage)
- **react-native-maps** + expo-location
- **Victory Native** (charts)
- **TypeScript**

## Quick start (≈30 min to running MVP)

### 1. Install dependencies

```bash
cd boundary-system-mobile-app
npm install
```

### 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run the entire contents of `supabase/schema.sql`.
3. In **Storage**, create a bucket named `earnings-proof` (public or with RLS as needed).
4. In **Authentication > Providers**, enable Email (and optionally Phone later).
5. Copy **Project URL** and **anon public** key to `.env` (see below).

### 3. Environment variables

```bash
cp .env.example .env
```

Edit `.env` and set:

- `EXPO_PUBLIC_SUPABASE_URL` – Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` – Supabase anon key
- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` – Google Maps API key (for Android maps)

### 4. Create first user (operator or driver)

In Supabase **Authentication > Users**, create a user (email + password). Then in **Table Editor > drivers**, add a row:

- `id`: same UUID as the auth user
- `phone`: any (e.g. `+639171234567`)
- `full_name`: e.g. `Juan Dela Cruz`
- `role`: `driver` or `operator`
- `daily_boundary`: `1200` (for drivers)

### 5. Run the app

```bash
npx expo start
```

- Press **a** for Android or **w** for web (PWA-style testing).
- Log in with the email/password you created.

**Assets:** If you see missing asset errors, add to `assets/`:

- `icon.png` (1024×1024)
- `splash.png`
- `adaptive-icon.png` (Android)
- `favicon.png` (web)

Or remove/comment the `icon` and `splash` entries in `app.json` temporarily.

## App structure

```
app/
  (auth)/           # Login
  (driver)/         # Driver: Home, Map, History, Profile, Check-in
  (operator)/       # Operator: Fleet, Reports, Profile, Driver detail
  +not-found.tsx
components/         # DriverCard, PaymentCard, MapView, LoadingSpinner
lib/                # Supabase client, storage, i18n
store/              # Redux: auth, locale, API (RTK Query)
hooks/              # useGPS, useRealtimePayments
types/              # TypeScript interfaces
supabase/schema.sql # Postgres + RLS
```

## Driver flow

1. **Login** (email + PIN/password)
2. **Dashboard** – Today’s boundary status, GPS, big “CHECK-IN ₱1,200” button
3. **Check-in** – GPS + optional earnings proof (screenshot) → Supabase Storage
4. **Check-out** – Enter total earnings → excess = earnings − boundary
5. **History** – Payment log with proof thumbnails
6. **Map** – Live location (Binangonan / Metro Manila zone)

## Operator flow

1. **Login** → Fleet tab
2. **Fleet** – List of drivers, search, today’s payment status (green/amber/red)
3. **Driver detail** – Tap driver → payment history chart (Victory), recent payments, proof
4. **Reports** – Daily earnings chart, overdue count, Export CSV (to console for MVP)
5. **Profile** – Language toggle (EN/Tagalog), sign out

## Build & deploy (EAS)

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview   # APK for testers
eas build --platform android --profile production
# Later: eas build --platform ios --profile production
```

- **Android:** Use `preview` or `production` in `eas.json` (APK).
- **iOS:** Use TestFlight; set `appleId` and `ascAppId` in `eas.json` under `submit.production.ios`.

## Offline & push

- **Offline:** Payments are read/written via RTK Query; queueing can be added with a persistence layer (e.g. Redux persist + sync).
- **Push:** Expo Notifications is configured in `app.json`; register for push in app and send via Expo push API or Supabase Edge.

## License

Private / use as needed.
