"use client";

import { deleteVideoAction } from "@/app/admin/(panel)/videos/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SCOPE_LABELS } from "@/lib/admin/constants";
import type { VideoWithVehicles } from "@/lib/admin/data";
import { mietklasseLabel } from "@/lib/mietklassen";
import { cn } from "@/lib/utils/cn";
import { youtubeThumbnailUrl } from "@/lib/utils/youtube";
import type { VideoScopeType } from "@/types/database";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

type Props = {
  videos: VideoWithVehicles[];
};

export function VideoList({ videos }: Props) {
  const topics = useMemo(
    () => Array.from(new Set(videos.map((v) => v.topic))).sort(),
    [videos],
  );
  const [topic, setTopic] = useState<string>("Alle");
  const [scope, setScope] = useState<"Alle" | VideoScopeType>("Alle");
  const [pendingDelete, setPendingDelete] = useState<VideoWithVehicles | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return videos.filter((v) => {
      if (topic !== "Alle" && v.topic !== topic) return false;
      if (scope !== "Alle" && v.scope_type !== scope) return false;
      return true;
    });
  }, [videos, topic, scope]);

  function confirmDelete() {
    if (!pendingDelete) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteVideoAction(pendingDelete.id);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setPendingDelete(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"
          >
            <option value="Alle">Alle Themen</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-2">
            {(["Alle", "global", "category", "vehicle"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setScope(key)}
                className={cn(
                  "min-h-11 rounded-xl border px-3 text-sm font-semibold",
                  scope === key
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700",
                )}
              >
                {key === "Alle" ? "Alle Ebenen" : SCOPE_LABELS[key]}
              </button>
            ))}
          </div>
        </div>
        <Link
          href="/admin/videos/new"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          + Video anlegen
        </Link>
      </div>

      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      ) : null}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-600">
          Keine Videos gefunden.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((video) => {
            const linked =
              video.video_vehicles
                ?.map((vv) => vv.vehicles?.name ?? vv.vehicle_id)
                .filter(Boolean) ?? [];
            return (
              <li
                key={video.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={youtubeThumbnailUrl(video.youtube_id)}
                  alt={video.title}
                  className="aspect-video w-full object-cover"
                />
                <div className="space-y-3 p-4">
                  <h2 className="font-[family-name:var(--font-syne)] text-base font-semibold leading-snug">
                    {video.title}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="accent">{video.topic}</Badge>
                    <Badge tone="neutral">{SCOPE_LABELS[video.scope_type]}</Badge>
                  </div>
                  {video.scope_type === "category" ? (
                    <p className="text-xs text-slate-600">
                      {(video.target_categories ?? [])
                        .map((code) => mietklasseLabel(String(code)))
                        .join(", ") || "–"}
                    </p>
                  ) : null}
                  {video.scope_type === "vehicle" ? (
                    <p className="text-xs text-slate-600">
                      {linked.length > 0 ? linked.join(", ") : "keine Fahrzeuge"}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/admin/videos/${video.id}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
                    >
                      <Pencil className="h-4 w-4" />
                      Bearbeiten
                    </Link>
                    <Button
                      variant="danger"
                      onClick={() => setPendingDelete(video)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Löschen
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => (!isPending ? setPendingDelete(null) : undefined)}
        title="Video löschen?"
      >
        <p className="text-sm text-slate-600">
          „{pendingDelete?.title}“ wirklich löschen?
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => setPendingDelete(null)}
            disabled={isPending}
          >
            Abbrechen
          </Button>
          <Button variant="danger" onClick={confirmDelete} disabled={isPending}>
            {isPending ? "Löschen…" : "Endgültig löschen"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
