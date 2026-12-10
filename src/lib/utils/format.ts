import type { InquiryStatus, InquiryType } from "@/types/database";

const euroFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export type BookingStatus = "Aktiv" | "Geplant" | "Beendet";

export function formatEuro(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "–";
  return euroFormatter.format(value);
}

/** Deutsches Datum im Format DD.MM.YYYY */
export function formatDateDe(value: string | Date | null | undefined): string {
  if (!value) return "–";
  // Datum-only Strings (YYYY-MM-DD) ohne TZ-Verschiebung parsen
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return dateFormatter.format(new Date(y!, m! - 1, d!));
  }
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "–";
  return dateFormatter.format(date);
}

export function formatCm(value: number | null | undefined): string {
  if (value == null) return "–";
  return `${value} cm`;
}

export function formatKg(value: number | null | undefined): string {
  if (value == null) return "–";
  return `${value} kg`;
}

export function formatLiters(value: number | null | undefined): string {
  if (value == null) return "–";
  return `${value} l`;
}

/** Heutiges Datum als YYYY-MM-DD (lokale Kalenderzeit). */
export function todayIsoDate(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Kalendertag in Europe/Berlin als YYYY-MM-DD (für Admin-Tageslisten). */
export function berlinTodayIsoDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Buchungsstatus relativ zum heutigen Tag:
 * Aktiv (inkl. Start-/Endtag), Geplant, Beendet.
 * Dokumentierte Rücknahme (`returned_at`) → immer Beendet.
 */
export function getBookingStatus(
  startDate: string,
  endDate: string,
  today = berlinTodayIsoDate(),
  returnedAt?: string | null,
): BookingStatus {
  if (returnedAt) return "Beendet";
  if (endDate < today) return "Beendet";
  if (startDate > today) return "Geplant";
  return "Aktiv";
}

export function bookingStatusTone(
  status: BookingStatus,
): "success" | "accent" | "neutral" {
  switch (status) {
    case "Aktiv":
      return "success";
    case "Geplant":
      return "accent";
    default:
      return "neutral";
  }
}

/** Nächte zwischen Start- und Enddatum (inkl. Anreise-Tag-Differenz). */
export function countNights(startDate: string, endDate: string): number {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) return 0;
  const ms = end.getTime() - start.getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function formatDateRangeDe(startDate: string, endDate: string): string {
  const nights = countNights(startDate, endDate);
  const nightsLabel =
    nights === 1 ? "1 Nacht" : `${nights} Nächte`;
  return `${formatDateDe(startDate)} – ${formatDateDe(endDate)} · ${nightsLabel}`;
}

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y!, m! - 1, d!);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function inquiryTypeLabel(type: InquiryType): string {
  switch (type) {
    case "purchase":
      return "Kaufanfrage";
    case "extension":
      return "Verlängerung";
    default:
      return type;
  }
}

export function inquiryStatusLabel(status: InquiryStatus): string {
  switch (status) {
    case "neu":
      return "Neu";
    case "in_bearbeitung":
      return "In Bearbeitung";
    case "erledigt":
      return "Erledigt";
    default:
      return status;
  }
}

export function inquiryStatusTone(
  status: InquiryStatus,
): "warning" | "accent" | "success" | "neutral" {
  switch (status) {
    case "neu":
      return "warning";
    case "in_bearbeitung":
      return "accent";
    case "erledigt":
      return "success";
    default:
      return "neutral";
  }
}
