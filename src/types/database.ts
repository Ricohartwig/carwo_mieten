import type { VehicleCategory } from "@/lib/mietklassen";
export type { MietklasseCode, VehicleCategory } from "@/lib/mietklassen";
export { VEHICLE_CATEGORIES } from "@/lib/mietklassen";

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
  fuel_type: string | null;
  fuel_cap_side: "links" | "rechts" | null;
  tire_pressure_front_bar: number | null;
  tire_pressure_rear_bar: number | null;
  /** Letzte TÜV-Prüfung (jährlich Pflicht). */
  tuev_at: string | null;
  /** Letzte Gasprüfung (jährlich Pflicht). */
  gaspruefung_at: string | null;
  /** Letzte Dichtheitsprüfung (jährlich Pflicht). */
  dichtheit_at: string | null;
  /** Letzte Durchsicht (jährlich Pflicht). */
  durchsicht_at: string | null;
  sort_order: number;
  created_at: string;
}

export type DamageReportKind = "vorschaden" | "unterwegs" | "ruecknahme";

export type DamageReportStatus =
  | "neu"
  | "gesehen"
  | "ersatzteil_bestellt"
  | "geschlossen";

export type DamageMessageAuthor = "mieter" | "mitarbeiter";

export interface DamageReportMessage {
  id: string;
  damage_report_id: string;
  author_role: DamageMessageAuthor;
  body: string;
  photo_url: string | null;
  created_at: string;
}

export interface DamageReport {
  id: string;
  booking_id: string;
  vehicle_id: string;
  kind: DamageReportKind;
  note: string;
  photo_url: string;
  status: DamageReportStatus;
  closed_at: string | null;
  closed_by_email: string | null;
  closed_summary: string | null;
  /** Bestätigung: Schadenrechnung an Kunden ausgestellt (Pflicht vor Abschluss). */
  invoice_confirmed_at: string | null;
  invoice_confirmed_by_email: string | null;
  created_at: string;
}

export type DamageReportWithMessages = DamageReport & {
  messages: DamageReportMessage[];
};

export const FUEL_CAP_SIDES = ["links", "rechts"] as const;

export const DAMAGE_REPORT_KINDS: Array<{
  value: DamageReportKind;
  label: string;
}> = [
  { value: "vorschaden", label: "Vorschaden (bei Abfahrt)" },
  { value: "unterwegs", label: "Unterwegs-Schaden" },
  { value: "ruecknahme", label: "Rücknahme-Schaden" },
];

/**
 * Arten, die Mieter selbst melden können.
 * Nur „unterwegs“ – Vorschäden dokumentiert CarWo bei der Übergabe.
 */
export const RENTER_DAMAGE_REPORT_KINDS = DAMAGE_REPORT_KINDS.filter(
  (item) => item.value === "unterwegs",
);

export const DAMAGE_REPORT_STATUSES: Array<{
  value: DamageReportStatus;
  label: string;
}> = [
  { value: "neu", label: "Neu" },
  { value: "gesehen", label: "Gesehen" },
  { value: "ersatzteil_bestellt", label: "Ersatzteil bestellt" },
  { value: "geschlossen", label: "Behoben" },
];

export const DAMAGE_WORKSHOP_EMAIL = "werkstatt@carwo.de";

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

export type BookingSource = "admin" | "public" | "embed";

export type BookingLifecycleStatus = "confirmed" | "anfrage" | "storniert";

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  street: string | null;
  house_number: string | null;
  postal_code: string | null;
  city: string | null;
  country: string;
  company: string | null;
  date_of_birth: string | null;
  drivers_license_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string | null;
  /** Kontakttelefon; bei öffentlicher Anfrage Pflicht. */
  customer_phone: string | null;
  vehicle_id: string;
  start_date: string;
  end_date: string;
  /** Abholzeit HH:MM (optional; Defaults aus rental_settings). */
  start_time: string | null;
  /** Rückgabezeit HH:MM (optional). */
  end_time: string | null;
  access_code: string;
  admin_notes: string | null;
  rental_price: number | null;
  source: BookingSource;
  booking_status: BookingLifecycleStatus;
  /** Tag der Vertragsunterschrift (Basis für Anzahlungs-Frist). */
  signed_at: string | null;
  /** Anzahlung eingegangen. */
  down_payment_paid_at: string | null;
  /** Restzahlung eingegangen. */
  balance_paid_at: string | null;
  /** Kaution eingegangen. */
  deposit_paid_at: string | null;
  /** Zeitpunkt der dokumentierten Rücknahme (Admin); null = noch nicht abgeschlossen. */
  returned_at: string | null;
  created_at: string;
}

export const BOOKING_LIFECYCLE_STATUSES: Array<{
  value: BookingLifecycleStatus;
  label: string;
}> = [
  { value: "anfrage", label: "Anfrage" },
  { value: "confirmed", label: "Bestätigt" },
  { value: "storniert", label: "Storniert" },
];

export type RentalExtraPricingType = "once" | "per_day" | "per_booking";

export interface RentalExtra {
  id: string;
  name: string;
  description: string | null;
  price: number;
  pricing_type: RentalExtraPricingType;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface RentalCategoryRate {
  category: VehicleCategory;
  daily_rate: number | null;
  updated_at: string;
}

export type RentalSeasonKey =
  | "sparsaison_1"
  | "vorsaison"
  | "hauptsaison"
  | "nachsaison"
  | "sparsaison_2";

export interface RentalSeasonWindow {
  id: string;
  year: number;
  season_key: RentalSeasonKey;
  start_date: string;
  end_date: string;
  sort_order: number;
  updated_at: string;
}

export interface RentalSeasonRate {
  id: string;
  year: number;
  category: VehicleCategory;
  season_key: RentalSeasonKey;
  daily_rate: number | null;
  updated_at: string;
}

export interface RentalSetting {
  key: string;
  value: string;
  updated_at: string;
}

export interface BookingExtra {
  id: string;
  booking_id: string;
  extra_id: string;
  quantity: number;
  unit_price: number;
  created_at: string;
}

export const RENTAL_EXTRA_PRICING_TYPES: Array<{
  value: RentalExtraPricingType;
  label: string;
}> = [
  { value: "once", label: "Einmalig" },
  { value: "per_booking", label: "Pro Buchung" },
  { value: "per_day", label: "Pro Tag" },
];

export const RENTAL_SETTING_KEYS = [
  "station_name",
  "default_pickup_time",
  "default_return_time",
  "pickup_window_start",
  "pickup_window_end",
  "return_window_start",
  "return_window_end",
  "deposit_eur",
  "handover_fee_eur",
  "down_payment_eur",
  "down_payment_due_days_after_signature",
  "balance_due_days_before_start",
  "min_rental_days",
  "booking_lead_days",
  "short_rental_contact_email",
  "contact_name",
  "contact_email",
  "payment_note",
  "payment_reminder_subject",
  "payment_reminder_body",
  "embed_allowed_origins",
  "short_rental_hint",
  "access_letter_intro",
  "booking_anfrage_mail_subject",
  "booking_anfrage_mail_body",
  "extension_mail_subject",
  "extension_mail_body",
  "damage_customer_mail_subject",
  "damage_customer_mail_body",
  "customer_mail_signature",
] as const;

export type RentalSettingKey = (typeof RENTAL_SETTING_KEYS)[number];

export type JourneyImpulseTriggerKey =
  | "day_1_afternoon"
  | "halfway"
  | "day_before_return";

export type ImpulseTimingType =
  | "departure_day"
  | "days_after_start"
  | "halfway"
  | "days_before_return"
  | "day_before_return";

export interface JourneyImpulse {
  id: string;
  trigger_key: JourneyImpulseTriggerKey | string;
  label: string;
  is_active: boolean;
  send_hour: number;
  /** Relativer Zeitpunkt zur Buchung (Admin + Cron). */
  timing_type: ImpulseTimingType | string;
  /** Offset in Tagen für days_after_start / days_before_return. */
  timing_offset_days: number;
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

export type VoucherKind =
  | "referral_reward"
  | "goodwill"
  | "marketing"
  | "compensation"
  | "other";

export type VoucherStatus = "draft" | "issued" | "redeemed" | "void";

export interface Voucher {
  id: string;
  code: string;
  kind: VoucherKind;
  title: string;
  message: string | null;
  amount_eur: number;
  recipient_name: string;
  recipient_email: string | null;
  recipient_phone: string | null;
  customer_id: string | null;
  booking_id: string | null;
  referral_id: string | null;
  valid_until: string | null;
  status: VoucherStatus;
  redeemed_at: string | null;
  redeemed_note: string | null;
  email_sent_at: string | null;
  created_by_email: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const VOUCHER_KINDS: Array<{ value: VoucherKind; label: string }> = [
  { value: "referral_reward", label: "Empfehlungs-Belohnung" },
  { value: "goodwill", label: "Kulanz / Dankeschön" },
  { value: "marketing", label: "Marketing / Aktion" },
  { value: "compensation", label: "Entschädigung" },
  { value: "other", label: "Sonstiges" },
];

export const VOUCHER_STATUSES: Array<{
  value: VoucherStatus;
  label: string;
}> = [
  { value: "draft", label: "Entwurf" },
  { value: "issued", label: "Ausgestellt" },
  { value: "redeemed", label: "Eingelöst" },
  { value: "void", label: "Storniert" },
];

export type ReviewFeedbackStatus = "neu" | "bearbeitet";

export interface ReviewFeedback {
  id: string;
  booking_id: string;
  vehicle_id: string;
  rating: number;
  redirected_to_google: boolean;
  feedback_text: string | null;
  contact_requested: boolean;
  status: ReviewFeedbackStatus;
  created_at: string;
}

export const CALLBACK_PREFERRED_TIMES = [
  "Vormittags 9–12 Uhr",
  "Nachmittags 12–17 Uhr",
  "Jederzeit",
] as const;

export type CallbackPreferredTime = (typeof CALLBACK_PREFERRED_TIMES)[number];

export interface LoyaltyOffer {
  id: string;
  label: string;
  title: string;
  message: string;
  bonus_description: string;
  hours_before_return: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface LoyaltyOfferDismissal {
  id: string;
  booking_id: string;
  offer_id: string;
  created_at: string;
}
