"use client";

import {
  createVideoAction,
  updateVideoAction,
  type VideoActionState,
} from "@/app/admin/(panel)/videos/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  SCOPE_LABELS,
  VEHICLE_CATEGORIES,
  VIDEO_TOPICS,
} from "@/lib/admin/constants";
import { mietklasseLabel } from "@/lib/mietklassen";
import { cn } from "@/lib/utils/cn";
import {
  extractYouTubeId,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
} from "@/lib/utils/youtube";
import type { Vehicle, Video, VideoScopeType } from "@/types/database";
import { useActionState, useMemo, useState } from "react";

const initialState: VideoActionState = {};

type Props = {
  video?: Video & { vehicleIds?: string[] };
  vehicles: Array<Pick<Vehicle, "id" | "name" | "internal_number" | "category">>;
};

export function VideoForm({ video, vehicles }: Props) {
  const isEdit = Boolean(video);
  const boundUpdate = useMemo(
    () => (video ? updateVideoAction.bind(null, video.id) : createVideoAction),
    [video],
  );
  const [state, formAction, isPending] = useActionState(
    boundUpdate,
    initialState,
  );

  const [youtubeUrl, setYoutubeUrl] = useState(video?.youtube_url ?? "");
  const [scopeType, setScopeType] = useState<VideoScopeType>(
    video?.scope_type ?? "global",
  );
  const [categories, setCategories] = useState<string[]>(
    (video?.target_categories as string[] | undefined) ?? [],
  );
  const [vehicleIds, setVehicleIds] = useState<string[]>(video?.vehicleIds ?? []);
  const [vehicleQuery, setVehicleQuery] = useState("");
  const initialIsCustom =
    Boolean(video?.topic) &&
    !(VIDEO_TOPICS as readonly string[]).includes(video!.topic);
  const [topic, setTopic] = useState(
    initialIsCustom ? "__custom__" : (video?.topic ?? VIDEO_TOPICS[0]),
  );
  const [customTopic, setCustomTopic] = useState(
    initialIsCustom ? (video?.topic ?? "") : "",
  );

  const youtubeId = extractYouTubeId(youtubeUrl);

  const filteredVehicles = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter((v) =>
      [v.name, v.internal_number, v.category, mietklasseLabel(v.category)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [vehicles, vehicleQuery]);

  function toggleCategory(cat: string) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  function toggleVehicle(id: string) {
    setVehicleIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  }

  const resolvedTopic =
    topic === "__custom__" ? customTopic.trim() || "Sonstiges" : topic;

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="topic" value={resolvedTopic} />
      <input type="hidden" name="scope_type" value={scopeType} />
      {categories.map((cat) => (
        <input key={cat} type="hidden" name="target_categories" value={cat} />
      ))}
      {vehicleIds.map((id) => (
        <input key={id} type="hidden" name="vehicle_ids" value={id} />
      ))}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Video-Daten
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="title"
            label="Titel *"
            defaultValue={video?.title ?? ""}
            required
            disabled={isPending}
          />
          <Input
            name="sort_order"
            type="number"
            label="Sortierung"
            defaultValue={video?.sort_order ?? 0}
            disabled={isPending}
          />
        </div>
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-800">Beschreibung</span>
          <textarea
            name="description"
            rows={3}
            defaultValue={video?.description ?? ""}
            disabled={isPending}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
            <span className="font-medium text-slate-800">Thema *</span>
            <select
              value={
                (VIDEO_TOPICS as readonly string[]).includes(topic)
                  ? topic
                  : "__custom__"
              }
              onChange={(e) => setTopic(e.target.value)}
              disabled={isPending}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {VIDEO_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="__custom__">Eigenes Thema…</option>
            </select>
          </label>
          {topic === "__custom__" ||
          !(VIDEO_TOPICS as readonly string[]).includes(topic) ? (
            <Input
              label="Eigenes Thema"
              value={customTopic}
              onChange={(e) => {
                setCustomTopic(e.target.value);
                setTopic("__custom__");
              }}
              disabled={isPending}
            />
          ) : (
            <div />
          )}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          YouTube
        </h2>
        <Input
          name="youtube_url"
          label="YouTube-URL oder -ID *"
          value={youtubeUrl}
          onChange={(e) => setYoutubeUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          required
          disabled={isPending}
        />
        {youtubeId ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={youtubeThumbnailUrl(youtubeId)}
              alt="YouTube-Thumbnail"
              className="aspect-video w-full rounded-xl object-cover"
            />
            <iframe
              title="YouTube-Vorschau"
              src={youtubeEmbedUrl(youtubeId)}
              className="aspect-video w-full rounded-xl border border-slate-200"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : youtubeUrl ? (
          <p className="text-sm text-rose-600">Keine gültige YouTube-ID erkannt.</p>
        ) : null}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Zuweisungsebene
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(SCOPE_LABELS) as VideoScopeType[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setScopeType(key)}
              disabled={isPending}
              className={cn(
                "min-h-11 rounded-xl border px-3 text-sm font-semibold",
                scopeType === key
                  ? "border-amber-500 bg-amber-100 text-amber-950"
                  : "border-slate-200 bg-white text-slate-700",
              )}
            >
              {SCOPE_LABELS[key]}
            </button>
          ))}
        </div>

        {scopeType === "global" ? (
          <p className="text-sm text-slate-600">
            Dieses Video gilt für alle Fahrzeuge.
          </p>
        ) : null}

        {scopeType === "category" ? (
          <div className="flex flex-wrap gap-2">
            {VEHICLE_CATEGORIES.map((cat) => {
              const active = categories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  title={mietklasseLabel(cat)}
                  onClick={() => toggleCategory(cat)}
                  disabled={isPending}
                  className={cn(
                    "min-h-11 rounded-xl border px-3 text-sm font-semibold",
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700",
                  )}
                >
                  {mietklasseLabel(cat)}
                </button>
              );
            })}
          </div>
        ) : null}

        {scopeType === "vehicle" ? (
          <div className="space-y-3">
            <Input
              label="Fahrzeuge durchsuchen"
              value={vehicleQuery}
              onChange={(e) => setVehicleQuery(e.target.value)}
              placeholder="Name, Nr., Mietklasse…"
              disabled={isPending}
            />
            <ul className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
              {filteredVehicles.map((v) => {
                const checked = vehicleIds.includes(v.id);
                return (
                  <li key={v.id}>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleVehicle(v.id)}
                        disabled={isPending}
                        className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-sm font-medium text-slate-800">
                        {v.name}
                        <span className="ml-2 text-slate-500">
                          {[v.internal_number, mietklasseLabel(v.category)]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-slate-500">
              {vehicleIds.length} Fahrzeug(e) ausgewählt
            </p>
          </div>
        ) : null}
      </section>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {state.success}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending
          ? "Speichern…"
          : isEdit
            ? "Änderungen speichern"
            : "Video anlegen"}
      </Button>
    </form>
  );
}
