-- Schaden-Chat: Thread-Nachrichten + Abschluss-Felder für damage_reports
-- Additive Migration – bestehende Meldungen bleiben erhalten.

alter table public.damage_reports
  drop constraint if exists damage_reports_status_check;

alter table public.damage_reports
  add constraint damage_reports_status_check
  check (status in ('neu', 'gesehen', 'ersatzteil_bestellt', 'geschlossen'));

alter table public.damage_reports
  add column if not exists closed_at timestamptz;

alter table public.damage_reports
  add column if not exists closed_summary text;

create table if not exists public.damage_report_messages (
  id uuid primary key default gen_random_uuid(),
  damage_report_id uuid not null
    references public.damage_reports (id) on delete cascade,
  author_role text not null
    check (author_role in ('mieter', 'mitarbeiter')),
  body text not null default '',
  photo_url text,
  created_at timestamptz not null default now(),
  constraint damage_report_messages_content_check
    check (length(trim(body)) > 0 or photo_url is not null)
);

create index if not exists damage_report_messages_report_id_idx
  on public.damage_report_messages (damage_report_id);

create index if not exists damage_report_messages_created_at_idx
  on public.damage_report_messages (created_at);

grant select, insert, update, delete on table public.damage_report_messages to anon;
grant select, insert, update, delete on table public.damage_report_messages to authenticated;
grant select, insert, update, delete on table public.damage_report_messages to service_role;

-- Bestehende Einträge als erste Mieter-Nachricht übernehmen
insert into public.damage_report_messages (
  damage_report_id,
  author_role,
  body,
  photo_url,
  created_at
)
select
  dr.id,
  'mieter',
  dr.note,
  dr.photo_url,
  dr.created_at
from public.damage_reports dr
where not exists (
  select 1
  from public.damage_report_messages m
  where m.damage_report_id = dr.id
);
