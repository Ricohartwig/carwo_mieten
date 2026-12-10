import { OccupancyBoard } from "@/components/admin/OccupancyBoard";
import {
  getOccupancyPlanData,
  suggestNextBookingNumber,
} from "@/lib/admin/data";
import {
  isOccupancyView,
  occupancyRange,
  type OccupancyView,
} from "@/lib/admin/occupancy-range";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Belegungsplan",
};

export const instant = false;

function parseIsoDateParam(raw: string | string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
}

function parseMonthParam(raw: string | string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null;
  return `${value}-01`;
}

function parseViewParam(raw: string | string[] | undefined): OccupancyView {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value && isOccupancyView(value)) return value;
  return "month";
}

function resolveAnchor(params: {
  view?: string | string[];
  date?: string | string[];
  month?: string | string[];
}): { view: OccupancyView; anchorDate: string } {
  const today = berlinTodayIsoDate();
  const view = parseViewParam(params.view);
  const fromDate = parseIsoDateParam(params.date);
  if (fromDate) return { view, anchorDate: fromDate };
  const fromMonth = parseMonthParam(params.month);
  if (fromMonth) return { view, anchorDate: fromMonth };
  return { view, anchorDate: today };
}

async function BoardSection({
  searchParams,
}: {
  searchParams: {
    view?: string | string[];
    date?: string | string[];
    month?: string | string[];
  };
}) {
  await connection();
  const { view, anchorDate } = resolveAnchor(searchParams);
  const { start: rangeStart, end: rangeEnd } = occupancyRange(view, anchorDate);
  const year = Number.parseInt(rangeStart.slice(0, 4), 10);

  const [{ vehicles, bookings }, suggestedBookingNumber] = await Promise.all([
    getOccupancyPlanData({ rangeStart, rangeEnd }),
    suggestNextBookingNumber(year),
  ]);

  return (
    <OccupancyBoard
      view={view}
      anchorDate={anchorDate}
      rangeStart={rangeStart}
      rangeEnd={rangeEnd}
      vehicles={vehicles}
      bookings={bookings}
      suggestedBookingNumber={suggestedBookingNumber}
    />
  );
}

export default async function AdminBelegungsplanPage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string | string[];
    date?: string | string[];
    month?: string | string[];
  }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Belegungsplan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monat-, Wochen- oder Tagesansicht. Neu anlegen per Ziehen; bestehende
          Buchungen verschieben oder an den Rändern verlängern/kürzen.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <BoardSection searchParams={params} />
      </Suspense>
    </div>
  );
}
