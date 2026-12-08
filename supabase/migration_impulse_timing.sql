-- Reise-Impulse: relativer Zeitpunkt (Trigger-Typ + Offset) editierbar
-- Additive Migration – bestehende Daten bleiben erhalten.

alter table public.journey_impulses
  add column if not exists timing_type text,
  add column if not exists timing_offset_days int;

-- Bestehende feste Keys auf Timing-Parameter abbilden
update public.journey_impulses
set
  timing_type = case trigger_key
    when 'day_1_afternoon' then 'departure_day'
    when 'halfway' then 'halfway'
    when 'day_before_return' then 'day_before_return'
    else coalesce(timing_type, 'departure_day')
  end,
  timing_offset_days = case trigger_key
    when 'day_1_afternoon' then 0
    when 'halfway' then 0
    when 'day_before_return' then 1
    else coalesce(timing_offset_days, 0)
  end
where timing_type is null
   or timing_offset_days is null;

update public.journey_impulses
set timing_type = 'departure_day'
where timing_type is null;

update public.journey_impulses
set timing_offset_days = 0
where timing_offset_days is null;

alter table public.journey_impulses
  alter column timing_type set default 'departure_day',
  alter column timing_type set not null,
  alter column timing_offset_days set default 0,
  alter column timing_offset_days set not null;

alter table public.journey_impulses
  drop constraint if exists journey_impulses_timing_type_check;

alter table public.journey_impulses
  add constraint journey_impulses_timing_type_check
  check (
    timing_type in (
      'departure_day',
      'days_after_start',
      'halfway',
      'days_before_return',
      'day_before_return'
    )
  );

alter table public.journey_impulses
  drop constraint if exists journey_impulses_timing_offset_days_check;

alter table public.journey_impulses
  add constraint journey_impulses_timing_offset_days_check
  check (timing_offset_days >= 0 and timing_offset_days <= 365);
