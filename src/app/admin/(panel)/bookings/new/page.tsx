import { BookingForm } from "@/components/admin/BookingForm";
import {
  listRentalExtrasForBookingForm,
  listRentalSettings,
  listVehicles,
  rentalSettingsMap,
  suggestNextBookingNumber,
} from "@/lib/admin/data";
import { paymentSettingsFromMap } from "@/lib/admin/booking-payments";
import { rentalRulesFromMap } from "@/lib/admin/rental-rules";
import { rentalTimeSettingsFromMap } from "@/lib/admin/rental-times";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Neue Vermietung",
};

export const instant = false;

async function NewBookingContent() {
  const [vehicles, suggestedBookingNumber, extras, settingsRows] =
    await Promise.all([
      listVehicles(),
      suggestNextBookingNumber(),
      listRentalExtrasForBookingForm(),
      listRentalSettings(),
    ]);
  const settingsMap = rentalSettingsMap(settingsRows);
  const timeSettings = rentalTimeSettingsFromMap(settingsMap);
  const paymentSettings = paymentSettingsFromMap(settingsMap);
  const rentalRules = rentalRulesFromMap(settingsMap);

  return (
    <BookingForm
      vehicles={vehicles}
      suggestedBookingNumber={suggestedBookingNumber}
      extras={extras}
      timeSettings={timeSettings}
      paymentSettings={paymentSettings}
      rentalRules={rentalRules}
    />
  );
}

export default function NewBookingPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Zurück zu Vermietungen
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Neue Vermietung anlegen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Mieter, Fahrzeug und Zeitraum festlegen – Freischaltcode wird automatisch erzeugt.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <NewBookingContent />
      </Suspense>
    </div>
  );
}
