export type VehicleCategory =
  | "Wohnwagen"
  | "Teilintegrierter"
  | "Kastenwagen"
  | "Vollintegrierter"
  | "Alkoven";

export type VideoScopeType = "global" | "category" | "vehicle";

export type InquiryType = "purchase" | "extension";

export type InquiryStatus = "neu" | "in_bearbeitung" | "erledigt";

export interface Vehicle {
  id: string;
  name: string;
  internal_number: string | null;
  license_plate: string | null;
  category: VehicleCategory;
  description: string | null;
  length_cm: number | null;
  width_cm: number | null;
  height_cm: number | null;
  max_weight_kg: number | null;
  payload_kg: number | null;
  sleeping_places: number | null;
  seats_with_belt: number | null;
  fresh_water_l: number | null;
  waste_water_l: number | null;
  heating_type: string | null;
  transmission: string | null;
  required_license: string | null;
  equipment_highlights: string[] | null;
  main_image_url: string | null;
  floorplan_urls: string[] | null;
  is_for_sale: boolean;
  sale_price: number | null;
  sale_note: string | null;
  cashback_percentage: number;
  max_cashback_amount: number | null;
  created_at: string;
}

export interface Video {
  id: string;
  title: string;
  description: string | null;
  topic: string;
  youtube_url: string;
  youtube_id: string;
  scope_type: VideoScopeType;
  target_categories: VehicleCategory[] | string[];
  sort_order: number;
  created_at: string;
}

export interface VideoVehicle {
  video_id: string;
  vehicle_id: string;
}

export interface Booking {
  id: string;
  booking_number: string;
  customer_name: string;
  customer_email: string | null;
  vehicle_id: string;
  start_date: string;
  end_date: string;
  access_code: string;
  admin_notes: string | null;
  rental_price: number | null;
  created_at: string;
}

export type JourneyImpulseTriggerKey =
  | "day_1_afternoon"
  | "halfway"
  | "day_before_return";

export interface JourneyImpulse {
  id: string;
  trigger_key: JourneyImpulseTriggerKey | string;
  label: string;
  is_active: boolean;
  send_hour: number;
  send_push: boolean;
  send_email: boolean;
  title: string;
  message: string;
  target_path: string;
  updated_at: string;
}

export interface PushSubscriptionRow {
  id: string;
  booking_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
}

export interface ImpulseLog {
  id: string;
  booking_id: string;
  trigger_key: string;
  push_sent: boolean;
  email_sent: boolean;
  sent_at: string;
}

export interface Inquiry {
  id: string;
  booking_id: string;
  vehicle_id: string;
  inquiry_type: InquiryType;
  desired_end_date: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  message: string | null;
  calculated_cashback: number | null;
  callback_preferred_time: string | null;
  status: InquiryStatus;
  created_at: string;
}

export interface Referral {
  id: string;
  booking_id: string;
  referrer_name: string;
  referral_code: string;
  friend_discount_eur: number;
  referrer_reward_text: string;
  times_redeemed: number;
  notes: string | null;
  created_at: string;
}

export const CALLBACK_PREFERRED_TIMES = [
  "Vormittags 9–12 Uhr",
  "Nachmittags 12–17 Uhr",
  "Jederzeit",
] as const;

export type CallbackPreferredTime = (typeof CALLBACK_PREFERRED_TIMES)[number];

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  "Wohnwagen",
  "Teilintegrierter",
  "Kastenwagen",
  "Vollintegrierter",
  "Alkoven",
];
