-- Langganan push per perangkat + preferensi notifikasi. Jalankan di Supabase > SQL Editor.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notif_followup boolean not null default true,
  notif_deadline boolean not null default true,
  notif_jadwal boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists "pemilik" on public.push_subscriptions;
create policy "pemilik" on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "pemilik" on public.user_settings;
create policy "pemilik" on public.user_settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
