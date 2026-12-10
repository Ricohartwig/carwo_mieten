import { ProtocolWorkbench } from "@/components/admin/protocol/ProtocolWorkbench";
import { getBooking } from "@/lib/admin/data";
import { requireAdminSession } from "@/lib/auth/require-admin";
import { getOrCreateProtocolForBooking } from "@/lib/handover/data";
import { listOpenVehicleDamages } from "@/lib/handover/open-damages";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Übergabe-/Rücknahmeprotokoll",
};

export const instant = false;

async function ProtocolContent({ bookingId }: { bookingId: string }) {
  const [actor, booking, bundle] = await Promise.all([
    requireAdminSession(),
    getBooking(bookingId),
    getOrCreateProtocolForBooking(bookingId),
  ]);
  if (!booking || !bundle) notFound();

  const openDamages = await listOpenVehicleDamages(
    booking.vehicle_id ?? bundle.protocol.vehicle_id,
  );

  return (
    <ProtocolWorkbench
      booking={booking}
      protocol={bundle.protocol}
      markers={bundle.markers}
      openDamages={openDamages}
      actorEmail={actor.email}
    />
  );
}

export default async function ProtocolPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return (
    <div className="space-y-4">
      <Link
        href={`/admin/bookings/${bookingId}`}
        className="text-sm font-medium text-slate-600 underline-offset-4 hover:underline"
      >
        ← Zurück zur Buchung
      </Link>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <ProtocolContent bookingId={bookingId} />
      </Suspense>
    </div>
  );
}
