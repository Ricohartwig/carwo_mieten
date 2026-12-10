import { RentalSeasonRatesForm } from "@/components/admin/RentalSeasonRatesForm";
import {
  listRentalSeasonRates,
  listRentalSeasonWindows,
  listRentalSeasonYears,
} from "@/lib/admin/data";
import { parseYearParam } from "@/lib/admin/rental-seasons";
import { berlinTodayIsoDate } from "@/lib/utils/format";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Saisonpreise",
};

export const instant = false;

async function RatesSection({ yearParam }: { yearParam?: string }) {
  await connection();
  const currentYear = Number.parseInt(berlinTodayIsoDate().slice(0, 4), 10);
  const year = parseYearParam(yearParam, currentYear);
  const [windows, rates, years] = await Promise.all([
    listRentalSeasonWindows(year),
    listRentalSeasonRates(year),
    listRentalSeasonYears(),
  ]);
  return (
    <RentalSeasonRatesForm
      year={year}
      years={years}
      windows={windows}
      rates={rates}
    />
  );
}

export default async function AdminRentalRatesPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm">
          <Link
            href="/admin/rental"
            className="font-medium text-slate-600 hover:text-slate-900"
          >
            ← Katalog
          </Link>
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Saisonpreise
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Spar-, Vor-, Haupt- und Nachsaison – Fenster und Tagessätze je
          Mietklasse und Jahr.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <RatesSection yearParam={params.year} />
      </Suspense>
    </div>
  );
}
