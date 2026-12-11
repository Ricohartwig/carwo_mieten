-- Jährliche Fahrzeugprüfungen: letztes Durchführungsdatum
alter table public.vehicles
  add column if not exists tuev_at date,
  add column if not exists gaspruefung_at date,
  add column if not exists dichtheit_at date,
  add column if not exists durchsicht_at date;

comment on column public.vehicles.tuev_at is 'Letzte TÜV-Prüfung (jährlich Pflicht)';
comment on column public.vehicles.gaspruefung_at is 'Letzte Gasprüfung (jährlich Pflicht)';
comment on column public.vehicles.dichtheit_at is 'Letzte Dichtheitsprüfung (jährlich Pflicht)';
comment on column public.vehicles.durchsicht_at is 'Letzte Durchsicht (jährlich Pflicht)';
