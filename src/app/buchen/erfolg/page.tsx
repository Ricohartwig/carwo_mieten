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
      <div className="mx-auto max-w-lg carwo-rise rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm shadow-slate-900/5">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-carwo-ink">
          Anfrage gesendet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Vielen Dank. Wir prüfen Verfügbarkeit und Preise und melden uns unter
          Ihrer E-Mail.
        </p>
        {nr ? (
          <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-carwo-ink">
            Vorgangsnummer: <span className="tabular-nums">{nr}</span>
          </p>
        ) : null}
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          {settings.payment_note}
        </p>
        <Link
          href={embed ? "/buchen?embed=1" : "/buchen"}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-carwo-ink px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Weitere Suche
        </Link>
      </div>
      <div className="mx-auto mt-6 max-w-lg">
        <ContactCard
          name={settings.contact_name}
          email={settings.contact_email}
        />
      </div>
    </BookingShell>
  );
}
