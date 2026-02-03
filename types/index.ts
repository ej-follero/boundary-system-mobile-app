export type UserRole = "driver" | "operator";

export interface Driver {
  id: string;
  phone: string;
  full_name: string | null;
  vehicle_plate: string | null;
  daily_boundary: number;
  role: UserRole;
  created_at: string;
  email?: string | null;
}

export type PaymentStatus = "pending" | "paid" | "overdue";

export interface Payment {
  id: string;
  driver_id: string;
  date: string;
  checkin_gps: GeoPoint | null;
  checkout_gps: GeoPoint | null;
  earnings_proof: string | null;
  amount_paid: number | null;
  excess_earnings: number | null;
  status: PaymentStatus;
  paid_at: string | null;
  created_at?: string;
}

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number]; // [lng, lat]
}

export interface Vehicle {
  id: string;
  plate_number: string;
  model: string | null;
  assigned_driver: string | null;
  maintenance_due: string | null;
}

export interface CheckInPayload {
  driver_id: string;
  date: string;
  latitude: number;
  longitude: number;
  earnings_proof_url?: string;
}

export interface CheckOutPayload {
  payment_id: string;
  latitude: number;
  longitude: number;
  amount_paid: number;
  total_earnings: number;
}

export interface AuthUser {
  id: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  driver?: Driver;
}

export type Locale = "en" | "tl";
