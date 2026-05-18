// ================================================================
//  Global TypeScript Types for BusConnect Admin Platform
// ================================================================

export type UserRole = 'super_admin' | 'semi_admin' | 'customer';

export type CompanyStatus = 'active' | 'suspended' | 'inactive';

export type BusType = 'standard' | 'vip' | 'luxury';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type TicketStatus = 'valid' | 'used' | 'cancelled' | 'expired';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export type PaymentMethod = 'stripe' | 'paypal' | 'mtn_momo' | 'orange_money';

// ─── User & Auth ────────────────────────────────────────────────
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  company_id?: number;
  company?: Company;
  avatar?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}

// ─── Company ─────────────────────────────────────────────────────
export interface Company {
  id: number;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  email: string;
  phone: string;
  address?: string;
  status: CompanyStatus;
  total_buses: number;
  total_routes: number;
  total_bookings: number;
  total_revenue: number;
  created_at: string;
  updated_at: string;
}

// ─── Bus ─────────────────────────────────────────────────────────
export interface Bus {
  id: number;
  company_id: number;
  company?: Company;
  name: string;
  registration_number: string;
  type: BusType;
  capacity: number;
  amenities: string[];
  is_active: boolean;
  driver_id?: number;
  driver?: Driver;
  image?: string;
  created_at: string;
  updated_at: string;
}

// ─── Route ───────────────────────────────────────────────────────
export interface Route {
  id: number;
  company_id: number;
  company?: Company;
  origin: string;
  destination: string;
  distance_km: number;
  estimated_duration: string;
  base_price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ─── Schedule ────────────────────────────────────────────────────
export interface Schedule {
  id: number;
  company_id: number;
  route_id: number;
  bus_id: number;
  route?: Route;
  bus?: Bus;
  departure_time: string;
  arrival_time: string;
  date: string;
  price: number;
  available_seats: number;
  total_seats: number;
  status: 'scheduled' | 'departed' | 'arrived' | 'cancelled';
  created_at: string;
  updated_at: string;
}

// ─── Seat ────────────────────────────────────────────────────────
export interface Seat {
  id: number;
  bus_id: number;
  schedule_id: number;
  seat_number: string;
  type: 'window' | 'aisle' | 'middle';
  status: 'available' | 'reserved' | 'booked' | 'blocked';
  price_modifier: number;
}

// ─── Booking ─────────────────────────────────────────────────────
export interface Booking {
  id: number;
  booking_reference: string;
  company_id: number;
  user_id: number;
  schedule_id: number;
  user?: User;
  schedule?: Schedule;
  company?: Company;
  seats: Seat[];
  total_amount: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_method?: PaymentMethod;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// ─── Ticket ──────────────────────────────────────────────────────
export interface Ticket {
  id: number;
  ticket_number: string;
  booking_id: number;
  booking?: Booking;
  company_id: number;
  passenger_name: string;
  seat_number: string;
  qr_code: string;
  qr_token: string;
  status: TicketStatus;
  scanned_at?: string;
  scanned_by?: number;
  created_at: string;
  updated_at: string;
}

// ─── Driver ──────────────────────────────────────────────────────
export interface Driver {
  id: number;
  company_id: number;
  name: string;
  email: string;
  phone: string;
  license_number: string;
  license_expiry: string;
  avatar?: string;
  is_active: boolean;
  total_trips: number;
  rating: number;
  created_at: string;
  updated_at: string;
}

// ─── Payment ─────────────────────────────────────────────────────
export interface Payment {
  id: number;
  booking_id: number;
  company_id: number;
  user_id: number;
  booking?: Booking;
  user?: User;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  transaction_id?: string;
  gateway_response?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ─── Analytics ───────────────────────────────────────────────────
export interface PlatformAnalytics {
  total_revenue: number;
  total_bookings: number;
  total_passengers: number;
  total_companies: number;
  total_buses: number;
  total_routes: number;
  revenue_growth: number;
  booking_growth: number;
  monthly_revenue: { month: string; revenue: number }[];
  booking_by_company: { company: string; bookings: number; color: string }[];
  ticket_status_distribution: { status: string; count: number; color: string }[];
  top_routes: { route: string; bookings: number; revenue: number }[];
}

export interface CompanyAnalytics {
  revenue: number;
  bookings: number;
  passengers: number;
  active_buses: number;
  active_routes: number;
  upcoming_trips: number;
  revenue_growth: number;
  booking_growth: number;
  monthly_revenue: { month: string; revenue: number }[];
  seat_utilization: number;
}

// ─── Notification ────────────────────────────────────────────────
export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  company_id?: number;
  user_id?: number;
  is_read: boolean;
  created_at: string;
}

// ─── Audit Log ───────────────────────────────────────────────────
export interface AuditLog {
  id: number;
  user_id: number;
  user?: User;
  company_id?: number;
  action: string;
  entity_type: string;
  entity_id?: number;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

// ─── Pagination ──────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

// ─── Table & UI ──────────────────────────────────────────────────
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

export interface SidebarItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
  roles?: UserRole[];
  children?: SidebarItem[];
}
