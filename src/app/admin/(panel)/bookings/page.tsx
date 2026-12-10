import { BookingList } from "@/components/admin/BookingList";
import { BookingsSubNav } from "@/components/admin/BookingsSubNav";
import { paymentSettingsFromMap } from "@/lib/admin/booking-payments";
import {
  listBookings,
  listRentalSettings,
  rentalSettingsMap,
} from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Buchungsübersicht",
};

export const instant = false;

async function BookingsOverview() {
  const [bookings, settingsRows] = await Promise.all([
    listBookings(),
    listRentalSettings(),
  ]);
  const paymentSettings = paymentSettingsFromMap(
    rentalSettingsMap(settingsRows),
  );
  return (
    <BookingList bookings={bookings} paymentSettings={paymentSettings} />
  );
}

export default function AdminBookingsOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Buchungsübersicht
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Alle Vermietungen mit Suche, Sortierung und Filtern.
        </p>
      </div>

      <BookingsSubNav />

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <BookingsOverview />
      </Suspense>
    </div>
  );
}
