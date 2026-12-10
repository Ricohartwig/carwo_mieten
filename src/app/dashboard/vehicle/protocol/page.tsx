import { ProtocolPrintButton } from "@/components/handover/ProtocolPrintButton";
import { ProtocolPrintSheet } from "@/components/handover/ProtocolPrintSheet";
import { requireRenterSession } from "@/lib/auth/require-renter";
import { getSignedProtocolForRenter } from "@/lib/handover/data";
import { isVehicleRevealedToRenter } from "@/lib/renter/vehicle-reveal";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Übergabeprotokoll",
};

export const instant = false;

async function ProtocolContent() {
  let session;
  try {
    session = await requireRenterSession();
  } catch {
    redirect("/login");
  }

  const supabase = createAdminClient();
  const { data: booking, error } = await supabase
    .from("bookings")
    .select(
      "id, booking_number, customer_name, start_date, end_date, vehicle_id, vehicles(id, name, license_plate)",
    )
    .eq("id", session.bookingId)
    .maybeSingle();

  if (error || !booking) {
    if (error) console.error("renter protocol booking", error.message);
    notFound();
  }

  if (!isVehicleRevealedToRenter(String(booking.start_date))) {
    redirect("/dashboard/vehicle");
  }

  const bundle = await getSignedProtocolForRenter(String(booking.id));
  if (!bundle) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/vehicle"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:underline print:hidden"
        >
          ← Zurück zu Mein Camper
        </Link>
        <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          Das Übergabeprotokoll erscheint hier, sobald die Übergabe bei CarWo
          unterschrieben wurde.
        </p>
      </div>
    );
  }

  const vehicleRaw = booking.vehicles as
    | { id: string; name: string; license_plate: string | null }
    | { id: string; name: string; license_plate: string | null }[]
    | null;
  const vehicle = Array.isArray(vehicleRaw)
    ? (vehicleRaw[0] ?? null)
    : vehicleRaw;

  return (
    <div className="mx-auto w-full max-w-[210mm] space-y-3 print:max-w-none">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href="/dashboard/vehicle"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:underline"
        >
          ← Zurück zu Mein Camper
        </Link>
        <ProtocolPrintButton />
      </div>
      <ProtocolPrintSheet
        booking={{
          booking_number: String(booking.booking_number),
          customer_name: String(booking.customer_name),
          start_date: String(booking.start_date),
          end_date: String(booking.end_date),
          vehicles: vehicle
            ? {
                name: vehicle.name,
                license_plate: vehicle.license_plate,
              }
            : null,
        }}
        protocol={bundle.protocol}
        markers={bundle.markers}
      />
    </div>
  );
}

export default function RenterProtocolPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <ProtocolContent />
    </Suspense>
  );
}
