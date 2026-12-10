"use client";

import { Button } from "@/components/ui/Button";
import { Printer } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

type Props = {
  bookingId: string;
  justCreated?: boolean;
  forcedInquiry?: boolean;
  shortRentalContactEmail?: string;
};

export function PrintToolbar({
  bookingId,
  justCreated = false,
  forcedInquiry = false,
  shortRentalContactEmail = "miet@carwo.de",
}: Props) {
  useEffect(() => {
    if (!justCreated) return;
    // Kurz warten, bis Blatt gerendert ist – dann Druckdialog für Übergabe.
    const timer = window.setTimeout(() => {
      window.print();
    }, 400);
    return () => window.clearTimeout(timer);
  }, [justCreated]);

  return (
    <div className="print:hidden mb-6 space-y-3">
      {justCreated ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="font-semibold text-emerald-950">
            Vermietung angelegt – Zugangsblatt bereit
          </p>
          <p className="mt-1 text-sm text-emerald-900/80">
            Druckdialog öffnet sich automatisch. Das Blatt kannst du dem Kunden
            mit dem Mietvertrag mitgeben.
          </p>
          {forcedInquiry ? (
            <p className="mt-2 text-sm text-amber-950">
              Wegen Mindestmietdauer/Vorlauf als Anfrage gespeichert – Hinweis an{" "}
              <a
                className="font-semibold underline-offset-2 hover:underline"
                href={`mailto:${shortRentalContactEmail}`}
              >
                {shortRentalContactEmail}
              </a>
              .
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <p className="font-semibold text-slate-900">Zugangsblatt drucken</p>
          <p className="text-sm text-slate-600">
            A4 empfohlen. Sidebar und diese Leiste erscheinen nicht auf dem
            Ausdruck.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/bookings/${bookingId}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            Zurück zur Buchung
          </Link>
          <Button type="button" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Drucken
          </Button>
        </div>
      </div>
    </div>
  );
}
