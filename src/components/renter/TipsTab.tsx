"use client";

import {
  submitExtensionInquiryAction,
  submitPurchaseInquiryAction,
  type InquiryActionState,
} from "@/app/dashboard/actions";
import { ReferralCard } from "@/components/renter/ReferralCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { RenterDashboardData } from "@/lib/data/renter";
import {
  CASHBACK_SLIDER_DEFAULT,
  CASHBACK_SLIDER_MAX,
  CASHBACK_SLIDER_MIN,
  CASHBACK_SLIDER_STEP,
  calculatePurchaseCashback,
  clampCashbackRentalPrice,
} from "@/lib/renter/cashback";
import { RENTAL_TIPS } from "@/lib/renter/tips";
import { cn } from "@/lib/utils/cn";
import {
  formatDateDe,
  formatEuro,
  inquiryStatusLabel,
  inquiryStatusTone,
  inquiryTypeLabel,
} from "@/lib/utils/format";
import {
  CALLBACK_PREFERRED_TIMES,
  type Inquiry,
  type Vehicle,
} from "@/types/database";
import { CalendarPlus, ChevronDown, PhoneCall, ShoppingBag } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

type Props = {
  data: RenterDashboardData;
};

const emptyInquiryState: InquiryActionState = {};

export function TipsTab({ data }: Props) {
  const { vehicle, booking, inquiries, referral } = data;
  const [openTipId, setOpenTipId] = useState<string | null>(RENTAL_TIPS[0]?.id ?? null);

  const purchaseInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "purchase") ?? null,
    [inquiries],
  );
  const extensionInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "extension") ?? null,
    [inquiries],
  );

  const showCashbackCalculator =
    vehicle.is_for_sale && vehicle.sale_price != null;

  return (
    <div className="space-y-6 pb-4">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Tipps &amp; Kauf
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Praxis-Tipps für deine Reise, Kaufinteresse und Verlängerung – direkt an CarWo.
        </p>
      </div>

      {referral ? (
        <ReferralCard referral={referral} variant="compact" />
      ) : null}

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Vermietungstipps
        </h2>
        <div className="space-y-2">
          {RENTAL_TIPS.map((tip) => {
            const open = openTipId === tip.id;
            return (
              <div
                key={tip.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenTipId(open ? null : tip.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">
                      {tip.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {tip.summary}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-slate-400 transition-transform",
                      open && "rotate-180 text-amber-500",
                    )}
                  />
                </button>
                {open ? (
                  <ul className="space-y-2 border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {tip.points.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Kaufangebot
        </h2>
        {vehicle.is_for_sale ? (
          showCashbackCalculator ? (
            <CashbackPurchaseCard
              vehicle={vehicle}
              bookingRentalPrice={booking.rental_price}
              purchaseInquiry={purchaseInquiry}
            />
          ) : (
            <Card className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <CardTitle>Nach der Miete kaufen?</CardTitle>
                  <CardDescription>
                    {vehicle.name} ist verkäuflich. Der genaue Kaufpreis folgt
                    noch – du kannst trotzdem einen Rückruf anfordern.
                  </CardDescription>
                </div>
              </div>
              {vehicle.sale_note ? (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
                  {vehicle.sale_note}
                </p>
              ) : null}
              {purchaseInquiry ? (
                <InquiryStatusCard inquiry={purchaseInquiry} />
              ) : (
                <PurchaseCallbackForm calculatedCashback={null} />
              )}
            </Card>
          )
        ) : (
          <Card>
            <CardTitle>Aktuell nicht im Verkauf</CardTitle>
            <CardDescription>
              {vehicle.name} ist derzeit nicht als Kaufangebot hinterlegt. Bei
              Interesse melde dich gerne telefonisch bei CarWo.
            </CardDescription>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Mietverlängerung
        </h2>
        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <CalendarPlus className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <CardTitle>Länger bleiben?</CardTitle>
              <CardDescription>
                Aktuelles Mietende: {formatDateDe(booking.end_date)}. Wir prüfen
                Verfügbarkeit und melden uns zurück.
              </CardDescription>
            </div>
          </div>
          {extensionInquiry ? (
            <InquiryStatusCard inquiry={extensionInquiry} />
          ) : (
            <ExtensionForm minDate={nextDayIso(booking.end_date)} />
          )}
        </Card>
      </section>
    </div>
  );
}

function CashbackPurchaseCard({
  vehicle,
  bookingRentalPrice,
  purchaseInquiry,
}: {
  vehicle: Vehicle;
  bookingRentalPrice: number | null;
  purchaseInquiry: Inquiry | null;
}) {
  const salePrice = vehicle.sale_price!;
  const hasBookingPrice =
    bookingRentalPrice != null && Number.isFinite(bookingRentalPrice);
  const initialRental = hasBookingPrice
    ? Math.max(0, bookingRentalPrice)
    : CASHBACK_SLIDER_DEFAULT;
  const [rentalPrice, setRentalPrice] = useState(initialRental);
  const [callbackOpen, setCallbackOpen] = useState(false);

  const cashbackPercentage = vehicle.cashback_percentage ?? 50;
  const calculation = useMemo(
    () =>
      calculatePurchaseCashback({
        rentalPrice,
        cashbackPercentage,
        maxCashbackAmount: vehicle.max_cashback_amount,
        salePrice,
      }),
    [rentalPrice, cashbackPercentage, vehicle.max_cashback_amount, salePrice],
  );

  return (
    <Card className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
          <ShoppingBag className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <CardTitle>Dein Mietpreis-Cashback</CardTitle>
          <CardDescription>
            {vehicle.name} · {cashbackPercentage}&nbsp;% Mietanrechnung
            {vehicle.max_cashback_amount != null
              ? ` (max. ${formatEuro(vehicle.max_cashback_amount)})`
              : ""}
          </CardDescription>
        </div>
      </div>

      {vehicle.sale_note ? (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
          {vehicle.sale_note}
        </p>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <label className="text-sm font-medium text-slate-800" htmlFor="rental-price-input">
            Mietpreis für die Berechnung
          </label>
          <span className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
            {formatEuro(rentalPrice)}
          </span>
        </div>

        {hasBookingPrice ? (
          <Input
            id="rental-price-input"
            type="number"
            min={0}
            step={50}
            value={rentalPrice}
            onChange={(e) => {
              const next = Number.parseFloat(e.target.value);
              setRentalPrice(Number.isFinite(next) ? Math.max(0, next) : 0);
            }}
            hint="Startwert aus deiner Buchung – du kannst den Betrag anpassen."
          />
        ) : (
          <>
            <input
              id="rental-price-input"
              type="range"
              min={CASHBACK_SLIDER_MIN}
              max={CASHBACK_SLIDER_MAX}
              step={CASHBACK_SLIDER_STEP}
              value={clampCashbackRentalPrice(rentalPrice)}
              onChange={(e) =>
                setRentalPrice(clampCashbackRentalPrice(Number(e.target.value)))
              }
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-amber-500"
              aria-valuemin={CASHBACK_SLIDER_MIN}
              aria-valuemax={CASHBACK_SLIDER_MAX}
              aria-valuenow={clampCashbackRentalPrice(rentalPrice)}
              aria-label="Mietpreis simulieren"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>{formatEuro(CASHBACK_SLIDER_MIN)}</span>
              <span>Simulation · 50-€-Schritte</span>
              <span>{formatEuro(CASHBACK_SLIDER_MAX)}</span>
            </div>
          </>
        )}
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
          <span>Regulärer Abverkaufspreis</span>
          <span className="font-medium text-slate-900">{formatEuro(salePrice)}</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-emerald-800">
            abzüglich Ihr persönlicher Miet-Cashback
          </span>
          <span className="font-semibold text-emerald-700">
            −{formatEuro(calculation.effectiveCashback)}
          </span>
        </div>
        <div className="border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Ihr Kaufpreis nach Vermietung
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-3xl font-semibold tracking-tight text-slate-900">
            {formatEuro(calculation.effectivePurchasePrice)}
          </p>
        </div>
      </div>

      {purchaseInquiry ? (
        <InquiryStatusCard inquiry={purchaseInquiry} />
      ) : (
        <>
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => setCallbackOpen(true)}
          >
            <PhoneCall className="h-5 w-5" />
            Jetzt unverbindlichen Rückruf vom Verkaufsteam anfordern
          </Button>

          <Modal
            open={callbackOpen}
            onClose={() => setCallbackOpen(false)}
            title="Rückruf anfordern"
          >
            <PurchaseCallbackForm
              calculatedCashback={calculation.effectiveCashback}
            />
          </Modal>
        </>
      )}
    </Card>
  );
}

function InquiryStatusCard({ inquiry }: { inquiry: Inquiry }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={inquiryStatusTone(inquiry.status)}>
          {inquiryStatusLabel(inquiry.status)}
        </Badge>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          {inquiryTypeLabel(inquiry.inquiry_type)}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-700">
        Anfrage vom {formatDateDe(inquiry.created_at.slice(0, 10))}
        {inquiry.desired_end_date
          ? ` · Wunschende ${formatDateDe(inquiry.desired_end_date)}`
          : ""}
        {inquiry.callback_preferred_time
          ? ` · Rückruf: ${inquiry.callback_preferred_time}`
          : ""}
        {inquiry.calculated_cashback != null
          ? ` · Cashback ${formatEuro(inquiry.calculated_cashback)}`
          : ""}
        . CarWo meldet sich bei dir.
      </p>
    </div>
  );
}

function ContactFields({
  disabled,
  phoneRequired = false,
}: {
  disabled?: boolean;
  phoneRequired?: boolean;
}) {
  return (
    <>
      <Input
        name="customer_phone"
        type="tel"
        label={phoneRequired ? "Telefon *" : "Telefon"}
        placeholder="+49 …"
        autoComplete="tel"
        required={phoneRequired}
        disabled={disabled}
      />
      <Input
        name="customer_email"
        type="email"
        label="E-Mail"
        placeholder="name@beispiel.de"
        autoComplete="email"
        disabled={disabled}
      />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Nachricht (optional)</span>
        <textarea
          name="message"
          rows={3}
          disabled={disabled}
          placeholder="Kurz dein Anliegen…"
          className="min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-50"
        />
      </label>
      {!phoneRequired ? (
        <p className="text-xs text-slate-500">
          Mindestens Telefon oder E-Mail angeben.
        </p>
      ) : null}
    </>
  );
}

function PurchaseCallbackForm({
  calculatedCashback,
}: {
  calculatedCashback: number | null;
}) {
  const [state, formAction, isPending] = useActionState(
    submitPurchaseInquiryAction,
    emptyInquiryState,
  );

  return (
    <form action={formAction} className="space-y-3">
      {calculatedCashback != null ? (
        <input
          type="hidden"
          name="calculated_cashback"
          value={String(calculatedCashback)}
        />
      ) : null}
      <ContactFields disabled={isPending} phoneRequired />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-slate-800">Gewünschte Rückrufzeit *</span>
        <select
          name="callback_preferred_time"
          required
          disabled={isPending}
          defaultValue=""
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-50"
        >
          <option value="" disabled>
            Zeitfenster wählen…
          </option>
          {CALLBACK_PREFERRED_TIMES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          role="status"
        >
          {state.success}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Senden…" : "Rückruf unverbindlich anfordern"}
      </Button>
    </form>
  );
}

function ExtensionForm({ minDate }: { minDate: string }) {
  const [state, formAction, isPending] = useActionState(
    submitExtensionInquiryAction,
    emptyInquiryState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <Input
        name="desired_end_date"
        type="date"
        label="Gewünschtes neues Enddatum"
        required
        min={minDate}
        disabled={isPending}
      />
      <ContactFields disabled={isPending} />
      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          role="status"
        >
          {state.success}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Senden…" : "Verlängerung anfragen"}
      </Button>
    </form>
  );
}

function nextDayIso(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y!, m! - 1, d!);
  date.setDate(date.getDate() + 1);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}
