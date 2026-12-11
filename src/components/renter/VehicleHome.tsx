"use client";

import { CategoryLockedNotice } from "@/components/renter/CategoryLockedNotice";
import { FloorplanLightbox } from "@/components/renter/FloorplanLightbox";
import { FuelTireCard } from "@/components/renter/FuelTireCard";
import { ReferralCard } from "@/components/renter/ReferralCard";
import { useRenterData } from "@/components/renter/RenterDataContext";
import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import {
  isCategoryHeroImageUrl,
  mietklasseFamilyLabel,
  mietklasseLabel,
} from "@/lib/mietklassen";
import { formatCm, formatDateRangeDe, formatKg, formatLiters, todayIsoDate } from "@/lib/utils/format";
import {
  AlertTriangle,
  Caravan,
  ClipboardList,
  Droplets,
  Fuel,
  Scale,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function VehicleHome() {
  const { vehicle, booking, referral, vehicleRevealed, hasHandoverProtocol } =
    useRenterData();
  const [floorplanIndex, setFloorplanIndex] = useState<number | null>(null);
  const floorplans = vehicle.floorplan_urls ?? [];
  const equipment = vehicle.equipment_highlights ?? [];

  const showReferralDuringTrip =
    Boolean(referral) && todayIsoDate() < booking.end_date;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!vehicleRevealed) return;
    if (window.location.hash === "#tank") {
      const el = document.querySelector(window.location.hash);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [vehicleRevealed]);

  if (!vehicleRevealed) {
    return (
      <div className="space-y-5 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-carwo-ink">
            {vehicle.name}
          </h1>
          <p className="mt-1 text-[15px] text-slate-600">
            {mietklasseLabel(vehicle.category)}
          </p>
        </div>

        <CategoryLockedNotice startDate={booking.start_date} />

        <section className="overflow-hidden rounded-2xl border border-carwo-border bg-white">
          <div className="relative aspect-[16/10] bg-carwo-ink">
            {vehicle.main_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.main_image_url}
                alt={vehicle.name}
                className={
                  isCategoryHeroImageUrl(vehicle.main_image_url)
                    ? "h-full w-full object-contain object-center scale-[1.35]"
                    : "h-full w-full object-cover"
                }
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                <Caravan className="h-10 w-10 text-carwo-yellow" />
              </div>
            )}
          </div>
          <div className="space-y-2 p-4">
            <Badge tone="accent">{mietklasseLabel(vehicle.category)}</Badge>
            <p className="text-sm text-slate-600">
              Bauform: {mietklasseFamilyLabel(vehicle.category)}
            </p>
            <p className="text-sm text-slate-600">
              Mietzeitraum:{" "}
              <strong className="text-carwo-ink">
                {formatDateRangeDe(booking.start_date, booking.end_date)}
              </strong>
            </p>
            {vehicle.sleeping_places != null ? (
              <p className="text-sm text-slate-600">
                Typische Schlafplätze der Klasse:{" "}
                <strong className="text-carwo-ink">
                  {vehicle.sleeping_places}
                </strong>
              </p>
            ) : null}
            {vehicle.required_license ? (
              <p className="text-sm text-slate-600">
                Führerschein:{" "}
                <strong className="text-carwo-ink">
                  {vehicle.required_license}
                </strong>
              </p>
            ) : null}
          </div>
        </section>

        <Card>
          <CardTitle>Was du schon nutzen kannst</CardTitle>
          <CardDescription>
            Erklärvideos zur Mietklasse, Kostenübersicht, Service-Tipps und
            Notruf – das konkrete Camper-Profil kommt am Abholtag.
          </CardDescription>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-carwo-ink">
          {vehicle.name}
        </h1>
        <p className="mt-1 text-[15px] text-slate-600">
          {mietklasseLabel(vehicle.category)}
          {vehicle.license_plate ? ` · ${vehicle.license_plate}` : ""}
          {vehicle.internal_number ? ` · ${vehicle.internal_number}` : ""}
        </p>
      </div>

      <Link
        href="/dashboard/vehicle/ferry-card"
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-carwo-ink bg-carwo-ink px-4 text-white"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-carwo-yellow text-carwo-ink">
          <Scale className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Fähr- &amp; Maut-Maßkarte</span>
          <span className="block text-xs text-white/70">
            Große Zahlen zum Vorzeigen – Vollbild
          </span>
        </span>
      </Link>

      {hasHandoverProtocol ? (
        <Link
          href="/dashboard/vehicle/protocol"
          className="flex min-h-14 items-center gap-3 rounded-2xl border border-carwo-border bg-white px-4 text-carwo-ink"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-carwo-ink">
            <ClipboardList className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">
              Übergabeprotokoll
            </span>
            <span className="block text-xs text-slate-500">
              Unterschriebenes Protokoll ansehen oder drucken
            </span>
          </span>
        </Link>
      ) : null}

      <div id="tank" className="scroll-mt-24">
        <FuelTireCard vehicle={vehicle} />
      </div>

      {showReferralDuringTrip && referral ? (
        <ReferralCard referral={referral} variant="compact" />
      ) : null}

      <div className="flex items-start gap-3 rounded-2xl border border-carwo-yellow/60 bg-carwo-yellow/20 p-4 text-sm text-carwo-ink">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-carwo-ink" />
        <p>
          Bitte Maße und Gewicht vor Brücken, Parkhäusern und engen Zufahrten
          prüfen. Angaben ohne Gewähr – bei Unsicherheit CarWo anrufen.
        </p>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Abmessungen &amp; Gewicht
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <MetricTile label="Länge" value={formatCm(vehicle.length_cm)} />
          <MetricTile label="Breite" value={formatCm(vehicle.width_cm)} />
          <MetricTile label="Höhe" value={formatCm(vehicle.height_cm)} />
          <MetricTile label="zGG" value={formatKg(vehicle.max_weight_kg)} />
          <MetricTile label="Nutzlast" value={formatKg(vehicle.payload_kg)} />
          <MetricTile
            label="Schlafplätze"
            value={
              vehicle.sleeping_places != null
                ? String(vehicle.sleeping_places)
                : "–"
            }
          />
          <MetricTile
            label="Gurte"
            value={
              vehicle.seats_with_belt != null
                ? String(vehicle.seats_with_belt)
                : "–"
            }
          />
          <MetricTile
            label="Führerschein"
            value={vehicle.required_license ?? "–"}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Grundrisse
        </h2>
        {floorplans.length === 0 ? (
          <Card>
            <CardTitle>Noch kein Grundriss</CardTitle>
            <CardDescription>
              Sobald Grundrisse im Admin hinterlegt sind, erscheinen sie hier zum
              Zoomen.
            </CardDescription>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {floorplans.map((url, index) => (
              <button
                key={`${url}-${index}`}
                type="button"
                onClick={() => setFloorplanIndex(index)}
                className="overflow-hidden rounded-2xl border border-carwo-border bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Grundriss ${index + 1}`}
                  className="aspect-[4/3] w-full object-cover"
                />
                <span className="block px-3 py-2 text-left text-xs font-semibold text-slate-700">
                  Tippen zum Zoomen
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Tanks &amp; Technik
        </h2>
        <div className="space-y-2">
          <InfoRow
            icon={Droplets}
            label="Frischwasser"
            value={formatLiters(vehicle.fresh_water_l)}
          />
          <InfoRow
            icon={Droplets}
            label="Abwasser"
            value={formatLiters(vehicle.waste_water_l)}
          />
          <InfoRow
            icon={Fuel}
            label="Heizung"
            value={vehicle.heating_type ?? "–"}
          />
          <InfoRow
            icon={Caravan}
            label="Getriebe"
            value={vehicle.transmission ?? "–"}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Ausstattung
        </h2>
        {equipment.length === 0 ? (
          <p className="text-sm text-slate-500">Keine Highlights hinterlegt.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {equipment.map((item) => (
              <Badge key={item} tone="accent">
                {item}
              </Badge>
            ))}
          </div>
        )}
      </section>

      {vehicle.description ? (
        <section>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            Beschreibung
          </h2>
          <p className="text-[15px] leading-relaxed text-slate-700">
            {vehicle.description}
          </p>
        </section>
      ) : null}

      <FloorplanLightbox
        urls={floorplans}
        openIndex={floorplanIndex}
        onClose={() => setFloorplanIndex(null)}
      />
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

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Droplets;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-carwo-border bg-white px-3 py-3">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-carwo-ink">{value}</p>
      </div>
    </div>
  );
}
