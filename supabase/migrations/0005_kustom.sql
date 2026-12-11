-- Daftar sumber lowongan dan status buatan pengguna. Status kustom memakai tahap dasar bawaan sebagai "induk"
-- (supaya hitungan aktif, respons, dan pengingat tetap benar), lalu menampilkan namanya sendiri lewat tahap_label.
create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama text not null,
  urutan int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, nama)
);

create table if not exists public.custom_stages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama text not null,
  basis text not null check (basis in (
    'Belum dilamar', 'Sudah dilamar', 'Follow-up', 'Dihubungi HR', 'Screening HR',
    'Tes / Psikotes', 'Interview HR', 'Interview User', 'Offering', 'Diterima', 'Ditolak', 'Dilewati'
  )),
  urutan int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, nama)
);

alter table public.applications add column if not exists tahap_label text;

alter table public.sources enable row level security;
alter table public.custom_stages enable row level security;
drop policy if exists "pemilik" on public.sources;
create policy "pemilik" on public.sources for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "pemilik" on public.custom_stages;
create policy "pemilik" on public.custom_stages for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
