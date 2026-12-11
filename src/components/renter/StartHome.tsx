"use client";

import { BookingStatusTimeline } from "@/components/booking/BookingStatusTimeline";
import { BookingCostsCard } from "@/components/renter/BookingCostsCard";
import { CategoryLockedNotice } from "@/components/renter/CategoryLockedNotice";
import { FuelTireCard, hasFuelTireData } from "@/components/renter/FuelTireCard";
import { LoyaltyOfferCard } from "@/components/renter/LoyaltyOfferCard";
import { PushOptInBanner } from "@/components/renter/PushOptInBanner";
import {
  isTripEndedForAbschluss,
  TripAbschlussScreen,
} from "@/components/renter/TripAbschlussScreen";
import { useRenterData } from "@/components/renter/RenterDataContext";
import { Badge } from "@/components/ui/Badge";
import { isCategoryHeroImageUrl, mietklasseLabel } from "@/lib/mietklassen";
import { cn } from "@/lib/utils/cn";
import { formatCm, formatDateDe, formatKg } from "@/lib/utils/format";
import {
  Caravan,
  Fuel,
  Scale,
  Video,
  Wrench,
} from "lucide-react";
import Link from "next/link";

export function StartHome() {
  const {
    booking,
    vehicle,
    vehicleRevealed,
    videos,
    loyaltyOffer,
    extras,
    depositEur,
    depositPaid,
    handoverSignedAt,
  } = useRenterData();
  const tripEnded = isTripEndedForAbschluss({
    endDate: booking.end_date,
    returnedAt: booking.returned_at,
  });
  const showFuel = vehicleRevealed && hasFuelTireData(vehicle);

  return (
    <div className="carwo-rise space-y-5 pb-4">
      {loyaltyOffer ? <LoyaltyOfferCard offer={loyaltyOffer} /> : null}
      <PushOptInBanner />
      {tripEnded ? <TripAbschlussScreen /> : null}

      <BookingStatusTimeline
        variant="renter"
        input={{
          bookingStatus: booking.booking_status,
          createdAt: booking.created_at,
          signedAt: booking.signed_at,
          downPaymentPaidAt: booking.down_payment_paid_at,
          balancePaidAt: booking.balance_paid_at,
          depositPaidAt: booking.deposit_paid_at,
          startDate: booking.start_date,
          endDate: booking.end_date,
          returnedAt: booking.returned_at,
          handoverSignedAt,
        }}
      />

      <BookingCostsCard
        extras={extras}
        depositEur={depositEur}
        depositPaid={depositPaid}
        rentalPrice={booking.rental_price}
      />

      {!vehicleRevealed ? (
        <CategoryLockedNotice startDate={booking.start_date} compact />
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-carwo-border bg-white">
        <div className="relative aspect-[16/10] bg-carwo-ink">
          {vehicle.main_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.main_image_url}
              alt={vehicle.name}
              className={
                isCategoryHeroImageUrl(vehicle.main_image_url)
                  ? "h-full w-full object-contain object-center p-[5%] pb-[10%]"
                  : "h-full w-full object-cover"
              }
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-carwo-ink via-slate-800 to-carwo-ink text-slate-300">
              <Caravan className="h-10 w-10 text-carwo-yellow" />
              <span className="text-sm">
                {vehicleRevealed ? "Fahrzeugfoto folgt" : "Kategoriebild"}
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-carwo-ink/90 to-transparent p-4 pt-14">
            <Badge tone="accent">{mietklasseLabel(vehicle.category)}</Badge>
            <h1 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-white">
              {vehicle.name}
            </h1>
            {!vehicleRevealed ? (
              <p className="mt-1 text-xs text-white/75">
                Abholung {formatDateDe(booking.start_date)} · konkretes Fahrzeug
                folgt
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {vehicleRevealed ? (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            Maße auf einen Blick
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <MetricTile label="Länge" value={formatCm(vehicle.length_cm)} />
            <MetricTile label="Breite" value={formatCm(vehicle.width_cm)} />
            <MetricTile label="Höhe" value={formatCm(vehicle.height_cm)} />
            <MetricTile label="zGG" value={formatKg(vehicle.max_weight_kg)} />
          </div>
        </section>
      ) : null}

      {showFuel ? <FuelTireCard vehicle={vehicle} compact /> : null}

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Direkt öffnen
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <QuickLink
            href="/dashboard/videos"
            icon={Video}
            title="Videos"
            subtitle={
              vehicleRevealed
                ? `${videos.length} Erklärvideos`
                : "Kategorie & Tipps"
            }
          />
          <QuickLink
            href="/dashboard/vehicle"
            icon={Caravan}
            title="Mein Camper"
            subtitle={
              vehicleRevealed ? "Maße & Technik" : "Mietklasse & Infos"
            }
          />
          {vehicleRevealed ? (
            <>
              <QuickLink
                href="/dashboard/vehicle/ferry-card"
                icon={Scale}
                title="Maßkarte"
                subtitle="Fähre & Maut"
              />
              <QuickLink
                href={showFuel ? "/dashboard/vehicle#tank" : "/dashboard/service"}
                icon={showFuel ? Fuel : Wrench}
                title={showFuel ? "Tank & Reifen" : "Service"}
                subtitle={
                  showFuel ? "Spickzettel Zapfsäule" : "Hilfe & Werkstatt"
                }
              />
            </>
          ) : (
            <QuickLink
              href="/dashboard/service"
              icon={Wrench}
              title="Service"
              subtitle="Hilfe & Angebote"
            />
          )}
          <QuickLink
            href="/dashboard/service?tab=sos"
            icon={Wrench}
            title="Notruf"
            subtitle="SOS & Standort"
          />
        </div>
      </section>
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-carwo-border bg-white px-3 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-base font-semibold tabular-nums text-carwo-ink">
        {value}
      </p>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  subtitle,
}: {
  href: string;
  icon: typeof Video;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-2xl border border-carwo-border bg-white px-3 py-3 transition-colors hover:border-carwo-yellow",
      )}
    >
      <Icon className="h-5 w-5 text-carwo-yellow" />
      <p className="mt-2 text-sm font-semibold text-carwo-ink">{title}</p>
      <p className="text-xs text-slate-500">{subtitle}</p>
    </Link>
  );
}
