"use client";

import {
  deleteVehicleAction,
  moveVehicleAction,
} from "@/app/admin/(panel)/vehicles/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { CATEGORY_FILTER_TABS } from "@/lib/admin/constants";
import { mietklasseLabel } from "@/lib/mietklassen";
import { cn } from "@/lib/utils/cn";
import { formatCm, formatEuro } from "@/lib/utils/format";
import type { Vehicle, VehicleCategory } from "@/types/database";
import {
  ArrowDown,
  ArrowUp,
  History,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type Props = {
  vehicles: Vehicle[];
};

export function VehicleList({ vehicles }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"Alle" | VehicleCategory>("Alle");
  const [pendingDelete, setPendingDelete] = useState<Vehicle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [movingId, setMovingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (category !== "Alle" && v.category !== category) return false;
      if (!q) return true;
      const haystack = [v.name, v.license_plate, v.internal_number]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [vehicles, query, category]);

  const canReorder = category === "Alle" && !query.trim();

  function confirmDelete() {
    if (!pendingDelete) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteVehicleAction(pendingDelete.id);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setPendingDelete(null);
    });
  }

  function moveVehicle(id: string, direction: "up" | "down") {
    setError(null);
    setMovingId(id);
    startTransition(async () => {
      const result = await moveVehicleAction(id, direction);
      setMovingId(null);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Suche nach Modell, Kennzeichen, Nr.…"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </div>
        <Link
          href="/admin/vehicles/new"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-900 hover:bg-amber-400"
        >
          + Fahrzeug anlegen
        </Link>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {CATEGORY_FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            title={tab === "Alle" ? "Alle Mietklassen" : mietklasseLabel(tab)}
            onClick={() => setCategory(tab)}
            className={cn(
              "min-h-11 shrink-0 rounded-xl border px-3 text-sm font-semibold",
              category === tab
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700",
            )}
          >
            {tab === "Alle" ? "Alle" : tab}
          </button>
        ))}
      </div>

      {!canReorder ? (
        <p className="text-sm text-slate-500">
          Sortieren per Pfeile nur ohne Suche/Filter („Alle“).
        </p>
      ) : null}

      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      ) : null}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-600">
          Keine Fahrzeuge gefunden.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {filtered.map((vehicle, index) => (
            <li
              key={vehicle.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-[16/9] bg-slate-100">
                {vehicle.main_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={vehicle.main_image_url}
                    alt={vehicle.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Kein Vorschaubild
                  </div>
                )}
              </div>
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                      Pos. {vehicle.sort_order ?? index * 10}
                    </p>
                    <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold tracking-tight">
                      {vehicle.name}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {[vehicle.internal_number, vehicle.license_plate]
                        .filter(Boolean)
                        .join(" · ") || "ohne Kennung"}
                    </p>
                  </div>
                  <Badge tone="accent">{mietklasseLabel(vehicle.category)}</Badge>
                </div>
                <p className="text-sm text-slate-600">
                  {formatCm(vehicle.length_cm)} ·{" "}
                  {vehicle.sleeping_places != null
                    ? `${vehicle.sleeping_places} Schlafplätze`
                    : "Schlafplätze –"}
                </p>
                <p className="text-sm font-medium text-slate-800">
                  {vehicle.is_for_sale
                    ? `Verkäuflich: ${formatEuro(vehicle.sale_price)}`
                    : "Nicht im Verkauf"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {canReorder ? (
                    <>
                      <Button
                        variant="secondary"
                        aria-label="Nach oben"
                        disabled={isPending || index === 0}
                        onClick={() => moveVehicle(vehicle.id, "up")}
                      >
                        <ArrowUp className="h-4 w-4" />
                        {movingId === vehicle.id && isPending ? "…" : null}
                      </Button>
                      <Button
                        variant="secondary"
                        aria-label="Nach unten"
                        disabled={isPending || index === filtered.length - 1}
                        onClick={() => moveVehicle(vehicle.id, "down")}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </>
                  ) : null}
                  <Link
                    href={`/admin/vehicles/${vehicle.id}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900"
                  >
                    <Pencil className="h-4 w-4" />
                    Bearbeiten
                  </Link>
                  <Link
                    href={`/admin/vehicles/${vehicle.id}/history`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900"
                  >
                    <History className="h-4 w-4" />
                    Historie
                  </Link>
                  <Button
                    variant="danger"
                    onClick={() => setPendingDelete(vehicle)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Löschen
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => (!isPending ? setPendingDelete(null) : undefined)}
        title="Fahrzeug löschen?"
      >
        <p className="text-sm text-slate-600">
          „{pendingDelete?.name}“ wirklich löschen? Diese Aktion kann nicht
          rückgängig gemacht werden.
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
