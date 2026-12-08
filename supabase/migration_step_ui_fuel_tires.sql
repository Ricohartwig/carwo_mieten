-- UI Redesign: Tank- & Reifendruck-Spickzettel am Fahrzeug
-- Additive Migration – bestehende Daten bleiben erhalten.

alter table public.vehicles
  add column if not exists fuel_type text,
  add column if not exists fuel_cap_side text
    check (fuel_cap_side is null or fuel_cap_side in ('links', 'rechts')),
  add column if not exists tire_pressure_front_bar numeric(4, 2),
  add column if not exists tire_pressure_rear_bar numeric(4, 2);
