import {
  applySimpleTemplate,
  DEFAULT_SHORT_RENTAL_HINT,
  textTemplateValue,
} from "@/lib/admin/text-templates";
import { berlinTodayIsoDate } from "@/lib/utils/format";

export type RentalBookingRules = {
  minRentalDays: number;
  bookingLeadDays: number;
  shortRentalContactEmail: string;
  shortRentalHint: string;
};

export type RentalRuleViolation = {
  code: "min_rental_days" | "booking_lead_days";
  message: string;
};

function parseIntSetting(
  settings: Record<string, string>,
  key: string,
  fallback: number,
): number {
  const raw = String(settings[key] ?? "").trim();
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

export function rentalRulesFromMap(
  settings: Record<string, string>,
): RentalBookingRules {
  const email = String(settings.short_rental_contact_email ?? "")
    .trim()
    .toLowerCase();
  const shortRentalContactEmail =
    email && email.includes("@") ? email : "miet@carwo.de";
  return {
    minRentalDays: Math.max(1, parseIntSetting(settings, "min_rental_days", 5)),
    bookingLeadDays: Math.max(
      0,
      parseIntSetting(settings, "booking_lead_days", 0),
    ),
    shortRentalContactEmail,
    shortRentalHint: textTemplateValue(
      settings,
      "short_rental_hint",
      DEFAULT_SHORT_RENTAL_HINT,
    ),
  };
}

/** Miettage = Enddatum − Startdatum (Nächte). Mindestens 1. */
export function rentalNights(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return 0;
  }
  return Math.round((end - start) / 86_400_000);
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function evaluateRentalRules(params: {
  startDate: string;
  endDate: string;
  rules: RentalBookingRules;
  today?: string;
}): {
  nights: number;
  earliestStartDate: string;
  violations: RentalRuleViolation[];
  requiresInquiry: boolean;
  customerNotice: string | null;
} {
  const today = params.today ?? berlinTodayIsoDate();
  const nights = rentalNights(params.startDate, params.endDate);
  const earliestStartDate = addDaysIso(today, params.rules.bookingLeadDays);
  const violations: RentalRuleViolation[] = [];

  if (nights > 0 && nights < params.rules.minRentalDays) {
    violations.push({
      code: "min_rental_days",
      message: `Unter ${params.rules.minRentalDays} Miettage (${nights} statt mind. ${params.rules.minRentalDays}).`,
    });
  }

  if (
    params.rules.bookingLeadDays > 0 &&
    params.startDate < earliestStartDate
  ) {
    violations.push({
      code: "booking_lead_days",
      message: `Buchungsvorlauf unterschritten (Start frühestens ${earliestStartDate}, Vorlauf ${params.rules.bookingLeadDays} Tage).`,
    });
  }

  const requiresInquiry = violations.length > 0;
  const customerNotice = requiresInquiry
    ? applySimpleTemplate(params.rules.shortRentalHint, {
        email: params.rules.shortRentalContactEmail,
      })
    : null;

  return {
    nights,
    earliestStartDate,
    violations,
    requiresInquiry,
    customerNotice,
  };
}
