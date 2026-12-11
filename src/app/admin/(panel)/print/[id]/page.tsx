import { PrintSheet } from "@/components/admin/PrintSheet";
import { PrintToolbar } from "@/components/admin/PrintToolbar";
import { getBooking, listRentalSettings, rentalSettingsMap } from "@/lib/admin/data";
import { rentalRulesFromMap } from "@/lib/admin/rental-rules";
import {
  DEFAULT_ACCESS_LETTER_INTRO,
  textTemplateValue,
} from "@/lib/admin/text-templates";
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

async function PrintContent({
  id,
  justCreated,
  forcedInquiry,
}: {
  id: string;
  justCreated: boolean;
  forcedInquiry: boolean;
}) {
  const [booking, settingsRows] = await Promise.all([
    getBooking(id),
    listRentalSettings(),
  ]);
  if (!booking) notFound();

  const settingsMap = rentalSettingsMap(settingsRows);
  const rules = rentalRulesFromMap(settingsMap);
  const introText = textTemplateValue(
    settingsMap,
    "access_letter_intro",
    DEFAULT_ACCESS_LETTER_INTRO,
  );
  const headerStore = await headers();
  const proto = headerStore.get("x-forwarded-proto") ?? "https";
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const requestOrigin = host ? `${proto}://${host}` : null;
  const appOrigin = resolveAppOrigin(requestOrigin);
  const loginUrl = buildLoginUrl(booking.booking_number, requestOrigin);
  const qrDataUrl = await toQrDataUrl(loginUrl);

  return (
    <div className="space-y-0">
      <PrintToolbar
        bookingId={booking.id}
        justCreated={justCreated}
        forcedInquiry={forcedInquiry}
        shortRentalContactEmail={rules.shortRentalContactEmail}
      />
      <PrintSheet
        booking={booking}
        loginUrl={loginUrl}
        qrDataUrl={qrDataUrl}
        appOrigin={appOrigin}
        introText={introText}
      />
    </div>
  );
}

export default async function PrintBookingPage({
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
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <PrintContent
        id={id}
        justCreated={created === "1"}
        forcedInquiry={forced_inquiry === "1"}
      />
    </Suspense>
  );
}
