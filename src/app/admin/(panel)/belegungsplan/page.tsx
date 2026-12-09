import { OccupancyBoard } from "@/components/admin/OccupancyBoard";
import {
  getOccupancyPlanData,
  suggestNextBookingNumber,
} from "@/lib/admin/data";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Belegungsplan",
};

export const instant = false;

function parseMonthParam(raw: string | string[] | undefined): {
  year: number;
  monthIndex: number;
} {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const today = berlinTodayIsoDate();
  const [ty, tm] = today.split("-").map(Number);
  if (!value || !/^\d{4}-\d{2}$/.test(value)) {
    return { year: ty!, monthIndex: tm! - 1 };
  }
  const [y, m] = value.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) {
    return { year: ty!, monthIndex: tm! - 1 };
  }
  return { year: y, monthIndex: m - 1 };
}

async function BoardSection({
  year,
  monthIndex,
}: {
  year: number;
  monthIndex: number;
}) {
  const rangeStart = `${year}-${String(monthIndex + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const rangeEnd = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const [{ vehicles, bookings }, suggestedBookingNumber] = await Promise.all([
    getOccupancyPlanData({ rangeStart, rangeEnd }),
    suggestNextBookingNumber(year),
  ]);

  return (
    <OccupancyBoard
      year={year}
      monthIndex={monthIndex}
      vehicles={vehicles}
      bookings={bookings}
      suggestedBookingNumber={suggestedBookingNumber}
    />
  );
}

export default async function AdminBelegungsplanPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  const params = await searchParams;
  const { year, monthIndex } = parseMonthParam(params.month);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Belegungsplan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Fahrzeuge × Tage. Neu anlegen per Ziehen auf freien Tagen; bestehende
          Buchungen verschieben, auf anderes Fahrzeug ziehen oder an den Rändern
          verlängern/kürzen.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <BoardSection year={year} monthIndex={monthIndex} />
      </Suspense>
    </div>
  );
}
