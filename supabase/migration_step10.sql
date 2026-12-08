-- Prompt 10: 1-Klick Google-Bewertungs-Filter (Review-Router)
-- Additive Migration – bestehende Daten bleiben erhalten.

-- ---------------------------------------------------------------------------
-- reviews_feedback
-- ---------------------------------------------------------------------------
create table if not exists public.reviews_feedback (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  redirected_to_google boolean not null default false,
  feedback_text text,
  contact_requested boolean not null default false,
  status text not null default 'neu' check (status in ('neu', 'bearbeitet')),
  created_at timestamptz not null default now()
);

create index if not exists reviews_feedback_booking_id_idx
  on public.reviews_feedback (booking_id);

create index if not exists reviews_feedback_status_idx
  on public.reviews_feedback (status);

-- Analog zur bestehenden Public-Schema-Policy: sonst permission denied in Production
grant select, insert, update, delete on table public.reviews_feedback to anon;
grant select, insert, update, delete on table public.reviews_feedback to authenticated;
grant select, insert, update, delete on table public.reviews_feedback to service_role;
