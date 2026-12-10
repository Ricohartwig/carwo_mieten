import { AdminPrintToolbar } from "@/components/admin/AdminPrintToolbar";
import { ProtocolPrintSheet } from "@/components/handover/ProtocolPrintSheet";
import { getBooking } from "@/lib/admin/data";
import { getOrCreateProtocolForBooking } from "@/lib/handover/data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Protokoll drucken",
};

export const instant = false;

async function PrintContent({ bookingId }: { bookingId: string }) {
  const [booking, bundle] = await Promise.all([
    getBooking(bookingId),
    getOrCreateProtocolForBooking(bookingId),
  ]);
  if (!booking || !bundle) notFound();

  return (
    <ProtocolPrintSheet
      booking={booking}
      protocol={bundle.protocol}
      markers={bundle.markers}
    />
  );
}

export default async function ProtocolPrintPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  return (
    <div>
      <AdminPrintToolbar
        title="Protokoll drucken (1× A4)"
        backHref={`/admin/protocols/${bookingId}`}
        backLabel="Zurück zum Protokoll"
      />
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <PrintContent bookingId={bookingId} />
      </Suspense>
    </div>
  );
}
