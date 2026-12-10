-- AdBlue-/Blue-Füllstand im Übergabe-/Rücknahmeprotokoll
alter table public.handover_protocols
  add column if not exists handover_blue text,
  add column if not exists return_blue text;
