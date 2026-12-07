import { BookingForm } from "@/components/admin/BookingForm";
import { getBooking, listVehicles } from "@/lib/admin/data";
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
}: {
  id: string;
  created: boolean;
}) {
  const [booking, vehicles] = await Promise.all([getBooking(id), listVehicles()]);
  if (!booking) notFound();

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
          {created ? "Vermietung angelegt" : booking.booking_number}
        </h1>
        {!created ? (
          <p className="mt-1 text-sm text-slate-600">
            {booking.customer_name} · Vermietung bearbeiten
          </p>
        ) : null}
      </div>
      <BookingForm
        booking={booking}
        vehicles={vehicles}
        showCreatedSuccess={created}
      />
    </div>
  );
}

export default async function EditBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <EditBookingContent id={id} created={created === "1"} />
    </Suspense>
  );
}
