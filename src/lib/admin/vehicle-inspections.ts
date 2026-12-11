import { berlinTodayIsoDate, formatDateDe } from "@/lib/utils/format";
import type { Vehicle } from "@/types/database";

export type InspectionKind =
  | "tuev"
  | "gaspruefung"
  | "dichtheit"
  | "durchsicht";

export type InspectionStatus = "ok" | "warn" | "overdue" | "missing";

export const INSPECTION_KINDS: Array<{
  kind: InspectionKind;
  label: string;
  field: keyof Pick<
    Vehicle,
    "tuev_at" | "gaspruefung_at" | "dichtheit_at" | "durchsicht_at"
  >;
}> = [
  { kind: "tuev", label: "TÜV", field: "tuev_at" },
  { kind: "gaspruefung", label: "Gasprüfung", field: "gaspruefung_at" },
  { kind: "dichtheit", label: "Dichtheit", field: "dichtheit_at" },
  { kind: "durchsicht", label: "Durchsicht", field: "durchsicht_at" },
];

/** Warnung ab diesem Abstand vor Fälligkeit (Tage). */
export const INSPECTION_WARN_DAYS = 30;

/** Intervall in Jahren (Pflicht). */
export const INSPECTION_INTERVAL_YEARS = 1;

export type VehicleInspectionItem = {
  vehicleId: string;
  vehicleName: string;
  licensePlate: string | null;
  internalNumber: string | null;
  kind: InspectionKind;
  label: string;
  lastDone: string | null;
  dueDate: string | null;
  status: InspectionStatus;
  daysUntilDue: number | null;
};

function addYearsIso(isoDate: string, years: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  date.setUTCFullYear(date.getUTCFullYear() + years);
  const yy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function daysBetween(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = toIso.split("-").map(Number);
  const from = Date.UTC(fy!, fm! - 1, fd!);
  const to = Date.UTC(ty!, tm! - 1, td!);
  return Math.round((to - from) / 86_400_000);
}

export function inspectionStatusFor(
  lastDone: string | null | undefined,
  today = berlinTodayIsoDate(),
): {
  status: InspectionStatus;
  dueDate: string | null;
  daysUntilDue: number | null;
} {
  if (!lastDone) {
    return { status: "missing", dueDate: null, daysUntilDue: null };
  }
  const dueDate = addYearsIso(lastDone, INSPECTION_INTERVAL_YEARS);
  const daysUntilDue = daysBetween(today, dueDate);
  if (daysUntilDue < 0) {
    return { status: "overdue", dueDate, daysUntilDue };
  }
  if (daysUntilDue <= INSPECTION_WARN_DAYS) {
    return { status: "warn", dueDate, daysUntilDue };
  }
  return { status: "ok", dueDate, daysUntilDue };
}

export function collectVehicleInspections(
  vehicles: Vehicle[],
  today = berlinTodayIsoDate(),
): VehicleInspectionItem[] {
  const items: VehicleInspectionItem[] = [];
  for (const vehicle of vehicles) {
    for (const def of INSPECTION_KINDS) {
      const lastDone = vehicle[def.field] ?? null;
      const { status, dueDate, daysUntilDue } = inspectionStatusFor(
        lastDone,
        today,
      );
      items.push({
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        licensePlate: vehicle.license_plate,
        internalNumber: vehicle.internal_number,
        kind: def.kind,
        label: def.label,
        lastDone,
        dueDate,
        status,
        daysUntilDue,
      });
    }
  }
  return items;
}

/** Offene Werkstatt-Arbeiten: Warnung, überfällig oder noch nie erfasst. */
export function openWorkshopInspections(
  vehicles: Vehicle[],
  today = berlinTodayIsoDate(),
): VehicleInspectionItem[] {
  return collectVehicleInspections(vehicles, today)
    .filter((item) => item.status !== "ok")
    .sort((a, b) => {
      const rank = (s: InspectionStatus) =>
        s === "overdue" ? 0 : s === "missing" ? 1 : 2;
      const r = rank(a.status) - rank(b.status);
      if (r !== 0) return r;
      const ad = a.dueDate ?? "0000-00-00";
      const bd = b.dueDate ?? "0000-00-00";
      if (ad !== bd) return ad.localeCompare(bd);
      return a.vehicleName.localeCompare(b.vehicleName, "de");
    });
}

export function overdueInspections(
  vehicles: Vehicle[],
  today = berlinTodayIsoDate(),
): VehicleInspectionItem[] {
  return openWorkshopInspections(vehicles, today).filter(
    (item) => item.status === "overdue" || item.status === "missing",
  );
}

export function formatInspectionDueHint(item: VehicleInspectionItem): string {
  if (item.status === "missing") return "Noch nicht erfasst";
  if (!item.dueDate) return "–";
  if (item.status === "overdue" && item.daysUntilDue != null) {
    return `Überfällig seit ${formatDateDe(item.dueDate)} (${Math.abs(item.daysUntilDue)} Tage)`;
  }
  if (item.status === "warn" && item.daysUntilDue != null) {
    return `Fällig ${formatDateDe(item.dueDate)} (in ${item.daysUntilDue} Tagen)`;
  }
  return `Fällig ${formatDateDe(item.dueDate)}`;
}

export function inspectionFieldForKind(
  kind: InspectionKind,
): (typeof INSPECTION_KINDS)[number]["field"] {
  const found = INSPECTION_KINDS.find((item) => item.kind === kind);
  if (!found) throw new Error(`Unbekannte Prüfung: ${kind}`);
  return found.field;
}
