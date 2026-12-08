import type { VehicleCategory, VideoScopeType } from "@/types/database";
import { VEHICLE_CATEGORIES } from "@/lib/mietklassen";

export { VEHICLE_CATEGORIES };

export const EQUIPMENT_PRESETS = [
  "Markise",
  "Fahrradträger",
  "Rückfahrkamera",
  "Solaranlage",
  "TV / SAT",
  "Klimaanlage Aufbau",
  "Navigationssystem",
  "Anhängerkupplung",
  "Isofix",
  "Außendusche",
] as const;

export const VIDEO_TOPICS = [
  "Wasser & Sanitär",
  "Strom & Heizung",
  "Aufbau & Fenster",
  "Küche & Gas",
  "Fahren & Sicherheit",
  "Sonstiges",
] as const;

export const SCOPE_LABELS: Record<VideoScopeType, string> = {
  global: "Global",
  category: "Mietklasse",
  vehicle: "Einzelfahrzeug",
};

export const CATEGORY_FILTER_TABS: Array<"Alle" | VehicleCategory> = [
  "Alle",
  ...VEHICLE_CATEGORIES,
];

export const STORAGE_BUCKET = "carwo-assets";
