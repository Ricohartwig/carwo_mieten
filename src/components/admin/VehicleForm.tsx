"use client";

import {
  createVehicleAction,
  updateVehicleAction,
  type VehicleActionState,
} from "@/app/admin/(panel)/vehicles/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EQUIPMENT_PRESETS } from "@/lib/admin/constants";
import { MIETKLASSE_OPTIONS } from "@/lib/mietklassen";
import { cn } from "@/lib/utils/cn";
import type { Vehicle } from "@/types/database";
import { X } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

const initialState: VehicleActionState = {};

type Props = {
  vehicle?: Vehicle;
};

export function VehicleForm({ vehicle }: Props) {
  const isEdit = Boolean(vehicle);
  const boundUpdate = useMemo(
    () =>
      vehicle
        ? updateVehicleAction.bind(null, vehicle.id)
        : createVehicleAction,
    [vehicle],
  );

  const [state, formAction, isPending] = useActionState(
    boundUpdate,
    initialState,
  );

  const [equipment, setEquipment] = useState<string[]>(
    vehicle?.equipment_highlights ?? [],
  );
  const [customTag, setCustomTag] = useState("");
  const [mainImageUrl, setMainImageUrl] = useState(vehicle?.main_image_url ?? "");
  const [floorplans, setFloorplans] = useState<string[]>(
    vehicle?.floorplan_urls ?? [],
  );
  const [isForSale, setIsForSale] = useState(vehicle?.is_for_sale ?? true);
  const [clearMainImage, setClearMainImage] = useState(false);

  function toggleEquipment(tag: string) {
    setEquipment((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function addCustomTag() {
    const tag = customTag.trim();
    if (!tag) return;
    setEquipment((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    setCustomTag("");
  }

  function removeFloorplan(url: string) {
    setFloorplans((prev) => prev.filter((u) => u !== url));
  }

  return (
    <form action={formAction} className="space-y-8">
      {equipment.map((tag) => (
        <input key={tag} type="hidden" name="equipment_highlights" value={tag} />
      ))}
      {floorplans.map((url) => (
        <input key={url} type="hidden" name="floorplan_urls_existing" value={url} />
      ))}
      <input
        type="hidden"
        name="main_image_url"
        value={clearMainImage ? "" : mainImageUrl}
      />
      <input
        type="hidden"
        name="clear_main_image"
        value={clearMainImage ? "true" : "false"}
      />
      <input type="hidden" name="is_for_sale" value={isForSale ? "true" : "false"} />

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Stammdaten
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="name"
            label="Modellname *"
            defaultValue={vehicle?.name ?? ""}
            required
            disabled={isPending}
          />
          <Input
            name="internal_number"
            label="Interne Nummer"
            defaultValue={vehicle?.internal_number ?? ""}
            placeholder="CW-01"
            disabled={isPending}
          />
          <Input
            name="license_plate"
            label="Kennzeichen"
            defaultValue={vehicle?.license_plate ?? ""}
            placeholder="DD-CW 260"
            disabled={isPending}
          />
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
            <span className="font-medium text-slate-800">Mietklasse *</span>
            <select
              name="category"
              defaultValue={vehicle?.category ?? "offen"}
              required
              disabled={isPending}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {MIETKLASSE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <Input
            name="sort_order"
            type="number"
            label="Reihenfolge"
            defaultValue={vehicle?.sort_order ?? ""}
            placeholder="leer = ans Ende"
            disabled={isPending}
            hint="Kleinere Zahl = weiter oben. In der Liste auch per Pfeile änderbar."
          />
        </div>
        <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
          <span className="font-medium text-slate-800">Kurzbeschreibung</span>
          <textarea
            name="description"
            rows={3}
            defaultValue={vehicle?.description ?? ""}
            disabled={isPending}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </label>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Maße & Gewichte
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input name="length_cm" type="number" label="Länge (cm)" defaultValue={vehicle?.length_cm ?? ""} disabled={isPending} />
          <Input name="width_cm" type="number" label="Breite (cm)" defaultValue={vehicle?.width_cm ?? ""} disabled={isPending} />
          <Input name="height_cm" type="number" label="Höhe (cm)" defaultValue={vehicle?.height_cm ?? ""} disabled={isPending} />
          <Input name="max_weight_kg" type="number" label="zul. Gesamtgewicht (kg)" defaultValue={vehicle?.max_weight_kg ?? ""} disabled={isPending} />
          <Input name="payload_kg" type="number" label="Zuladung (kg)" defaultValue={vehicle?.payload_kg ?? ""} disabled={isPending} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold tracking-tight">
          Kapazität & Technik
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input name="sleeping_places" type="number" label="Schlafplätze" defaultValue={vehicle?.sleeping_places ?? ""} disabled={isPending} />
          <Input name="seats_with_belt" type="number" label="Gurtplätze" defaultValue={vehicle?.seats_with_belt ?? ""} disabled={isPending} />
          <Input name="fresh_water_l" type="number" label="Frischwasser (l)" defaultValue={vehicle?.fresh_water_l ?? ""} disabled={isPending} />
          <Input name="waste_water_l" type="number" label="Abwasser (l)" defaultValue={vehicle?.waste_water_l ?? ""} disabled={isPending} />
          <Input name="heating_type" label="Heizungstyp" defaultValue={vehicle?.heating_type ?? ""} disabled={isPending} />
          <Input name="transmission" label="Getriebe" defaultValue={vehicle?.transmission ?? ""} disabled={isPending} />
          <Input name="required_license" label="Führerscheinklasse" defaultValue={vehicle?.required_license ?? ""} disabled={isPending} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold tracking-tight">
          Tank &amp; Reifendruck (Spickzettel)
        </h2>
        <p className="text-sm text-slate-600">
          Große Anzeige für Mieter an der Zapfsäule. Leere Felder bleiben in der
          App ausgeblendet.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="fuel_type"
            label="Kraftstoffart"
            placeholder="Diesel + AdBlue"
            defaultValue={vehicle?.fuel_type ?? ""}
            disabled={isPending}
          />
          <label className="flex w-full flex-col gap-1.5 text-sm text-slate-700">
            <span className="font-medium text-slate-800">Tankdeckel-Seite</span>
            <select
              name="fuel_cap_side"
              defaultValue={vehicle?.fuel_cap_side ?? ""}
              disabled={isPending}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              <option value="">– nicht gesetzt –</option>
              <option value="links">links</option>
              <option value="rechts">rechts</option>
            </select>
          </label>
          <Input
            name="tire_pressure_front_bar"
            type="number"
            step="0.1"
            min="0"
            label="Reifendruck Vorderachse (bar)"
            defaultValue={vehicle?.tire_pressure_front_bar ?? ""}
            disabled={isPending}
          />
          <Input
            name="tire_pressure_rear_bar"
            type="number"
            step="0.1"
            min="0"
            label="Reifendruck Hinterachse (bar)"
            defaultValue={vehicle?.tire_pressure_rear_bar ?? ""}
            disabled={isPending}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Ausstattungs-Highlights
        </h2>
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT_PRESETS.map((tag) => {
            const active = equipment.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleEquipment(tag)}
                disabled={isPending}
                className={cn(
                  "min-h-11 rounded-xl border px-3 text-sm font-semibold transition-colors",
                  active
                    ? "border-amber-500 bg-amber-100 text-amber-950"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            label="Eigene Tags"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            placeholder="z. B. Fahrradlift"
            disabled={isPending}
          />
          <Button
            type="button"
            variant="secondary"
            className="sm:mt-6"
            onClick={addCustomTag}
            disabled={isPending}
          >
            Tag hinzufügen
          </Button>
        </div>
        {equipment.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {equipment.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                {tag}
                <button
                  type="button"
                  aria-label={`${tag} entfernen`}
                  onClick={() => toggleEquipment(tag)}
                  className="rounded p-0.5 hover:bg-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Bilder & Grundrisse
        </h2>
        <p className="text-sm text-slate-600">
          Nur Datei-Upload (Supabase Storage) oder bestehende lokale Pfade – keine
          externen Bild-Links.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <Input
              name="main_image_file"
              type="file"
              accept="image/*"
              label="Hauptbild hochladen"
              disabled={isPending}
            />
            {!clearMainImage && mainImageUrl ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mainImageUrl}
                  alt="Hauptbild-Vorschau"
                  className="h-40 w-full rounded-xl object-cover"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-xs text-slate-500">{mainImageUrl}</p>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setClearMainImage(true);
                      setMainImageUrl("");
                    }}
                    disabled={isPending}
                  >
                    Hauptbild entfernen
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Kein Hauptbild gesetzt.</p>
            )}
          </div>
          <div className="space-y-3">
            <Input
              name="floorplan_files"
              type="file"
              accept="image/*"
              multiple
              label="Grundrissbilder hochladen"
              disabled={isPending}
            />
            {floorplans.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {floorplans.map((url) => (
                  <li key={url} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt="Grundriss"
                      className="h-28 w-full rounded-xl object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFloorplan(url)}
                      className="absolute right-2 top-2 inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-white/90 text-slate-800 shadow"
                      aria-label="Grundriss entfernen"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Keine Grundrisse hinterlegt.</p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
          Kaufangebot nach Vermietung
        </h2>
        <label className="inline-flex min-h-11 items-center gap-3 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            checked={isForSale}
            onChange={(e) => setIsForSale(e.target.checked)}
            disabled={isPending}
            className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
          />
          Fahrzeug ist verkäuflich
        </label>
        {isForSale ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="sale_price"
              type="number"
              step="0.01"
              label="Kaufpreis (€)"
              defaultValue={vehicle?.sale_price ?? ""}
              disabled={isPending}
            />
            <Input
              name="sale_note"
              label="Hinweis zum Verkauf"
              defaultValue={vehicle?.sale_note ?? ""}
              disabled={isPending}
            />
            <Input
              name="cashback_percentage"
              type="number"
              min="0"
              max="100"
              step="1"
              label="Mietpreis-Anrechnung in %"
              defaultValue={vehicle?.cashback_percentage ?? 50}
              disabled={isPending}
              hint="Standard 50 % – Anteil des Mietpreises, der beim Kauf angerechnet wird."
            />
            <Input
              name="max_cashback_amount"
              type="number"
              step="0.01"
              min="0"
              label="Max. Anrechnungsbetrag in € (optional)"
              defaultValue={vehicle?.max_cashback_amount ?? ""}
              disabled={isPending}
              placeholder="leer = kein Limit"
            />
          </div>
        ) : null}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold">
            Prüfungen (jährlich)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Datum der letzten Durchführung. Fällig jeweils nach 12 Monaten –
            Warnung ab 1 Monat vorher, Überfällig danach.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="tuev_at"
            type="date"
            label="TÜV zuletzt"
            defaultValue={vehicle?.tuev_at ?? ""}
            disabled={isPending}
          />
          <Input
            name="gaspruefung_at"
            type="date"
            label="Gasprüfung zuletzt"
            defaultValue={vehicle?.gaspruefung_at ?? ""}
            disabled={isPending}
          />
          <Input
            name="dichtheit_at"
            type="date"
            label="Dichtheit zuletzt"
            defaultValue={vehicle?.dichtheit_at ?? ""}
            disabled={isPending}
          />
          <Input
            name="durchsicht_at"
            type="date"
            label="Durchsicht zuletzt"
            defaultValue={vehicle?.durchsicht_at ?? ""}
            disabled={isPending}
          />
        </div>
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

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending
            ? "Speichern…"
            : isEdit
              ? "Änderungen speichern"
              : "Fahrzeug anlegen"}
        </Button>
      </div>
    </form>
  );
}
