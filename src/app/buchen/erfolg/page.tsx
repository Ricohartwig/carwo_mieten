import { BookingShell } from "@/components/booking/BookingShell";
import { ContactCard } from "@/components/booking/ContactCard";
import { getPublicRentalSettings } from "@/lib/booking/data";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const settings = await getPublicRentalSettings();
  const nr = Array.isArray(raw.nr) ? String(raw.nr[0] ?? "") : String(raw.nr ?? "");
  const embedRaw = Array.isArray(raw.embed)
    ? String(raw.embed[0] ?? "")
    : String(raw.embed ?? "");
  const embed = embedRaw === "1" || embedRaw === "true";

  return (
    <BookingShell step="daten" embed={embed}>
      <div className="carwo-rise mx-auto max-w-lg text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-carwo-yellow" />
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Anfrage ist raus.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Danke. Wir prüfen Verfügbarkeit und Preise und melden uns unter deiner
          E-Mail.
        </p>
        {nr ? (
          <p className="mt-6 border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white">
            Vorgangsnummer: <span className="tabular-nums">{nr}</span>
          </p>
        ) : null}
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          {settings.payment_note}
        </p>
        <Link
          href={embed ? "/buchen?embed=1" : "/buchen"}
          className="mt-8 inline-flex min-h-12 items-center justify-center bg-carwo-yellow px-6 text-sm font-semibold text-carwo-ink transition hover:brightness-105"
        >
          Weitere Tour planen
        </Link>
      </div>
      <div className="mx-auto mt-10 max-w-lg">
        <ContactCard
          name={settings.contact_name}
          email={settings.contact_email}
        />
      </div>
    </BookingShell>
  );
}
