import { BookingForm } from "@/components/admin/BookingForm";
import type { CustomerPickerValue } from "@/components/admin/CustomerPicker";
import {
  getCustomer,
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

async function NewBookingContent({
  customerId,
}: {
  customerId: string | null;
}) {
  const [vehicles, suggestedBookingNumber, extras, settingsRows, customer] =
    await Promise.all([
      listVehicles(),
      suggestNextBookingNumber(),
      listRentalExtrasForBookingForm(),
      listRentalSettings(),
      customerId ? getCustomer(customerId) : Promise.resolve(null),
    ]);
  const settingsMap = rentalSettingsMap(settingsRows);
  const timeSettings = rentalTimeSettingsFromMap(settingsMap);
  const paymentSettings = paymentSettingsFromMap(settingsMap);
  const rentalRules = rentalRulesFromMap(settingsMap);

  const initialCustomer: CustomerPickerValue | null = customer
    ? {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        street: customer.street,
        house_number: customer.house_number,
        postal_code: customer.postal_code,
        city: customer.city,
      }
    : null;

  return (
    <BookingForm
      vehicles={vehicles}
      suggestedBookingNumber={suggestedBookingNumber}
      extras={extras}
      timeSettings={timeSettings}
      paymentSettings={paymentSettings}
      rentalRules={rentalRules}
      initialCustomer={initialCustomer}
    />
  );
}

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const customerRaw = Array.isArray(raw.customer)
    ? String(raw.customer[0] ?? "")
    : String(raw.customer ?? "");
  const customerId = customerRaw.trim() || null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Zurück zu Buchungen
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Neue Vermietung anlegen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Mieter aus dem CMS wählen oder neu anlegen – Freischaltcode wird
          automatisch erzeugt.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <NewBookingContent customerId={customerId} />
      </Suspense>
    </div>
  );
}
