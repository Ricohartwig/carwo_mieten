"use client";

import {
  addMarkerAction,
  saveProtocolFieldsAction,
  setSectionOkAction,
  signProtocolPhaseAction,
  updateDepositStatusAction,
} from "@/app/admin/(panel)/protocols/actions";
import { SignaturePad } from "@/components/admin/protocol/SignaturePad";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  BLUE_PRESETS,
  FUEL_PRESETS,
  HANDOVER_CHECKLIST_SECTIONS,
  RETURN_ISSUE_TYPES,
  sectionProgress,
  type CheckValue,
  type ChecklistPhase,
  type ChecklistState,
} from "@/lib/handover/checklist";
import {
  inspectorNameForEmail,
  isProtocolInspectorName,
  PROTOCOL_INSPECTORS,
} from "@/lib/handover/inspectors";
import { dataUrlToFile } from "@/lib/handover/image";
import { extraKm, formatIban } from "@/lib/handover/iban";
import {
  computeKmFreeUntil,
  FREE_KM_PER_BOOKING_DAY,
  parseOdometerInput,
} from "@/lib/handover/km";
import type { OpenVehicleDamage } from "@/lib/handover/open-damages";
import { countNights, formatDateDe, formatDateRangeDe } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { BookingWithVehicle } from "@/lib/admin/data";
import {
  DAMAGE_REPORT_KINDS,
  DAMAGE_REPORT_STATUSES,
} from "@/types/database";
import type {
  HandoverIssueType,
  HandoverMarker,
  HandoverProtocol,
} from "@/types/handover";
import { ChevronDown, Printer } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type Props = {
  booking: BookingWithVehicle;
  protocol: HandoverProtocol;
  markers: HandoverMarker[];
  openDamages?: OpenVehicleDamage[];
  actorEmail?: string;
};

function initialInspector(
  stored: string | null | undefined,
  actorEmail?: string,
): string {
  const value = (stored ?? "").trim();
  if (value) return value;
  return inspectorNameForEmail(actorEmail) ?? "";
}

function initialKmFreeUntil(params: {
  phase: ChecklistPhase;
  protocol: HandoverProtocol;
  bookingDays: number;
  odometerValue: string;
}): string {
  const stored =
    params.phase === "handover"
      ? params.protocol.handover_km_free_until
      : params.protocol.return_km_free_until;
  if (stored != null) return String(stored);

  // Rücknahme: Limit von der Übergabe übernehmen
  if (
    params.phase === "return" &&
    params.protocol.handover_km_free_until != null
  ) {
    return String(params.protocol.handover_km_free_until);
  }

  const startOdo =
    parseOdometerInput(params.odometerValue) ??
    (params.phase === "return"
      ? params.protocol.handover_odometer
      : null);
  if (startOdo == null) return "";
  return String(computeKmFreeUntil(startOdo, params.bookingDays));
}

function OkDefToggle({
  value,
  onChange,
  disabled,
}: {
  value: CheckValue;
  onChange: (next: CheckValue) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["ok", "def"] as const).map((option) => (
        <button
          key={option}
          type="button"
          disabled={disabled}
          onClick={() => onChange(value === option ? null : option)}
          className={cn(
            "min-h-12 rounded-xl border text-sm font-bold uppercase tracking-wide",
            value === option
              ? option === "ok"
                ? "border-emerald-700 bg-emerald-600 text-white"
                : "border-rose-700 bg-rose-600 text-white"
              : "border-slate-200 bg-white text-slate-700",
          )}
        >
          {option === "ok" ? "OK" : "def."}
        </button>
      ))}
    </div>
  );
}

function damageKindLabel(kind: string): string {
  return DAMAGE_REPORT_KINDS.find((row) => row.value === kind)?.label ?? kind;
}

function damageStatusLabel(status: string): string {
  return (
    DAMAGE_REPORT_STATUSES.find((row) => row.value === status)?.label ?? status
  );
}

export function ProtocolWorkbench({
  booking,
  protocol,
  markers,
  openDamages = [],
  actorEmail,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [flash, setFlash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<ChecklistPhase>(
    protocol.status === "draft_handover" || protocol.status === "handover_signed"
      ? protocol.status === "draft_handover"
        ? "handover"
        : "return"
      : "return",
  );
  const [openSection, setOpenSection] = useState<string>(
    HANDOVER_CHECKLIST_SECTIONS[0]?.id ?? "exterior",
  );
  const [checklist, setChecklist] = useState<ChecklistState>(protocol.checklist);
  const [inspector, setInspector] = useState(() =>
    initialInspector(
      phase === "handover"
        ? protocol.handover_inspector
        : protocol.return_inspector,
      actorEmail,
    ),
  );
  const bookingDays = countNights(booking.start_date, booking.end_date);
  const [odometer, setOdometer] = useState(
    String(
      (phase === "handover"
        ? protocol.handover_odometer
        : protocol.return_odometer) ?? "",
    ),
  );
  const [kmFreeUntil, setKmFreeUntil] = useState(() =>
    initialKmFreeUntil({
      phase,
      protocol,
      bookingDays,
      odometerValue: String(
        (phase === "handover"
          ? protocol.handover_odometer
          : protocol.return_odometer) ?? "",
      ),
    }),
  );
  const [fuel, setFuel] = useState(
    (phase === "handover" ? protocol.handover_fuel : protocol.return_fuel) ?? "",
  );
  const [blue, setBlue] = useState(
    (phase === "handover" ? protocol.handover_blue : protocol.return_blue) ?? "",
  );
  const [gasBottles, setGasBottles] = useState(
    String(
      (phase === "handover"
        ? protocol.handover_gas_bottles
        : protocol.return_gas_bottles) ?? "",
    ),
  );
  const [bikeRails, setBikeRails] = useState(
    String(
      (phase === "handover"
        ? protocol.handover_bike_rails
        : protocol.return_bike_rails) ?? "",
    ),
  );
  const [chairs, setChairs] = useState(
    String(
      (phase === "handover"
        ? protocol.handover_chairs
        : protocol.return_chairs) ?? "",
    ),
  );
  const [returnDueDate, setReturnDueDate] = useState(
    protocol.return_due_date ?? booking.end_date,
  );
  const [returnDueTime, setReturnDueTime] = useState(
    protocol.return_due_time ?? booking.end_time ?? "11:00",
  );
  const [depositHolder, setDepositHolder] = useState(
    protocol.deposit_account_holder ?? "",
  );
  const [depositIban, setDepositIban] = useState(protocol.deposit_iban ?? "");
  const [depositAmount, setDepositAmount] = useState(
    protocol.deposit_amount_eur != null
      ? String(protocol.deposit_amount_eur)
      : "",
  );
  const [signature, setSignature] = useState<string | null>(null);
  const [markerNote, setMarkerNote] = useState("");
  const [markerType, setMarkerType] = useState<HandoverIssueType>("beschaedigung");

  const vehicle = booking.vehicles;
  const nights = bookingDays;
  const freeKmAllowance = FREE_KM_PER_BOOKING_DAY * Math.max(1, nights);
  const phaseMarkers = useMemo(
    () => markers.filter((m) => m.phase === phase),
    [markers, phase],
  );
  const readonlyLocked =
    (phase === "handover" && Boolean(protocol.handover_signed_at)) ||
    (phase === "return" && Boolean(protocol.return_signed_at));

  const mehrKm = extraKm(
    Number(odometer || NaN),
    Number(kmFreeUntil || NaN),
  );

  function switchPhase(next: ChecklistPhase) {
    setPhase(next);
    setInspector(
      initialInspector(
        next === "handover"
          ? protocol.handover_inspector
          : protocol.return_inspector,
        actorEmail,
      ),
    );
    const nextOdo = String(
      (next === "handover"
        ? protocol.handover_odometer
        : protocol.return_odometer) ?? "",
    );
    setOdometer(nextOdo);
    setKmFreeUntil(
      initialKmFreeUntil({
        phase: next,
        protocol,
        bookingDays,
        odometerValue: nextOdo,
      }),
    );
    setFuel(
      (next === "handover" ? protocol.handover_fuel : protocol.return_fuel) ??
        "",
    );
    setBlue(
      (next === "handover" ? protocol.handover_blue : protocol.return_blue) ??
        "",
    );
    setGasBottles(
      String(
        (next === "handover"
          ? protocol.handover_gas_bottles
          : protocol.return_gas_bottles) ?? "",
      ),
    );
    setBikeRails(
      String(
        (next === "handover"
          ? protocol.handover_bike_rails
          : protocol.return_bike_rails) ?? "",
      ),
    );
    setChairs(
      String(
        (next === "handover"
          ? protocol.handover_chairs
          : protocol.return_chairs) ?? "",
      ),
    );
    setSignature(null);
    setMarkerNote("");
    setError(null);
  }

  function saveFields() {
    setError(null);
    setFlash(null);
    const fd = new FormData();
    fd.set("protocol_id", protocol.id);
    fd.set("booking_id", booking.id);
    fd.set("phase", phase);
    fd.set("checklist_json", JSON.stringify(checklist));
    fd.set("inspector", inspector);
    fd.set("odometer", odometer);
    fd.set("km_free_until", kmFreeUntil);
    fd.set("fuel", fuel);
    fd.set("blue", blue);
    fd.set("gas_bottles", gasBottles);
    fd.set("bike_rails", bikeRails);
    fd.set("chairs", chairs);
    if (phase === "handover") {
      fd.set("return_due_date", returnDueDate);
      fd.set("return_due_time", returnDueTime);
    } else {
      fd.set("deposit_account_holder", depositHolder);
      fd.set("deposit_iban", depositIban);
      fd.set("deposit_amount_eur", depositAmount);
    }
    startTransition(async () => {
      const result = await saveProtocolFieldsAction(fd);
      if (result.error) setError(result.error);
      else {
        setFlash(result.success ?? "Gespeichert.");
        router.refresh();
      }
    });
  }

  function markSectionOk(sectionId: string) {
    const section = HANDOVER_CHECKLIST_SECTIONS.find((s) => s.id === sectionId);
    if (!section) return;
    const keys = section.items.map((item) => item.key);
    setChecklist((prev) => {
      const next = { ...prev };
      for (const key of keys) {
        next[key] = {
          handover: prev[key]?.handover ?? null,
          return: prev[key]?.return ?? null,
          [phase]: "ok",
        };
      }
      return next;
    });
    startTransition(async () => {
      const result = await setSectionOkAction(
        protocol.id,
        booking.id,
        keys,
        phase,
      );
      if (result.error) setError(result.error);
      else router.refresh();
    });
  }

  function saveMarker() {
    const note = markerNote.trim();
    if (!note) {
      setError("Bitte den Schaden kurz beschreiben.");
      return;
    }
    setError(null);
    const fd = new FormData();
    fd.set("protocol_id", protocol.id);
    fd.set("booking_id", booking.id);
    fd.set("vehicle_id", booking.vehicle_id ?? protocol.vehicle_id);
    fd.set("phase", phase);
    fd.set("note", note);
    if (phase === "return") fd.set("issue_type", markerType);
    startTransition(async () => {
      const result = await addMarkerAction(fd);
      if (result.error) setError(result.error);
      else {
        setFlash(result.success ?? "Schaden eingetragen.");
        setMarkerNote("");
        router.refresh();
      }
    });
  }

  function signPhase() {
    if (!signature) {
      setError("Bitte Unterschrift erfassen.");
      return;
    }
    setError(null);
    const fd = new FormData();
    fd.set("protocol_id", protocol.id);
    fd.set("booking_id", booking.id);
    fd.set("phase", phase);
    fd.set(
      "signature",
      dataUrlToFile(signature, `${phase}-signature.png`),
    );
    startTransition(async () => {
      const result = await signProtocolPhaseAction(fd);
      if (result.error) setError(result.error);
      else {
        setFlash(result.success ?? "Unterschrieben.");
        setSignature(null);
        router.refresh();
        if (phase === "handover") switchPhase("return");
      }
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Protokoll · {booking.booking_number}
            </p>
            <h1 className="mt-1 text-xl font-semibold text-slate-900">
              {booking.customer_name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {vehicle?.name ?? "Fahrzeug"}
              {vehicle?.license_plate ? ` · ${vehicle.license_plate}` : ""}
              {vehicle?.category ? ` · ${vehicle.category}` : ""}
            </p>
            <p className="text-sm text-slate-600">
              {formatDateRangeDe(booking.start_date, booking.end_date)} ·{" "}
              {nights} Miettage
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge
              tone={
                protocol.status === "completed"
                  ? "success"
                  : protocol.status === "handover_signed"
                    ? "accent"
                    : "warning"
              }
            >
              {protocol.status}
            </Badge>
            <Link
              href={`/admin/protocols/${booking.id}/print`}
              className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-800"
            >
              <Printer className="h-4 w-4" />
              Drucken
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => switchPhase("handover")}
            className={cn(
              "min-h-12 rounded-xl border text-sm font-semibold",
              phase === "handover"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700",
            )}
          >
            1 · Übergabe
          </button>
          <button
            type="button"
            disabled={protocol.status === "draft_handover"}
            onClick={() => switchPhase("return")}
            className={cn(
              "min-h-12 rounded-xl border text-sm font-semibold disabled:opacity-40",
              phase === "return"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700",
            )}
          >
            2 · Rücknahme
          </button>
        </div>
      </div>

      {flash ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Kopfdaten</h2>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-800">Prüfer</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PROTOCOL_INSPECTORS.map((row) => {
              const checked = inspector === row.name;
              return (
                <label
                  key={row.name}
                  className={cn(
                    "flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-medium",
                    checked
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-800",
                    (readonlyLocked || pending) && "cursor-not-allowed opacity-60",
                  )}
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-amber-500"
                    checked={checked}
                    disabled={readonlyLocked || pending}
                    onChange={() =>
                      setInspector(checked ? "" : row.name)
                    }
                  />
                  {row.name}
                </label>
              );
            })}
          </div>
          {inspector && !isProtocolInspectorName(inspector) ? (
            <p className="text-xs text-amber-800">
              Gespeicherter Prüfer „{inspector}“ – bitte einen der Namen
              wählen.
            </p>
          ) : null}
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-800">Kilometerstand</span>
            <input
              type="number"
              inputMode="numeric"
              value={odometer}
              disabled={readonlyLocked || pending}
              onChange={(e) => {
                const next = e.target.value;
                setOdometer(next);
                if (readonlyLocked) return;
                // Übergabe: Limit aus Stand + 250 km × Buchungstage
                if (phase === "handover") {
                  const parsed = parseOdometerInput(next);
                  if (parsed != null) {
                    setKmFreeUntil(
                      String(computeKmFreeUntil(parsed, bookingDays)),
                    );
                  }
                  return;
                }
                // Rücknahme: wenn noch leer, Limit von Übergabe/Start ableiten
                if (!kmFreeUntil.trim()) {
                  if (protocol.handover_km_free_until != null) {
                    setKmFreeUntil(String(protocol.handover_km_free_until));
                  } else {
                    const start =
                      protocol.handover_odometer ??
                      parseOdometerInput(next);
                    if (start != null) {
                      setKmFreeUntil(
                        String(computeKmFreeUntil(start, bookingDays)),
                      );
                    }
                  }
                }
              }}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-800">Kilometer frei bis</span>
            <input
              type="number"
              inputMode="numeric"
              value={kmFreeUntil}
              disabled={readonlyLocked || pending}
              onChange={(e) => setKmFreeUntil(e.target.value)}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3"
            />
            <span className="mt-1 block text-xs text-slate-500">
              {FREE_KM_PER_BOOKING_DAY} km × {Math.max(1, nights)} Buchungstage
              = {freeKmAllowance} Freikilometer
              {phase === "handover"
                ? " (Stand + Kontingent)"
                : " (meist von der Übergabe)"}
            </span>
          </label>
        </div>
        {phase === "return" && mehrKm != null ? (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
            Mehr-Kilometer: {mehrKm} km
          </p>
        ) : null}
        <div>
          <p className="text-sm font-medium text-slate-800">Dieselfüllmenge</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {FUEL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={readonlyLocked || pending}
                onClick={() => setFuel(preset)}
                className={cn(
                  "min-h-11 rounded-xl border px-3 text-sm font-semibold",
                  fuel === preset
                    ? "border-amber-500 bg-amber-400 text-slate-900"
                    : "border-slate-200 bg-white text-slate-700",
                )}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            value={fuel}
            disabled={readonlyLocked || pending}
            onChange={(e) => setFuel(e.target.value)}
            placeholder="oder % frei eingeben"
            className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 px-3 text-sm"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-800">Blue-Füllstand</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {BLUE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={readonlyLocked || pending}
                onClick={() => setBlue(preset)}
                className={cn(
                  "min-h-11 rounded-xl border px-3 text-sm font-semibold",
                  blue === preset
                    ? "border-sky-600 bg-sky-500 text-white"
                    : "border-slate-200 bg-white text-slate-700",
                )}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            value={blue}
            disabled={readonlyLocked || pending}
            onChange={(e) => setBlue(e.target.value)}
            placeholder="oder % frei eingeben"
            className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 px-3 text-sm"
          />
        </div>
        <label className="block text-sm">
          <span className="font-medium text-slate-800">Anzahl Gasflaschen</span>
          <input
            type="number"
            inputMode="numeric"
            value={gasBottles}
            disabled={readonlyLocked || pending}
            onChange={(e) => setGasBottles(e.target.value)}
            className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3"
          />
        </label>
      </section>

      <section className="space-y-2">
        {HANDOVER_CHECKLIST_SECTIONS.map((section) => {
          const progress = sectionProgress(section, checklist, phase);
          const open = openSection === section.id;
          return (
            <div
              key={section.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-3 text-left"
                onClick={() =>
                  setOpenSection((current) =>
                    current === section.id ? "" : section.id,
                  )
                }
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{section.title}</p>
                  <p className="text-xs text-slate-500">
                    {progress.done}/{progress.total} gesetzt
                    {section.hint ? ` · ${section.hint}` : ""}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-slate-400 transition",
                    open ? "rotate-180" : null,
                  )}
                />
              </button>
              {open ? (
                <div className="space-y-3 border-t border-slate-100 px-4 py-3">
                  <Button
                    type="button"
                    size="md"
                    variant="secondary"
                    disabled={readonlyLocked || pending}
                    onClick={() => markSectionOk(section.id)}
                  >
                    Sektion komplett auf OK setzen
                  </Button>
                  {section.items.map((item) => (
                    <div
                      key={item.key}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                    >
                      <p className="mb-2 text-sm font-medium text-slate-900">
                        {item.label}
                      </p>
                      <OkDefToggle
                        value={checklist[item.key]?.[phase] ?? null}
                        disabled={readonlyLocked || pending}
                        onChange={(next) =>
                          setChecklist((prev) => ({
                            ...prev,
                            [item.key]: {
                              handover: prev[item.key]?.handover ?? null,
                              return: prev[item.key]?.return ?? null,
                              [phase]: next,
                            },
                          }))
                        }
                      />
                      {item.qtyKey === "bike_rails" ? (
                        <input
                          type="number"
                          inputMode="numeric"
                          value={bikeRails}
                          disabled={readonlyLocked || pending}
                          onChange={(e) => setBikeRails(e.target.value)}
                          placeholder="Anzahl Schienen"
                          className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                        />
                      ) : null}
                      {item.qtyKey === "chairs" ? (
                        <input
                          type="number"
                          inputMode="numeric"
                          value={chairs}
                          disabled={readonlyLocked || pending}
                          onChange={(e) => setChairs(e.target.value)}
                          placeholder="Anzahl Stühle"
                          className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">
          {phase === "handover"
            ? "Vorschäden / offene Schäden"
            : "Rücknahme: Schäden / Mängel"}
        </h2>
        <p className="text-xs text-slate-500">
          Nur Text – keine Skizzen oder Fotos. Offene Schäden am Fahrzeug
          werden mit angezeigt.
        </p>

        {openDamages.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Offen am Fahrzeug
            </p>
            <ul className="space-y-2">
              {openDamages.map((damage) => (
                <li
                  key={damage.id}
                  className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm"
                >
                  <p className="font-semibold text-slate-900">
                    {damageKindLabel(damage.kind)} ·{" "}
                    {damageStatusLabel(damage.status)}
                  </p>
                  <p className="text-slate-700">{damage.note || "–"}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDateDe(damage.created_at)}
                    {damage.booking_id === booking.id
                      ? " · diese Buchung"
                      : null}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Keine offenen Schäden am Fahrzeug.
          </p>
        )}

        {!readonlyLocked ? (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-sm font-semibold text-slate-900">
              {phase === "handover"
                ? "Vorschaden eintragen"
                : "Schaden / Mangel eintragen"}
            </p>
            {phase === "return" ? (
              <select
                value={markerType}
                onChange={(e) =>
                  setMarkerType(e.target.value as HandoverIssueType)
                }
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                {RETURN_ISSUE_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            ) : null}
            <textarea
              value={markerNote}
              onChange={(e) => setMarkerNote(e.target.value)}
              rows={3}
              placeholder="z. B. Kratzer Stoßstange hinten links, Delle Tür Beifahrer…"
              className="min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <Button type="button" disabled={pending} onClick={saveMarker}>
              Eintragen
            </Button>
          </div>
        ) : null}

        {phaseMarkers.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              In diesem Protokoll
            </p>
            <ul className="space-y-2">
              {phaseMarkers.map((marker) => (
                <li
                  key={marker.id}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <p className="font-semibold text-slate-900">
                    #{marker.marker_no}
                    {marker.is_readonly ? " · übernommen" : " · neu"}
                    {marker.issue_type ? ` · ${marker.issue_type}` : ""}
                  </p>
                  <p className="text-slate-700">{marker.note || "–"}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {phase === "handover" ? (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Rückgabe spätestens
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="date"
              value={returnDueDate}
              disabled={readonlyLocked || pending}
              onChange={(e) => setReturnDueDate(e.target.value)}
              className="min-h-12 rounded-xl border border-slate-200 px-3"
            />
            <input
              type="time"
              value={returnDueTime}
              disabled={readonlyLocked || pending}
              onChange={(e) => setReturnDueTime(e.target.value)}
              className="min-h-12 rounded-xl border border-slate-200 px-3"
            />
          </div>
          <p className="text-sm text-slate-700">
            Mit meiner Unterschrift bestätige ich die Vollständigkeit u.
            Funktionstüchtigkeit des unbeschädigten Mietfahrzeuges.
          </p>
          {!readonlyLocked ? <SignaturePad onChange={setSignature} /> : null}
          {protocol.handover_signature_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={protocol.handover_signature_url}
              alt="Unterschrift Übergabe"
              className="max-h-28 rounded-xl border border-slate-200 bg-white"
            />
          ) : null}
        </section>
      ) : (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Kautionsrückzahlung
          </h2>
          <p className="text-sm text-slate-600">
            Die Kaution soll auf folgendes Konto zurück überwiesen werden:
          </p>
          <label className="block text-sm">
            <span className="font-medium">Kontoinhaber</span>
            <input
              value={depositHolder}
              disabled={readonlyLocked || pending}
              onChange={(e) => setDepositHolder(e.target.value)}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">IBAN</span>
            <input
              value={depositIban}
              disabled={readonlyLocked || pending}
              onChange={(e) => setDepositIban(formatIban(e.target.value))}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3 font-mono"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Kaution (€)</span>
            <input
              type="number"
              inputMode="decimal"
              value={depositAmount}
              disabled={readonlyLocked || pending}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3"
            />
          </label>
          {!readonlyLocked ? (
            <>
              <p className="text-sm text-slate-700">
                Unterschrift des verantwortlichen Mietkunden (Rücknahme)
              </p>
              <SignaturePad onChange={setSignature} />
            </>
          ) : null}
          {protocol.return_signature_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={protocol.return_signature_url}
              alt="Unterschrift Rücknahme"
              className="max-h-28 rounded-xl border border-slate-200 bg-white"
            />
          ) : null}

          {protocol.status === "completed" ? (
            <form
              className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              onSubmit={(event) => {
                event.preventDefault();
                const fd = new FormData(event.currentTarget);
                fd.set("protocol_id", protocol.id);
                fd.set("booking_id", booking.id);
                startTransition(async () => {
                  const result = await updateDepositStatusAction(fd);
                  if (result.error) setError(result.error);
                  else {
                    setFlash(result.success ?? "Gespeichert.");
                    router.refresh();
                  }
                });
              }}
            >
              <p className="text-sm font-semibold text-slate-900">
                Intern: Kautionsstatus
              </p>
              <select
                name="deposit_status"
                defaultValue={protocol.deposit_status}
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3"
              >
                <option value="offen">Offen</option>
                <option value="zurueckueberwiesen">Zurücküberwiesen</option>
              </select>
              <input
                type="date"
                name="deposit_refunded_at"
                defaultValue={protocol.deposit_refunded_at ?? ""}
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3"
              />
              <Button type="submit" disabled={pending}>
                Status speichern
              </Button>
              <p className="text-xs text-slate-500">
                Stand: {protocol.deposit_status}
                {protocol.deposit_refunded_at
                  ? ` · ${formatDateDe(protocol.deposit_refunded_at)}`
                  : ""}
              </p>
            </form>
          ) : null}
        </section>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={pending || readonlyLocked}
            onClick={saveFields}
          >
            Speichern
          </Button>
          {!readonlyLocked ? (
            <Button type="button" disabled={pending} onClick={signPhase}>
              {phase === "handover"
                ? "Übergabe unterschreiben"
                : "Rücknahme unterschreiben"}
            </Button>
          ) : null}
          <Link
            href={`/admin/bookings/${booking.id}`}
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-4 text-sm font-semibold"
          >
            Zur Buchung
          </Link>
        </div>
      </div>
    </div>
  );
}
