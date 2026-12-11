import type { VoucherWithRelations } from "@/lib/admin/data";
import { formatDateDe, formatEuro } from "@/lib/utils/format";
import { VOUCHER_KINDS } from "@/types/database";

type Props = {
  voucher: VoucherWithRelations;
};

/** Eine A4-Seite – druckfertig für Kunden-Gutschein. */
export function VoucherPrintSheet({ voucher }: Props) {
  const kindLabel =
    VOUCHER_KINDS.find((item) => item.value === voucher.kind)?.label ??
    voucher.kind;
  const validLabel = voucher.valid_until
    ? formatDateDe(voucher.valid_until)
    : "unbegrenzt";

  return (
    <article className="mx-auto flex min-h-[277mm] max-w-[210mm] flex-col bg-white p-0 shadow-sm print:max-w-none print:shadow-none">
      <div className="flex flex-1 flex-col border-[3px] border-slate-900">
        <header className="flex items-center justify-between gap-4 bg-slate-900 px-8 py-5 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/carwo-logo-weiss.png"
            alt="CarWo"
            className="h-10 w-auto"
          />
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.18em] text-white/70">
              Gutschein
            </p>
            <p className="mt-1 text-sm font-semibold text-amber-300">
              {kindLabel}
            </p>
          </div>
        </header>

        <div className="flex flex-1 flex-col px-8 py-8">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-slate-500">
            Für
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-syne)] text-4xl font-extrabold tracking-tight text-slate-900">
            {voucher.recipient_name}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-700">
            {voucher.message?.trim() ||
              "Vielen Dank – mit diesem Gutschein freuen wir uns auf deine nächste Tour mit CarWo Dresden."}
          </p>

          <div className="mt-10 rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-slate-50 px-6 py-7 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
              {voucher.title}
            </p>
            <p className="mt-3 font-[family-name:var(--font-syne)] text-5xl font-extrabold tracking-tight text-slate-900">
              {formatEuro(voucher.amount_eur)}
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.18em] text-slate-500">
              Code
            </p>
            <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-[0.08em] text-slate-900">
              {voucher.code}
            </p>
            <p className="mt-4 text-sm text-slate-600">
              Gültig bis <strong>{validLabel}</strong>
            </p>
          </div>

          <div className="mt-10 grid gap-6 text-sm text-slate-700 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Einlösung
              </p>
              <p className="mt-1 leading-relaxed">
                Bei der Buchung oder vor Ort unter Angabe des Codes. Nicht mit
                anderen Aktionen kombinierbar, sofern nicht anders vereinbart.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Kontakt
              </p>
              <p className="mt-1 leading-relaxed">
                CarWo Dresden
                <br />
                Am Galgenberg 46, 01257 Dresden
                <br />
                carwo.de
              </p>
            </div>
          </div>

          {voucher.referrals ? (
            <p className="mt-8 text-xs text-slate-500">
              Empfehlungs-Code: {voucher.referrals.referral_code}
            </p>
          ) : null}
        </div>

        <footer className="mt-auto flex items-center justify-between border-t border-slate-200 px-8 py-4 text-xs text-slate-500">
          <span>Ausgestellt am {formatDateDe(voucher.created_at)}</span>
          <span>Status: {voucher.status}</span>
        </footer>
      </div>
    </article>
  );
}
