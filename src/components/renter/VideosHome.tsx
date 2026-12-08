"use client";

import { useRenterData } from "@/components/renter/RenterDataContext";
import { VideoPlayerModal } from "@/components/renter/VideoPlayerModal";
import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { RenterVideo } from "@/lib/data/renter";
import { cn } from "@/lib/utils/cn";
import { youtubeThumbnailUrl } from "@/lib/utils/youtube";
import { Play, Search } from "lucide-react";
import { useMemo, useState } from "react";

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

export function VideosHome() {
  const { videos } = useRenterData();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<RenterVideo | null>(null);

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

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-carwo-ink">
          Erklärvideos
        </h1>
        <p className="mt-1 text-[15px] text-slate-600">
          {videos.length} Videos für dein Fahrzeug – global, Mietklasse und speziell.
        </p>
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Videos durchsuchen…"
          className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white py-2 pl-10 pr-3 text-base text-carwo-ink placeholder:text-slate-400 focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
        />
      </label>

      {topics.length > 0 ? (
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <TopicChip
            active={topic == null}
            label="Alle"
            onClick={() => setTopic(null)}
          />
          {topics.map((item) => (
            <TopicChip
              key={item}
              active={topic === item}
              label={item}
              onClick={() => setTopic(item)}
            />
          ))}
        </div>
      ) : null}

      {filteredVideos.length === 0 ? (
        <Card>
          <CardTitle>Keine Videos gefunden</CardTitle>
          <CardDescription>
            Passe Suche oder Themenfilter an – oder melde dich bei CarWo, falls
            etwas fehlt.
          </CardDescription>
        </Card>
      ) : (
        <ul className="space-y-3">
          {filteredVideos.map((video) => (
            <li key={video.id}>
              <button
                type="button"
                onClick={() => setActiveVideo(video)}
                className="flex w-full gap-3 rounded-2xl border border-carwo-border bg-white p-3 text-left transition-colors hover:border-carwo-yellow"
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-carwo-ink">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={youtubeThumbnailUrl(video.youtube_id)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-carwo-ink/35">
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
                  <p className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-carwo-ink">
                    {video.title}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <VideoPlayerModal
        open={Boolean(activeVideo)}
        title={activeVideo?.title ?? ""}
        youtubeId={activeVideo?.youtube_id ?? null}
        onClose={() => setActiveVideo(null)}
      />
    </div>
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
        "inline-flex min-h-10 shrink-0 items-center rounded-xl px-3 text-xs font-semibold",
        active
          ? "bg-carwo-ink text-white"
          : "bg-white text-slate-700 ring-1 ring-carwo-border",
      )}
    >
      {label}
    </button>
  );
}
