import {
  isMietklasseCode,
  type MietklasseCode,
  type MietklasseFamily,
} from "@/lib/mietklassen";
import { berlinTodayIsoDate } from "@/lib/utils/format";

export type BookingSearchParams = {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  families: MietklasseFamily[];
  groups: MietklasseCode[];
  extras: string[];
  vehicleId: string | null;
  category: MietklasseCode | null;
  embed: boolean;
};

const TIME_PATTERN = /^\d{2}:\d{2}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FAMILY_CODES = new Set(["V", "A", "T", "I", "C"]);

export function isIsoDate(value: string): boolean {
  return DATE_PATTERN.test(value);
}

export function isTimeHm(value: string): boolean {
  if (!TIME_PATTERN.test(value)) return false;
  const [h, m] = value.split(":").map(Number);
  return h! >= 0 && h! <= 23 && m! >= 0 && m! <= 59;
}

function todayIso(): string {
  return berlinTodayIsoDate();
}

function defaultEndIso(start: string, minDays = 5): string {
  const d = new Date(`${start}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Math.max(1, minDays));
  return d.toISOString().slice(0, 10);
}

export function parseBookingSearchParams(
  raw: Record<string, string | string[] | undefined>,
  defaults?: {
    startTime?: string;
    endTime?: string;
    minRentalDays?: number;
  },
): BookingSearchParams {
  const get = (key: string): string => {
    const value = raw[key];
    if (Array.isArray(value)) return String(value[0] ?? "").trim();
    return String(value ?? "").trim();
  };

  const minDays = Math.max(1, defaults?.minRentalDays ?? 5);

  let start = get("start");
  let end = get("end");
  if (!isIsoDate(start)) start = todayIso();
  if (!isIsoDate(end) || end < start) end = defaultEndIso(start, minDays);

  let startTime = get("startTime") || defaults?.startTime || "15:00";
  let endTime = get("endTime") || defaults?.endTime || "11:00";
  if (!isTimeHm(startTime)) startTime = "15:00";
  if (!isTimeHm(endTime)) endTime = "11:00";

  const families = get("families")
    .split(",")
    .map((v) => v.trim().toUpperCase())
    .filter((v): v is MietklasseFamily => FAMILY_CODES.has(v));

  const groups = get("groups")
    .split(",")
    .map((v) => v.trim().toUpperCase())
    .filter((v): v is MietklasseCode => isMietklasseCode(v));

  const extras = get("extras")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

  const vehicleRaw = get("vehicle");
  const vehicleId = vehicleRaw || null;

  const categoryRaw = get("category").toUpperCase();
  const category = isMietklasseCode(categoryRaw) ? categoryRaw : null;

  const embed = get("embed") === "1" || get("embed") === "true";

  return {
    start,
    end,
    startTime,
    endTime,
    families,
    groups,
    extras,
    vehicleId,
    category,
    embed,
  };
}

export function buildBookingQuery(
  params: Partial<BookingSearchParams> & {
    start?: string;
    end?: string;
  },
): string {
  const qs = new URLSearchParams();
  if (params.start) qs.set("start", params.start);
  if (params.end) qs.set("end", params.end);
  if (params.startTime) qs.set("startTime", params.startTime);
  if (params.endTime) qs.set("endTime", params.endTime);
  if (params.category) qs.set("category", params.category);
  if (params.vehicleId) qs.set("vehicle", params.vehicleId);
  if (params.families?.length) qs.set("families", params.families.join(","));
  if (params.groups?.length) qs.set("groups", params.groups.join(","));
  if (params.extras?.length) qs.set("extras", params.extras.join(","));
  if (params.embed) qs.set("embed", "1");
  return qs.toString();
}
