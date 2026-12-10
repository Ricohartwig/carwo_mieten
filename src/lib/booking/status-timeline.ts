import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { BookingLifecycleStatus } from "@/types/database";

export type BookingTimelineStepId =
  | "anfrage"
  | "bestaetigt"
  | "bezahlt"
  | "uebergeben"
  | "unterwegs"
  | "zurueck";

export type BookingTimelineStepState = "done" | "current" | "upcoming";

export type BookingTimelineStep = {
  id: BookingTimelineStepId;
  label: string;
  state: BookingTimelineStepState;
  detail?: string;
};

export type BookingTimelineInput = {
  bookingStatus: BookingLifecycleStatus;
  createdAt?: string | null;
  signedAt?: string | null;
  downPaymentPaidAt?: string | null;
  balancePaidAt?: string | null;
  depositPaidAt?: string | null;
  startDate: string;
  endDate: string;
  returnedAt?: string | null;
  handoverSignedAt?: string | null;
  today?: string;
};

const STEP_META: Array<{ id: BookingTimelineStepId; label: string }> = [
  { id: "anfrage", label: "Anfrage" },
  { id: "bestaetigt", label: "Bestätigt" },
  { id: "bezahlt", label: "Bezahlt" },
  { id: "uebergeben", label: "Übergeben" },
  { id: "unterwegs", label: "Unterwegs" },
  { id: "zurueck", label: "Zurück" },
];

function isoDay(value: string | null | undefined): string | null {
  if (!value) return null;
  return value.length >= 10 ? value.slice(0, 10) : value;
}

/** Ableitung der Buchungs-Timeline aus bestehenden Feldern (ohne neues DB-Schema). */
export function buildBookingStatusTimeline(
  input: BookingTimelineInput,
): {
  steps: BookingTimelineStep[];
  cancelled: boolean;
  currentId: BookingTimelineStepId | null;
} {
  const today = input.today ?? berlinTodayIsoDate();
  const cancelled = input.bookingStatus === "storniert";

  const confirmed =
    input.bookingStatus === "confirmed" ||
    Boolean(input.returnedAt) ||
    Boolean(input.handoverSignedAt);
  const paid =
    Boolean(input.downPaymentPaidAt) && Boolean(input.balancePaidAt);
  const handedOver =
    Boolean(input.handoverSignedAt) || Boolean(input.returnedAt);
  const onTrip = handedOver && input.startDate <= today;
  const returned = Boolean(input.returnedAt);

  const reached: Record<BookingTimelineStepId, boolean> = {
    anfrage: true,
    bestaetigt: confirmed,
    bezahlt: paid,
    uebergeben: handedOver,
    unterwegs: onTrip || returned,
    zurueck: returned,
  };

  // Wenn storniert vor Bestätigung: nur Anfrage als erledigt markieren
  if (cancelled && input.bookingStatus === "storniert" && !confirmed) {
    reached.bestaetigt = false;
    reached.bezahlt = false;
    reached.uebergeben = false;
    reached.unterwegs = false;
    reached.zurueck = false;
  }

  let currentId: BookingTimelineStepId | null = null;
  if (!cancelled) {
    for (const step of STEP_META) {
      if (!reached[step.id]) {
        currentId = step.id;
        break;
      }
    }
  }

  const details: Partial<Record<BookingTimelineStepId, string>> = {
    anfrage: isoDay(input.createdAt)
      ? `Eingegangen ${isoDay(input.createdAt)}`
      : undefined,
    bestaetigt: confirmed
      ? isoDay(input.signedAt)
        ? `Bestätigt · Unterschrift ${isoDay(input.signedAt)}`
        : "Buchung bestätigt"
      : "Wartet auf Bestätigung durch CarWo",
    bezahlt: paid
      ? "Anzahlung und Restzahlung eingegangen"
      : input.downPaymentPaidAt && !input.balancePaidAt
        ? "Anzahlung da · Rest noch offen"
        : !input.downPaymentPaidAt && input.balancePaidAt
          ? "Restzahlung da · Anzahlung noch offen"
          : "Anzahlung und Rest noch offen",
    uebergeben: handedOver
      ? isoDay(input.handoverSignedAt)
        ? `Übergabe ${isoDay(input.handoverSignedAt)}`
        : "Übergabe dokumentiert"
      : "Noch nicht übergeben",
    unterwegs:
      returned || (onTrip && input.endDate < today)
        ? "Mietzeit gelaufen"
        : onTrip
          ? `Bis ${isoDay(input.endDate)}`
          : input.startDate > today
            ? `Abholung ${isoDay(input.startDate)}`
            : "Startet mit der Übergabe",
    zurueck: returned
      ? `Rücknahme ${isoDay(input.returnedAt)}`
      : "Rückgabe noch offen",
  };

  const steps: BookingTimelineStep[] = STEP_META.map((step) => {
    let state: BookingTimelineStepState = "upcoming";
    if (reached[step.id]) state = "done";
    else if (currentId === step.id) state = "current";
    return {
      id: step.id,
      label: step.label,
      state,
      detail: details[step.id],
    };
  });

  return { steps, cancelled, currentId };
}
