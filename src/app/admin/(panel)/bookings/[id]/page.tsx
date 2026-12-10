import { BookingForm } from "@/components/admin/BookingForm";
import type { CustomerPickerValue } from "@/components/admin/CustomerPicker";
import { ReturnHandoverPanel } from "@/components/admin/ReturnHandoverPanel";
import { BookingStatusTimeline } from "@/components/booking/BookingStatusTimeline";
import {
  getBooking,
  getCustomer,
  listBookingExtras,
  listDamageReports,
  listRentalExtrasForBookingForm,
  listRentalSettings,
  listVehicles,
  rentalSettingsMap,
} from "@/lib/admin/data";
import { paymentSettingsFromMap } from "@/lib/admin/booking-payments";
import { rentalRulesFromMap } from "@/lib/admin/rental-rules";
import { rentalTimeSettingsFromMap } from "@/lib/admin/rental-times";
import { getProtocolByBookingId } from "@/lib/handover/data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Vermietung bearbeiten",
};

export const instant = false;

async function EditBookingContent({
  id,
  created,
  forcedInquiry,
}: {
  id: string;
  created: boolean;
  forcedInquiry: boolean;
}) {
  const [booking, vehicles, allDamages, bookingExtras, settingsRows, protocol] =
    await Promise.all([
      getBooking(id),
      listVehicles(),
      listDamageReports(),
      listBookingExtras(id),
      listRentalSettings(),
      getProtocolByBookingId(id),
    ]);
  if (!booking) notFound();

  const linkedCustomer = booking.customer_id
    ? await getCustomer(booking.customer_id)
    : null;
  const initialCustomer: CustomerPickerValue | null = linkedCustomer
    ? {
        id: linkedCustomer.id,
        name: linkedCustomer.name,
        email: linkedCustomer.email,
        phone: linkedCustomer.phone,
        street: linkedCustomer.street,
        house_number: linkedCustomer.house_number,
        postal_code: linkedCustomer.postal_code,
        city: linkedCustomer.city,
      }
    : null;

  const selectedExtraIds = bookingExtras.map((row) => row.extra_id);
  const extras = await listRentalExtrasForBookingForm(selectedExtraIds);
  const settingsMap = rentalSettingsMap(settingsRows);
  const timeSettings = rentalTimeSettingsFromMap(settingsMap);
  const paymentSettings = paymentSettingsFromMap(settingsMap);
  const rentalRules = rentalRulesFromMap(settingsMap);
  const bookingDamages = allDamages.filter((d) => d.booking_id === id);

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
          {created ? "Vermietung angelegt" : booking.booking_number}
        </h1>
        {!created ? (
          <p className="mt-1 text-sm text-slate-600">
            {booking.customer_name} · Vermietung bearbeiten
          </p>
        ) : null}
      </div>
      <BookingStatusTimeline
        variant="admin"
        input={{
          bookingStatus: booking.booking_status,
          createdAt: booking.created_at,
          signedAt: booking.signed_at,
          downPaymentPaidAt: booking.down_payment_paid_at,
          balancePaidAt: booking.balance_paid_at,
          depositPaidAt: booking.deposit_paid_at,
          startDate: booking.start_date,
          endDate: booking.end_date,
          returnedAt: booking.returned_at,
          handoverSignedAt: protocol?.protocol.handover_signed_at ?? null,
        }}
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="font-semibold text-slate-900">
          Übergabe-/Rücknahmeprotokoll
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Digitales Protokoll mit Skizze, Fotos, Checkliste und Unterschriften.
        </p>
        <Link
          href={`/admin/protocols/${booking.id}`}
          className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white"
        >
          Protokoll öffnen
        </Link>
      </div>
      <ReturnHandoverPanel
        bookingId={booking.id}
        vehicleId={booking.vehicle_id}
        returnedAt={booking.returned_at}
        damages={bookingDamages}
      />
      <BookingForm
        booking={booking}
        vehicles={vehicles}
        initialCustomer={initialCustomer}
        showCreatedSuccess={created}
        showForcedInquiryNotice={forcedInquiry}
        extras={extras}
        selectedExtraIds={selectedExtraIds}
        timeSettings={timeSettings}
        paymentSettings={paymentSettings}
        rentalRules={rentalRules}
      />
    </div>
  );
}

export default async function EditBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; forced_inquiry?: string }>;
}) {
  const { id } = await params;
  const { created, forced_inquiry } = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <EditBookingContent
        id={id}
        created={created === "1"}
        forcedInquiry={forced_inquiry === "1"}
      />
    </Suspense>
  );
}
