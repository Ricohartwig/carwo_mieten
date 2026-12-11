"use client";

import { logoutRenterAction } from "@/app/login/actions";
import { FloorplanLightbox } from "@/components/renter/FloorplanLightbox";
import { PushOptInBanner } from "@/components/renter/PushOptInBanner";
import { ReferralCard } from "@/components/renter/ReferralCard";
import { ServiceTab } from "@/components/renter/ServiceTab";
import { TipsTab } from "@/components/renter/TipsTab";
import { VideoPlayerModal } from "@/components/renter/VideoPlayerModal";
import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { RenterDashboardData, RenterVideo } from "@/lib/data/renter";
import { isCategoryHeroImageUrl, mietklasseLabel } from "@/lib/mietklassen";
import { cn } from "@/lib/utils/cn";
import {
  bookingStatusTone,
  formatCm,
  formatDateRangeDe,
  formatKg,
  formatLiters,
  todayIsoDate,
} from "@/lib/utils/format";
import type { Referral } from "@/types/database";
import { youtubeThumbnailUrl } from "@/lib/utils/youtube";
import {
  AlertTriangle,
  Caravan,
  Droplets,
  Fuel,
  Home,
  LogOut,
  Play,
  Ruler,
  Search,
  Sparkles,
  Video,
  Wrench,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type TabId = "start" | "videos" | "vehicle" | "tips" | "service";

const TAB_IDS: TabId[] = ["start", "videos", "vehicle", "tips", "service"];

function tabFromSearch(): TabId | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("tab");
    if (raw && TAB_IDS.includes(raw as TabId)) return raw as TabId;
    // Alias für künftiges 4-Tab-UI (Camper ↔ Fahrzeug)
    if (raw === "camper") return "vehicle";
  } catch {
    /* ignore */
  }
  return null;
}

const TABS: Array<{
  id: TabId;
  label: string;
  icon: typeof Home;
}> = [
  { id: "start", label: "Start", icon: Home },
  { id: "videos", label: "Videos", icon: Video },
  { id: "vehicle", label: "Fahrzeug", icon: Caravan },
  { id: "tips", label: "Tipps", icon: Sparkles },
  { id: "service", label: "Service", icon: Wrench },
];

function scopeTone(
  scope: RenterVideo["scope_type"],
): "neutral" | "accent" | "success" {
  switch (scope) {
    case "global":
      return "neutral";
    case "category":
      return "accent";
    case "vehicle":
      return "success";
    default:
      return "neutral";
  }
}

export function RenterDashboard({ data }: { data: RenterDashboardData }) {
  const { booking, vehicle, status, videos, referral } = data;
  const [tab, setTab] = useState<TabId>("start");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<RenterVideo | null>(null);
  const [floorplanIndex, setFloorplanIndex] = useState<number | null>(null);

  useEffect(() => {
    const fromUrl = tabFromSearch();
    if (fromUrl) setTab(fromUrl);
  }, []);

  /** Ab letztem Reisetag inkl. danach: Highlight auf Tab Start */
  const showReferralHighlight =
    Boolean(referral) && todayIsoDate() >= booking.end_date;

  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const video of videos) set.add(video.topic);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "de"));
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((video) => {
      if (topic && video.topic !== topic) return false;
      if (!q) return true;
      return (
        video.title.toLowerCase().includes(q) ||
        video.topic.toLowerCase().includes(q) ||
        (video.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [videos, query, topic]);

  const floorplans = vehicle.floorplan_urls ?? [];
  const equipment = vehicle.equipment_highlights ?? [];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="flex items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-syne)] text-xl font-extrabold tracking-tight text-slate-900">
              Car<span className="text-amber-500">Wo</span>
            </p>
            <p className="mt-0.5 truncate text-sm font-medium text-slate-700">
              Hallo {booking.customer_name.split(" ")[0]}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={bookingStatusTone(status)}>{status}</Badge>
              <span className="text-xs text-slate-500">
                {formatDateRangeDe(booking.start_date, booking.end_date)}
              </span>
            </div>
          </div>
          <form action={logoutRenterAction}>
            <button
              type="submit"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Abmelden"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1 px-4 pt-4">
        {tab === "start" ? (
          <StartTab
            vehicleName={vehicle.name}
            category={vehicle.category}
            imageUrl={vehicle.main_image_url}
            lengthCm={vehicle.length_cm}
            widthCm={vehicle.width_cm}
            heightCm={vehicle.height_cm}
            maxWeightKg={vehicle.max_weight_kg}
            videoCount={videos.length}
            referral={showReferralHighlight ? referral : null}
            onOpenVideos={() => setTab("videos")}
            onOpenVehicle={() => setTab("vehicle")}
            onOpenTips={() => setTab("tips")}
            onOpenService={() => setTab("service")}
          />
        ) : null}

        {tab === "videos" ? (
          <VideosTab
            videos={filteredVideos}
            topics={topics}
            query={query}
            topic={topic}
            total={videos.length}
            onQueryChange={setQuery}
            onTopicChange={setTopic}
            onPlay={setActiveVideo}
          />
        ) : null}

        {tab === "vehicle" ? (
          <VehicleTab
            vehicle={vehicle}
            floorplans={floorplans}
            equipment={equipment}
            onOpenFloorplan={setFloorplanIndex}
          />
        ) : null}

        {tab === "tips" ? <TipsTab data={data} /> : null}

        {tab === "service" ? (
          <ServiceTab
            bookingNumber={booking.booking_number}
            category={vehicle.category}
            review={data.review}
          />
        ) : null}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        aria-label="Hauptnavigation"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5 px-1 pt-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "bg-amber-50 text-slate-900"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-amber-500" : "text-slate-400",
                  )}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <VideoPlayerModal
        open={Boolean(activeVideo)}
        title={activeVideo?.title ?? ""}
        youtubeId={activeVideo?.youtube_id ?? null}
        onClose={() => setActiveVideo(null)}
      />

      <FloorplanLightbox
        urls={floorplans}
        openIndex={floorplanIndex}
        onClose={() => setFloorplanIndex(null)}
      />
    </div>
  );
}

function StartTab({
  vehicleName,
  category,
  imageUrl,
  lengthCm,
  widthCm,
  heightCm,
  maxWeightKg,
  videoCount,
  referral,
  onOpenVideos,
  onOpenVehicle,
  onOpenTips,
  onOpenService,
}: {
  vehicleName: string;
  category: string;
  imageUrl: string | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  maxWeightKg: number | null;
  videoCount: number;
  referral: Referral | null;
  onOpenVideos: () => void;
  onOpenVehicle: () => void;
  onOpenTips: () => void;
  onOpenService: () => void;
}) {
  return (
    <div className="space-y-5 pb-4">
      <PushOptInBanner />

      {referral ? (
        <ReferralCard referral={referral} variant="highlight" />
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-[16/10] bg-slate-900">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={vehicleName}
              className={
                isCategoryHeroImageUrl(imageUrl)
                  ? "h-full w-full object-contain object-center p-[5%] pb-[10%]"
                  : "h-full w-full object-cover"
              }
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-300">
              <Caravan className="h-10 w-10 text-amber-400" />
              <span className="text-sm">Fahrzeugfoto folgt</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-4 pt-12">
            <Badge tone="accent">{mietklasseLabel(category)}</Badge>
            <h1 className="mt-2 font-[family-name:var(--font-syne)] text-xl font-semibold leading-snug tracking-tight text-white">
              {vehicleName}
            </h1>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Maße auf einen Blick
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <MetricTile label="Länge" value={formatCm(lengthCm)} />
          <MetricTile label="Breite" value={formatCm(widthCm)} />
          <MetricTile label="Höhe" value={formatCm(heightCm)} />
          <MetricTile label="zGG" value={formatKg(maxWeightKg)} />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Direkt öffnen
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <QuickTile
            icon={Video}
            title="Videos"
            subtitle={`${videoCount} Erklärvideos`}
            onClick={onOpenVideos}
          />
          <QuickTile
            icon={Ruler}
            title="Fahrzeug"
            subtitle="Technik & Grundrisse"
            onClick={onOpenVehicle}
          />
          <QuickTile
            icon={Sparkles}
            title="Tipps & Kauf"
            subtitle="Praxis, Kauf, Verlängerung"
            onClick={onOpenTips}
          />
          <QuickTile
            icon={Wrench}
            title="Service"
            subtitle="Checklisten, Panne, Dresden"
            onClick={onOpenService}
          />
        </div>
      </section>
    </div>
  );
}

function VideosTab({
  videos,
  topics,
  query,
  topic,
  total,
  onQueryChange,
  onTopicChange,
  onPlay,
}: {
  videos: RenterVideo[];
  topics: string[];
  query: string;
  topic: string | null;
  total: number;
  onQueryChange: (value: string) => void;
  onTopicChange: (value: string | null) => void;
  onPlay: (video: RenterVideo) => void;
}) {
  return (
    <div className="space-y-4 pb-4">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Erklärvideos
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {total} Videos für dein Fahrzeug – global, Mietklasse und speziell.
        </p>
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Videos durchsuchen…"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      {topics.length > 0 ? (
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <TopicChip
            active={topic == null}
            label="Alle"
            onClick={() => onTopicChange(null)}
          />
          {topics.map((item) => (
            <TopicChip
              key={item}
              active={topic === item}
              label={item}
              onClick={() => onTopicChange(item)}
            />
          ))}
        </div>
      ) : null}

      {videos.length === 0 ? (
        <Card>
          <CardTitle>Keine Videos gefunden</CardTitle>
          <CardDescription>
            Passe Suche oder Themenfilter an – oder melde dich bei CarWo, falls
            etwas fehlt.
          </CardDescription>
        </Card>
      ) : (
        <ul className="space-y-3">
          {videos.map((video) => (
            <li key={video.id}>
              <button
                type="button"
                onClick={() => onPlay(video)}
                className="flex w-full gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-colors hover:border-amber-300"
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={youtubeThumbnailUrl(video.youtube_id)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                    <Play className="h-7 w-7 fill-white text-white" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={scopeTone(video.scope_type)}>
                      {video.originLabel}
                    </Badge>
                    <Badge tone="neutral">{video.topic}</Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                    {video.title}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function VehicleTab({
  vehicle,
  floorplans,
  equipment,
  onOpenFloorplan,
}: {
  vehicle: RenterDashboardData["vehicle"];
  floorplans: string[];
  equipment: string[];
  onOpenFloorplan: (index: number) => void;
}) {
  return (
    <div className="space-y-5 pb-4">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          {vehicle.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mietklasseLabel(vehicle.category)}
          {vehicle.license_plate ? ` · ${vehicle.license_plate}` : ""}
          {vehicle.internal_number ? ` · ${vehicle.internal_number}` : ""}
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <p>
          Bitte Maße und Gewicht vor Brücken, Parkhäusern und engen Zufahrten
          prüfen. Angaben ohne Gewähr – bei Unsicherheit CarWo anrufen.
        </p>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
          Abmessungen & Gewicht
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <MetricTile label="Länge" value={formatCm(vehicle.length_cm)} />
          <MetricTile label="Breite" value={formatCm(vehicle.width_cm)} />
          <MetricTile label="Höhe" value={formatCm(vehicle.height_cm)} />
          <MetricTile label="zGG" value={formatKg(vehicle.max_weight_kg)} />
          <MetricTile label="Nutzlast" value={formatKg(vehicle.payload_kg)} />
          <MetricTile
            label="Schlafplätze"
            value={vehicle.sleeping_places != null ? String(vehicle.sleeping_places) : "–"}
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
                onClick={() => onOpenFloorplan(index)}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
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
          Tanks & Technik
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
          <p className="text-sm leading-relaxed text-slate-700">
            {vehicle.description}
          </p>
        </section>
      ) : null}
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-base font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function QuickTile({
  icon: Icon,
  title,
  subtitle,
  onClick,
  muted,
}: {
  icon: typeof Video;
  title: string;
  subtitle: string;
  onClick: () => void;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-2xl border px-3 py-3 text-left shadow-sm transition-colors",
        muted
          ? "border-slate-200 bg-slate-50"
          : "border-slate-200 bg-white hover:border-amber-300",
      )}
    >
      <Icon className={cn("h-5 w-5", muted ? "text-slate-400" : "text-amber-500")} />
      <p className="mt-2 text-sm font-semibold text-slate-900">{title}</p>
      <p className="text-xs text-slate-500">{subtitle}</p>
    </button>
  );
}

function TopicChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 shrink-0 items-center rounded-full px-3 text-xs font-semibold",
        active
          ? "bg-slate-900 text-white"
          : "bg-white text-slate-700 ring-1 ring-slate-200",
      )}
    >
      {label}
    </button>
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
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
