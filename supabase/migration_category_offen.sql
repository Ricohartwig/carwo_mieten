-- Mietklasse optional: Platzhalter "offen" bis Rico zuordnet (Import carwo.de)
-- category bleibt NOT NULL → "offen" als neutraler Platzhalter

alter table public.vehicles
  drop constraint if exists vehicles_category_check;

alter table public.vehicles
  add constraint vehicles_category_check
  check (category in (
    'V1', 'A1', 'A2', 'T1', 'T2', 'T3', 'I1', 'C1', 'C2', 'C3', 'offen'
  ));
