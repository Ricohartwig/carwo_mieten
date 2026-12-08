"use client";

import {
  submitPurchaseInquiryAction,
  type InquiryActionState,
} from "@/app/dashboard/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import {
  CASHBACK_SLIDER_DEFAULT,
  CASHBACK_SLIDER_MAX,
  CASHBACK_SLIDER_MIN,
  CASHBACK_SLIDER_STEP,
  calculatePurchaseCashback,
  clampCashbackRentalPrice,
} from "@/lib/renter/cashback";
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
import { PhoneCall, ShoppingBag } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

const emptyInquiryState: InquiryActionState = {};

export function CashbackSection({
  vehicle,
  bookingRentalPrice,
  purchaseInquiry,
}: {
  vehicle: Vehicle;
  bookingRentalPrice: number | null;
  purchaseInquiry: Inquiry | null;
}) {
  const showCashbackCalculator =
    vehicle.is_for_sale && vehicle.sale_price != null;

  return (
    <section id="cashback" className="scroll-mt-24 space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        Kaufangebot &amp; Cashback
      </h2>
      {vehicle.is_for_sale ? (
        showCashbackCalculator ? (
          <CashbackPurchaseCard
            vehicle={vehicle}
            bookingRentalPrice={bookingRentalPrice}
            purchaseInquiry={purchaseInquiry}
          />
        ) : (
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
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
              <p className="rounded-2xl bg-carwo-yellow/25 px-3 py-2 text-sm text-carwo-ink">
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
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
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
        <p className="rounded-2xl bg-carwo-yellow/25 px-3 py-2 text-sm text-carwo-ink">
          {vehicle.sale_note}
        </p>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <label
            className="text-sm font-medium text-carwo-ink"
            htmlFor="rental-price-input"
          >
            Mietpreis für die Berechnung
          </label>
          <span className="text-lg font-semibold tabular-nums text-carwo-ink">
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
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-[#FFC947]"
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

      <div className="space-y-3 rounded-2xl border border-carwo-border bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
          <span>Regulärer Abverkaufspreis</span>
          <span className="font-medium tabular-nums text-carwo-ink">
            {formatEuro(salePrice)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-emerald-800">
            abzüglich Ihr persönlicher Miet-Cashback
          </span>
          <span className="font-semibold tabular-nums text-carwo-success">
            −{formatEuro(calculation.effectiveCashback)}
          </span>
        </div>
        <div className="border-t border-carwo-border pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Ihr Kaufpreis nach Vermietung
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-carwo-ink">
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
    <div className="rounded-2xl border border-carwo-border bg-slate-50 px-4 py-3">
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
        <span className="font-medium text-carwo-ink">Nachricht (optional)</span>
        <textarea
          name="message"
          rows={3}
          disabled={disabled}
          placeholder="Kurz dein Anliegen…"
          className="min-h-24 w-full rounded-2xl border border-carwo-border bg-white px-3.5 py-2.5 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35 disabled:opacity-50"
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
        <span className="font-medium text-carwo-ink">Gewünschte Rückrufzeit *</span>
        <select
          name="callback_preferred_time"
          required
          disabled={isPending}
          defaultValue=""
          className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-3.5 text-base text-carwo-ink focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35 disabled:opacity-50"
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
        <p className="rounded-2xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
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
