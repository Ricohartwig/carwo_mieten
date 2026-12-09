import {
  isMietklasseCode,
  type MietklasseCode,
  type MietklasseFamily,
} from "@/lib/mietklassen";

export type BookingSearchParams = {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  families: MietklasseFamily[];
  groups: MietklasseCode[];
  extras: string[];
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
  return new Date().toISOString().slice(0, 10);
}

function defaultEndIso(start: string): string {
  const d = new Date(`${start}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 4);
  return d.toISOString().slice(0, 10);
}

export function parseBookingSearchParams(
  raw: Record<string, string | string[] | undefined>,
  defaults?: { startTime?: string; endTime?: string },
): BookingSearchParams {
  const get = (key: string): string => {
    const value = raw[key];
    if (Array.isArray(value)) return String(value[0] ?? "").trim();
    return String(value ?? "").trim();
  };

  let start = get("start");
  let end = get("end");
  if (!isIsoDate(start)) start = todayIso();
  if (!isIsoDate(end) || end < start) end = defaultEndIso(start);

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

  const embed = get("embed") === "1" || get("embed") === "true";

  return {
    start,
    end,
    startTime,
    endTime,
    families,
    groups,
    extras,
    embed,
  };
}

export function buildBookingQuery(
  params: Partial<BookingSearchParams> & {
    start: string;
    end: string;
  },
): string {
  const qs = new URLSearchParams();
  qs.set("start", params.start);
  qs.set("end", params.end);
  if (params.startTime) qs.set("startTime", params.startTime);
  if (params.endTime) qs.set("endTime", params.endTime);
  if (params.families?.length) qs.set("families", params.families.join(","));
  if (params.groups?.length) qs.set("groups", params.groups.join(","));
  if (params.extras?.length) qs.set("extras", params.extras.join(","));
  if (params.embed) qs.set("embed", "1");
  return qs.toString();
}
