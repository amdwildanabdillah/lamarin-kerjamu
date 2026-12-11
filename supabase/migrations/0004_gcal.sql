-- Sambungan Google Calendar (opsional). Menyimpan refresh token milik pengguna sendiri.
create table if not exists public.google_calendar (
  user_id uuid primary key references auth.users(id) on delete cascade,
  refresh_token text not null,
  calendar_id text,
  connected_at timestamptz not null default now(),
  last_sync timestamptz
);
alter table public.google_calendar enable row level security;
drop policy if exists "pemilik" on public.google_calendar;
create policy "pemilik" on public.google_calendar for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
