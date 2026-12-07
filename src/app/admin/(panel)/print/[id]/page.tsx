import { PrintSheet } from "@/components/admin/PrintSheet";
import { PrintToolbar } from "@/components/admin/PrintToolbar";
import { getBooking } from "@/lib/admin/data";
import { buildLoginUrl, resolveAppOrigin } from "@/lib/utils/app-url";
import { toQrDataUrl } from "@/lib/utils/qr";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Zugangsblatt drucken",
};

export const instant = false;

async function PrintContent({ id }: { id: string }) {
  const booking = await getBooking(id);
  if (!booking) notFound();

  const headerStore = await headers();
  const proto = headerStore.get("x-forwarded-proto") ?? "https";
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const requestOrigin = host ? `${proto}://${host}` : null;
  const appOrigin = resolveAppOrigin(requestOrigin);
  const loginUrl = buildLoginUrl(booking.booking_number, requestOrigin);
  const qrDataUrl = await toQrDataUrl(loginUrl);

  return (
    <div className="space-y-0">
      <PrintToolbar bookingId={booking.id} />
      <PrintSheet
        booking={booking}
        loginUrl={loginUrl}
        qrDataUrl={qrDataUrl}
        appOrigin={appOrigin}
      />
    </div>
  );
}

export default async function PrintBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <PrintContent id={id} />
    </Suspense>
  );
}
