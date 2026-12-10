"use client";

import {
  submitExtensionInquiryAction,
  type InquiryActionState,
} from "@/app/dashboard/actions";
import { CashbackSection } from "@/components/renter/CashbackSection";
import { DamageReportPanel } from "@/components/renter/DamageReportPanel";
import { ReviewRouterCard } from "@/components/renter/ReviewRouterCard";
import { useRenterData } from "@/components/renter/RenterDataContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  CHECKLISTS,
  checklistStorageKey,
  emptyChecklistState,
  itemsForCategory,
  parseChecklistState,
  type ChecklistId,
  type ChecklistStorageState,
} from "@/lib/renter/checklists";
import {
  DEFAULT_EUROPE_COUNTRY_CODE,
  EUROPE_EMERGENCY_COUNTRIES,
  EUROPE_EMERGENCY_STORAGE_KEY,
  emergencyCallLabel,
  emergencyTelHref,
  getEuropeEmergencyCountry,
  parseStoredEuropeCountryCode,
} from "@/lib/renter/europe-emergency";
import {
  appleMapsDirectionsUrl,
  CARWO_ADDRESS,
  formatCoords,
  getCarwoPhone,
  googleMapsDirectionsUrl,
  googleMapsSearchNearUrl,
  mapsPinUrl,
  normalizePhoneForLinks,
  SERVICE_FAQS,
  whatsappShareUrl,
} from "@/lib/renter/service";
import { RENTAL_TIPS } from "@/lib/renter/tips";
import { cn } from "@/lib/utils/cn";
import {
  formatDateDe,
  inquiryStatusLabel,
  inquiryStatusTone,
  inquiryTypeLabel,
} from "@/lib/utils/format";
import type { Inquiry, ReviewFeedback, VehicleCategory } from "@/types/database";
import {
  CalendarPlus,
  Camera,
  CheckSquare,
  ChevronDown,
  ClipboardList,
  Copy,
  Fuel,
  LifeBuoy,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  PhoneCall,
  RefreshCcw,
  ShoppingBag,
  Trash2,
  Wrench,
} from "lucide-react";
import { useActionState, useEffect, useMemo, useState } from "react";

type AreaId = "hilfe" | "werkstatt" | "angebote";
type HilfeSegmentId = "checklists" | "sos" | "return";

const AREAS: Array<{ id: AreaId; label: string; icon: typeof Wrench }> = [
  { id: "hilfe", label: "Hilfe", icon: LifeBuoy },
  { id: "werkstatt", label: "Werkstatt", icon: Wrench },
  { id: "angebote", label: "Angebote", icon: ShoppingBag },
];

const HILFE_SEGMENTS: Array<{
  id: HilfeSegmentId;
  label: string;
  icon: typeof ClipboardList;
}> = [
  { id: "checklists", label: "Checklisten", icon: ClipboardList },
  { id: "sos", label: "Notruf", icon: LifeBuoy },
  { id: "return", label: "Rückgabe", icon: MapPin },
];

function resolveArea(raw?: string | null): AreaId {
  if (raw === "werkstatt" || raw === "schaden" || raw === "damage") {
    return "werkstatt";
  }
  if (
    raw === "angebote" ||
    raw === "offers" ||
    raw === "cashback" ||
    raw === "extension" ||
    raw === "tips"
  ) {
    return "angebote";
  }
  return "hilfe";
}

function resolveHilfeSegment(raw?: string | null): HilfeSegmentId {
  if (raw === "sos" || raw === "emergency") return "sos";
  if (raw === "return" || raw === "dresden") return "return";
  return "checklists";
}

type Props = {
  bookingNumber: string;
  category: VehicleCategory;
  initialTab?: string | null;
  review: ReviewFeedback | null;
};

export function ServiceTab({
  bookingNumber,
  category,
  initialTab,
  review,
}: Props) {
  const {
    vehicle,
    booking,
    inquiries,
    damageReports,
    vehicleRevealed,
    canReportTripDamage,
  } = useRenterData();
  const [area, setArea] = useState<AreaId>(() => resolveArea(initialTab));
  const [hilfeSegment, setHilfeSegment] = useState<HilfeSegmentId>(() =>
    resolveHilfeSegment(initialTab),
  );

  const purchaseInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "purchase") ?? null,
    [inquiries],
  );
  const extensionInquiry = useMemo(
    () => inquiries.find((item) => item.inquiry_type === "extension") ?? null,
    [inquiries],
  );

  const setServiceTab = (nextArea: AreaId, nextHilfe?: HilfeSegmentId) => {
    setArea(nextArea);
    if (nextHilfe) setHilfeSegment(nextHilfe);
    const url = new URL(window.location.href);
    const tabValue =
      nextArea === "hilfe" ? (nextHilfe ?? hilfeSegment) : nextArea;
    url.searchParams.set("tab", tabValue);
    window.history.replaceState({}, "", url.toString());
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-carwo-ink">
          Service
        </h1>
        <p className="mt-1 text-[15px] text-slate-600">
          Hilfe unterwegs, Werkstatt bei Schaden und Angebote für danach.
        </p>
      </div>

      <ReviewRouterCard existingReview={review} variant="compact" />

      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-carwo-border bg-slate-100/80 p-1">
        {AREAS.map((item) => {
          const Icon = item.icon;
          const active = area === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setServiceTab(item.id)}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors",
                active
                  ? "bg-white text-carwo-ink shadow-sm"
                  : "text-slate-500 hover:text-slate-800",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-carwo-yellow" : "text-slate-400",
                )}
              />
              {item.label}
            </button>
          );
        })}
      </div>

      {area === "hilfe" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1 rounded-2xl border border-carwo-border bg-white p-1">
            {HILFE_SEGMENTS.map((item) => {
              const Icon = item.icon;
              const active = hilfeSegment === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setServiceTab("hilfe", item.id)}
                  className={cn(
                    "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors",
                    active
                      ? "bg-carwo-yellow/25 text-carwo-ink"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active
                        ? item.id === "sos"
                          ? "text-carwo-danger"
                          : "text-carwo-ink"
                        : "text-slate-400",
                    )}
                  />
                  {item.label}
                </button>
              );
            })}
          </div>

          {hilfeSegment === "checklists" ? (
            <ChecklistsSegment
              bookingNumber={bookingNumber}
              category={category}
            />
          ) : null}
          {hilfeSegment === "sos" ? <EmergencySegment /> : null}
          {hilfeSegment === "return" ? <DresdenSegment /> : null}

          <RentalTipsSection />
        </div>
      ) : null}

      {area === "werkstatt" ? (
        <section className="space-y-3">
          <div className="flex items-start gap-3 rounded-2xl border border-carwo-border bg-white px-4 py-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
              <Camera className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-carwo-ink">
                Schaden &amp; Werkstatt
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {canReportTripDamage
                  ? "Nur unterwegs melden – mit Foto und Chat an CarWo."
                  : "Vorschaeden bei Abfahrt dokumentiert CarWo mit den Übergabedokumenten. In der App erst unterwegs."}
              </p>
            </div>
          </div>
          {canReportTripDamage || damageReports.length > 0 ? (
            <DamageReportPanel
              reports={damageReports}
              canCreate={canReportTripDamage}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {vehicleRevealed
                ? "Die Reise ist beendet – neue Schadenmeldungen laufen über die Rücknahme bei CarWo."
                : "Vor der Abfahrt keine Schadenmeldung in der App. Bei Abholung prüft CarWo das Fahrzeug mit euch."}
            </p>
          )}
        </section>
      ) : null}

      {area === "angebote" ? (
        <section className="space-y-5">
          <CashbackSection
            vehicle={vehicle}
            bookingRentalPrice={booking.rental_price}
            purchaseInquiry={purchaseInquiry}
          />

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
              Mietverlängerung
            </h2>
            <Card className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-carwo-ink text-carwo-yellow">
                  <CalendarPlus className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <CardTitle>Länger bleiben?</CardTitle>
                  <CardDescription>
                    Aktuelles Mietende: {formatDateDe(booking.end_date)}. Wir
                    prüfen Verfügbarkeit und melden uns zurück.
                  </CardDescription>
                </div>
              </div>
              {extensionInquiry ? (
                <InquiryStatusCard inquiry={extensionInquiry} />
              ) : (
                <ExtensionForm minDate={nextDayIso(booking.end_date)} />
              )}
            </Card>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function RentalTipsSection() {
  const [openTipId, setOpenTipId] = useState<string | null>(
    RENTAL_TIPS[0]?.id ?? null,
  );

  return (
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
              className="overflow-hidden rounded-2xl border border-carwo-border bg-white"
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenTipId(open ? null : tip.id)}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span>
                  <span className="block text-sm font-semibold text-carwo-ink">
                    {tip.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {tip.summary}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 shrink-0 text-slate-400 transition-transform",
                    open && "rotate-180 text-carwo-yellow",
                  )}
                />
              </button>
              {open ? (
                <ul className="space-y-2 border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700">
                  {tip.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-carwo-yellow" />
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
        . CarWo meldet sich bei dir.
      </p>
    </div>
  );
}

function ExtensionForm({ minDate }: { minDate: string }) {
  const empty: InquiryActionState = {};
  const [state, formAction, isPending] = useActionState(
    submitExtensionInquiryAction,
    empty,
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
      <Input
        name="customer_phone"
        type="tel"
        label="Telefon"
        placeholder="+49 …"
        autoComplete="tel"
        disabled={isPending}
      />
      <Input
        name="customer_email"
        type="email"
        label="E-Mail"
        placeholder="name@beispiel.de"
        autoComplete="email"
        disabled={isPending}
      />
      <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
        <span className="font-medium text-carwo-ink">Nachricht (optional)</span>
        <textarea
          name="message"
          rows={3}
          disabled={isPending}
          placeholder="Kurz dein Anliegen…"
          className="min-h-24 w-full rounded-2xl border border-carwo-border bg-white px-3.5 py-2.5 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35 disabled:opacity-50"
        />
      </label>
      <p className="text-xs text-slate-500">Mindestens Telefon oder E-Mail angeben.</p>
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

function ChecklistsSegment({
  bookingNumber,
  category,
}: {
  bookingNumber: string;
  category: VehicleCategory;
}) {
  const storageKey = checklistStorageKey(bookingNumber);
  const [state, setState] = useState<ChecklistStorageState>(emptyChecklistState);
  const [hydrated, setHydrated] = useState(false);
  const [openId, setOpenId] = useState<ChecklistId | null>("departure");

  useEffect(() => {
    const stored = parseChecklistState(
      typeof window !== "undefined" ? window.localStorage.getItem(storageKey) : null,
    );
    setState(stored);
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }, [hydrated, state, storageKey]);

  const toggle = (checklistId: ChecklistId, itemId: string) => {
    setState((prev) => {
      const current = prev[checklistId][itemId] ?? false;
      return {
        ...prev,
        [checklistId]: {
          ...prev[checklistId],
          [itemId]: !current,
        },
      };
    });
  };

  const resetAll = () => {
    setState(emptyChecklistState());
    window.localStorage.removeItem(storageKey);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-slate-600">
          Fortschritt wird lokal für Buchung{" "}
          <span className="font-semibold text-slate-800">{bookingNumber}</span>{" "}
          gespeichert.
        </p>
        <Button
          type="button"
          variant="ghost"
          size="md"
          className="shrink-0 px-2"
          onClick={resetAll}
          aria-label="Checklisten zurücksetzen"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>

      {CHECKLISTS.map((checklist) => {
        const items = itemsForCategory(checklist, category);
        const checkedCount = items.filter(
          (item) => state[checklist.id][item.id],
        ).length;
        const total = items.length;
        const percent = total === 0 ? 0 : Math.round((checkedCount / total) * 100);
        const open = openId === checklist.id;

        return (
          <div
            key={checklist.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : checklist.id)}
              className="flex w-full flex-col gap-2 px-4 py-3 text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {checklist.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{checklist.summary}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge tone={percent === 100 ? "success" : "accent"}>
                    {checkedCount}/{total}
                  </Badge>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 text-slate-400 transition-transform",
                      open && "rotate-180 text-amber-500",
                    )}
                  />
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-500 transition-[width] duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </button>

            {open ? (
              <ul className="space-y-1 border-t border-slate-100 px-2 py-2">
                {items.map((item) => {
                  const checked = Boolean(state[checklist.id][item.id]);
                  return (
                    <li key={item.id}>
                      <label
                        className={cn(
                          "flex min-h-12 cursor-pointer items-start gap-3 rounded-xl px-2 py-2",
                          checked ? "bg-amber-50/70" : "hover:bg-slate-50",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(checklist.id, item.id)}
                          className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block text-sm leading-snug",
                              checked
                                ? "text-slate-500 line-through"
                                : "font-medium text-slate-900",
                            )}
                          >
                            {item.label}
                          </span>
                          {item.wohnwagenOnly ? (
                            <span className="mt-1 inline-flex">
                              <Badge tone="neutral">Wohnwagen</Badge>
                            </span>
                          ) : null}
                        </span>
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        ) : null}
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        );
      })}

      <button
        type="button"
        onClick={resetAll}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
      >
        <Trash2 className="h-4 w-4" />
        Alle Häkchen löschen
      </button>
    </div>
  );
}

function EmergencySegment() {
  const carwoPhone = getCarwoPhone();
  const telHref = carwoPhone
    ? `tel:${normalizePhoneForLinks(carwoPhone)}`
    : null;

  const [countryCode, setCountryCode] = useState(DEFAULT_EUROPE_COUNTRY_CODE);
  const [countryHydrated, setCountryHydrated] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(SERVICE_FAQS[0]?.id ?? null);

  useEffect(() => {
    const stored = parseStoredEuropeCountryCode(
      typeof window !== "undefined"
        ? window.localStorage.getItem(EUROPE_EMERGENCY_STORAGE_KEY)
        : null,
    );
    setCountryCode(stored);
    setCountryHydrated(true);
  }, []);

  useEffect(() => {
    if (!countryHydrated) return;
    window.localStorage.setItem(EUROPE_EMERGENCY_STORAGE_KEY, countryCode);
  }, [countryCode, countryHydrated]);

  const emergencyCountry = useMemo(
    () => getEuropeEmergencyCountry(countryCode),
    [countryCode],
  );
  const emergencyLabel = emergencyCallLabel(emergencyCountry.emergencyNumber);
  const emergencyHref = emergencyTelHref(emergencyCountry.emergencyNumber);

  const locationText = useMemo(() => {
    if (!coords) return null;
    const pretty = formatCoords(coords.lat, coords.lng);
    const pin = mapsPinUrl(coords.lat, coords.lng);
    return `CarWo Panne – mein Standort: ${pretty}\n${pin}`;
  }, [coords]);

  const requestGps = () => {
    setGeoError(null);
    setCopied(false);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError("Standort ist auf diesem Gerät nicht verfügbar.");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Standortzugriff verweigert. Bitte in den Browser-Einstellungen erlauben.");
        } else if (err.code === err.TIMEOUT) {
          setGeoError("Standort-Timeout – bitte erneut versuchen.");
        } else {
          setGeoError("Standort konnte nicht ermittelt werden.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const copyLocation = async () => {
    if (!locationText) return;
    try {
      await navigator.clipboard.writeText(locationText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setGeoError("Kopieren nicht möglich – Text manuell markieren.");
    }
  };

  return (
    <div className="space-y-4">
      <Card className="border-carwo-danger/30 bg-rose-50/70">
        <CardTitle>Soforthilfe</CardTitle>
        <CardDescription className="mt-1">
          Bei akuter Gefahr zuerst den Notruf – danach CarWo informieren.
        </CardDescription>
        <label className="mt-4 flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
          <span className="font-medium text-carwo-ink">Land in Europa</span>
          <select
            value={countryCode}
            onChange={(event) => setCountryCode(event.target.value)}
            className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base text-carwo-ink focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
            aria-label="Land in Europa für Notrufnummer"
          >
            {EUROPE_EMERGENCY_COUNTRIES.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-4 grid gap-2">
          <a
            href={emergencyHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-danger px-4 text-base font-semibold text-white hover:brightness-110"
          >
            <PhoneCall className="h-5 w-5" />
            {emergencyLabel}
          </a>
          {telHref ? (
            <a
              href={telHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-base font-semibold text-white hover:bg-slate-800"
            >
              <Phone className="h-5 w-5 text-amber-400" />
              CarWo anrufen
            </a>
          ) : (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-950">
              CarWo-Telefonnummer fehlt – bitte{" "}
              <code className="font-mono text-xs">NEXT_PUBLIC_CARWO_PHONE</code>{" "}
              in Vercel setzen.
            </p>
          )}
        </div>
      </Card>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Navigation className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">GPS-Standort teilen</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Koordinaten ermitteln und per Kopieren oder WhatsApp senden.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={requestGps}
          disabled={geoLoading}
        >
          <MapPin className="h-4 w-4" />
          {geoLoading ? "Ermittle Standort…" : "Standort ermitteln"}
        </Button>

        {coords ? (
          <div className="space-y-2 rounded-xl bg-slate-50 px-3 py-3">
            <p className="font-mono text-sm font-semibold text-slate-900">
              {formatCoords(coords.lat, coords.lng)}
            </p>
            <a
              href={mapsPinUrl(coords.lat, coords.lng)}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-amber-700 underline-offset-2 hover:underline"
            >
              In Google Maps öffnen
            </a>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => void copyLocation()}
                className="inline-flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white text-[11px] font-semibold text-slate-800"
              >
                <Copy className="h-4 w-4 text-amber-500" />
                {copied ? "Kopiert" : "Kopieren"}
              </button>
              <a
                href={whatsappShareUrl(carwoPhone, locationText ?? "")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white text-[11px] font-semibold text-slate-800"
              >
                <MessageCircle className="h-4 w-4 text-amber-500" />
                WhatsApp
              </a>
            </div>
          </div>
        ) : null}

        {geoError ? (
          <p className="text-sm text-rose-700" role="alert">
            {geoError}
          </p>
        ) : null}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          FAQ Pannenhilfe
        </h2>
        <div className="space-y-2">
          {SERVICE_FAQS.map((faq) => {
            const open = openFaq === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : faq.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span className="text-sm font-semibold text-slate-900">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-slate-400 transition-transform",
                      open && "rotate-180 text-amber-500",
                    )}
                  />
                </button>
                {open ? (
                  <p className="border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {faq.answer}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function DresdenSegment() {
  const address = CARWO_ADDRESS.full;
  const nearby = [
    { id: "fuel", label: "Tanken", query: "Tankstelle", icon: Fuel },
    { id: "waste", label: "Entsorgung", query: "Wohnmobil Entsorgung Station", icon: Trash2 },
    { id: "gas", label: "Gasflasche", query: "Camping Gasflasche kaufen", icon: LifeBuoy },
  ] as const;

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden p-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/karte-standort.png"
          alt="Karte Standort CarWo Dresden"
          className="aspect-[16/9] w-full object-cover"
        />
        <div className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-carwo-yellow/30 text-carwo-ink">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Rückgabe bei CarWo</CardTitle>
              <CardDescription className="mt-1">
                {CARWO_ADDRESS.line1}
                <br />
                {CARWO_ADDRESS.line2}
              </CardDescription>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <a
              href={googleMapsDirectionsUrl(address)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-carwo-ink px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Navigation className="h-4 w-4 text-carwo-yellow" />
              Google Maps
            </a>
            <a
              href={appleMapsDirectionsUrl(address)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-carwo-border bg-white px-4 text-sm font-semibold text-carwo-ink hover:bg-slate-50"
            >
              <Navigation className="h-4 w-4 text-carwo-yellow" />
              Apple Maps
            </a>
          </div>
        </div>
      </Card>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Umkreis Dresden
        </h2>
        <p className="mb-3 text-sm text-slate-600">
          Schnellsuche in der Nähe von {CARWO_ADDRESS.line1}.
        </p>
        <div className="grid gap-2">
          {nearby.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={googleMapsSearchNearUrl(item.query, address)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 shadow-sm hover:border-amber-300"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1 text-sm font-semibold text-slate-900">
                  {item.label}
                </span>
                <span className="text-xs font-semibold text-amber-700">Öffnen</span>
              </a>
            );
          })}
        </div>
      </section>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Vor der Rückfahrt die Checkliste „Vor Rückgabe“ abhaken – so vermeidest du
        Wartezeit bei der Übergabe.
      </div>
    </div>
  );
}
