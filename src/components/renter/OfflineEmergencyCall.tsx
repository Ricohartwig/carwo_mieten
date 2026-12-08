"use client";

import {
  DEFAULT_EUROPE_COUNTRY_CODE,
  EUROPE_EMERGENCY_COUNTRIES,
  EUROPE_EMERGENCY_STORAGE_KEY,
  emergencyCallLabel,
  emergencyTelHref,
  getEuropeEmergencyCountry,
  parseStoredEuropeCountryCode,
} from "@/lib/renter/europe-emergency";
import { useEffect, useMemo, useState } from "react";

export function OfflineEmergencyCall() {
  const [countryCode, setCountryCode] = useState(DEFAULT_EUROPE_COUNTRY_CODE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = parseStoredEuropeCountryCode(
      window.localStorage.getItem(EUROPE_EMERGENCY_STORAGE_KEY),
    );
    setCountryCode(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(EUROPE_EMERGENCY_STORAGE_KEY, countryCode);
  }, [countryCode, hydrated]);

  const country = useMemo(
    () => getEuropeEmergencyCountry(countryCode),
    [countryCode],
  );
  const label = emergencyCallLabel(country.emergencyNumber);

  return (
    <div className="grid gap-2">
      <label className="flex w-full flex-col gap-1.5 text-[15px] text-slate-700">
        <span className="font-medium text-carwo-ink">Land in Europa</span>
        <select
          value={countryCode}
          onChange={(event) => setCountryCode(event.target.value)}
          className="min-h-12 w-full rounded-2xl border border-carwo-border bg-white px-4 text-base text-carwo-ink focus:border-carwo-yellow focus:outline-none focus:ring-2 focus:ring-carwo-yellow/35"
          aria-label="Land in Europa für Notrufnummer"
        >
          {EUROPE_EMERGENCY_COUNTRIES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <a
        href={emergencyTelHref(country.emergencyNumber)}
        className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-carwo-danger px-4 text-sm font-semibold text-white"
      >
        {label}
      </a>
    </div>
  );
}
