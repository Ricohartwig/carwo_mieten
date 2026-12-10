import {
  isMietklasseCode,
  MIETKLASSE_HERO_IMAGE,
  MIETKLASSE_MODEL_LABELS,
  mietklasseLabel,
} from "@/lib/mietklassen";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { Vehicle } from "@/types/database";

/**
 * Konkretes Fahrzeug (Kennzeichen, Maße, Fahrzeug-Videos) erst ab Abholtag
 * für den Mieter sichtbar – bis dahin nur Kategorie-/Klasseninfos.
 */
export function isVehicleRevealedToRenter(
  startDate: string,
  today = berlinTodayIsoDate(),
): boolean {
  return Boolean(startDate) && today >= startDate;
}

/**
 * Schaden-Chat nur unterwegs: ab Abholtag und solange Rücknahme nicht abgeschlossen.
 * Vorschäden bei Abfahrt dokumentiert CarWo mit den Übergabedokumenten.
 */
export function canRenterReportTripDamage(params: {
  startDate: string;
  returnedAt?: string | null;
  today?: string;
}): boolean {
  if (params.returnedAt) return false;
  return isVehicleRevealedToRenter(params.startDate, params.today);
}

/** Anzeigename der gebuchten Kategorie (ohne konkretes Unit). */
export function categoryDisplayName(category: string): string {
  if (isMietklasseCode(category)) {
    return MIETKLASSE_MODEL_LABELS[category];
  }
  return mietklasseLabel(category) || "Deine Mietklasse";
}

export function categoryHeroImage(category: string): string | null {
  if (isMietklasseCode(category)) {
    return MIETKLASSE_HERO_IMAGE[category];
  }
  return null;
}

/**
 * Maskiert unit-spezifische Felder, behält Kategorie und Verkaufs-/Cashback-Felder.
 * Maße/Kennzeichen/Technik bleiben absichtlich leer – Freischaltung am Abholtag.
 * Schlafplätze / Führerschein bleiben als Klassen-Hinweis sichtbar.
 */
export function toCategoryFacingVehicle(vehicle: Vehicle): Vehicle {
  const hero = categoryHeroImage(vehicle.category);
  return {
    ...vehicle,
    name: categoryDisplayName(vehicle.category),
    internal_number: null,
    license_plate: null,
    description: null,
    length_cm: null,
    width_cm: null,
    height_cm: null,
    max_weight_kg: null,
    payload_kg: null,
    fresh_water_l: null,
    waste_water_l: null,
    heating_type: null,
    transmission: null,
    equipment_highlights: null,
    main_image_url: hero ?? vehicle.main_image_url,
    floorplan_urls: null,
    fuel_type: null,
    fuel_cap_side: null,
    tire_pressure_front_bar: null,
    tire_pressure_rear_bar: null,
  };
}
