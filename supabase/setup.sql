-- Lamarin: seluruh skema dalam satu berkas. Tempel di Supabase > SQL Editor lalu Run.
-- Jalankan SEKALI di project yang masih kosong (bukan untuk diulang). Dibuat otomatis dari supabase/migrations oleh scripts/gabung-sql.sh.

-- ===== 0001_init.sql =====
-- Lamarin: skema awal (PRD v2)
-- Jalankan sekali di Supabase SQL Editor, atau `supabase db push` kalau pakai CLI.
-- Setelah itu, daftarkan emailmu (lihat README langkah 2):
--   insert into private.allowed_emails (email) values ('emailmu@gmail.com');

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Daftar email yang boleh login. Akun Google lain ditolak saat mendaftar.
-- ---------------------------------------------------------------------------
create schema if not exists private;

create table if not exists private.allowed_emails (
  email text primary key
);

create or replace function private.enforce_allowed_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.allowed_emails a where lower(a.email) = lower(new.email)
  ) then
    raise exception 'Email % tidak diizinkan masuk Lamarin', new.email;
  end if;
  return new;
end;
$$;

grant usage on schema private to supabase_auth_admin;
grant select on private.allowed_emails to supabase_auth_admin;
grant execute on function private.enforce_allowed_email() to supabase_auth_admin;
revoke all on schema private from anon, authenticated;

drop trigger if exists lamarin_allowed_email on auth.users;
create trigger lamarin_allowed_email
  before insert on auth.users
  for each row execute function private.enforce_allowed_email();

-- ---------------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nama text not null,
  domain_email text,
  kota text,
  catatan text,
  created_at timestamptz not null default now(),
  unique (user_id, nama)
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company_id uuid references public.companies on delete set null,
  jenis text not null default 'lamar' check (jenis in ('lamar', 'remote', 'freelance')),
  posisi text not null,
  platform text,
  url text,
  tahap text not null default 'Belum dilamar' check (tahap in (
    'Belum dilamar', 'Sudah dilamar', 'Follow-up', 'Dihubungi HR', 'Screening HR',
    'Tes / Psikotes', 'Interview HR', 'Interview User', 'Offering',
    'Diterima', 'Ditolak', 'Dilewati'
  )),
  prioritas smallint check (prioritas between 1 and 4),
  lokasi text,
  mode_kerja text check (mode_kerja in ('onsite', 'remote', 'hybrid')),
  gaji_teks text,
  gaji_min bigint,
  gaji_maks bigint,
  syarat text,
  catatan text,
  batas_lowongan date,
  tanggal_lamar date,
  update_terakhir timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company_id uuid references public.companies on delete cascade,
  application_id uuid references public.applications on delete cascade,
  nama text not null,
  peran text,
  whatsapp text,
  email text,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  application_id uuid not null references public.applications on delete cascade,
  jenis text not null check (jenis in ('dibuat', 'ganti_tahap', 'pesan', 'dokumen', 'jadwal', 'catatan')),
  tahap_lama text,
  tahap_baru text,
  isi text,
  waktu timestamptz not null default now(),
  sumber text not null default 'manual' check (sumber in ('manual', 'chat_hr', 'gmail', 'impor'))
);

create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  application_id uuid not null references public.applications on delete cascade,
  jenis text not null check (jenis in ('tes', 'interview_hr', 'interview_user', 'lainnya')),
  mulai timestamptz not null,
  tempat_atau_link text,
  catatan_persiapan text,
  calendar_event_id text,
  created_at timestamptz not null default now()
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  judul text not null,
  jenis text not null check (jenis in (
    'surat_lamaran', 'perkenalan', 'balas_undangan', 'jadwal_ulang', 'follow_up',
    'terima_kasih', 'tanya_status', 'penawaran_freelance', 'menolak'
  )),
  saluran text not null default 'whatsapp' check (saluran in ('whatsapp', 'email', 'dm')),
  isi text not null,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  judul text not null,
  jenis text not null default 'cv' check (jenis in ('cv', 'portofolio', 'sertifikat', 'lainnya')),
  versi text,
  drive_url text not null,
  drive_file_id text,
  catatan text,
  created_at timestamptz not null default now()
);

create table public.application_documents (
  application_id uuid not null references public.applications on delete cascade,
  document_id uuid not null references public.documents on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  dikirim_pada timestamptz not null default now(),
  primary key (application_id, document_id)
);

create index on public.applications (user_id, tahap);
create index on public.events (application_id, waktu desc);
create index on public.schedules (user_id, mulai);
create index on public.contacts (application_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: hanya pemilik baris
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'companies', 'applications', 'contacts', 'events', 'schedules',
    'templates', 'documents', 'application_documents'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "pemilik" on public.%I', t);
    execute format(
      'create policy "pemilik" on public.%I for all to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Timeline otomatis
-- ---------------------------------------------------------------------------
create or replace function public.application_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.update_terakhir := now();
    if new.tahap is distinct from old.tahap then
      insert into public.events (user_id, application_id, jenis, tahap_lama, tahap_baru)
      values (new.user_id, new.id, 'ganti_tahap', old.tahap, new.tahap);
      if new.tahap = 'Sudah dilamar' and new.tanggal_lamar is null then
        new.tanggal_lamar := (now() at time zone 'Asia/Jakarta')::date;
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger applications_touch
  before update on public.applications
  for each row execute function public.application_touch();

create or replace function public.application_created()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.events (user_id, application_id, jenis, tahap_baru, waktu)
  values (new.user_id, new.id, 'dibuat', new.tahap, new.created_at);
  return new;
end;
$$;

create trigger applications_created
  after insert on public.applications
  for each row execute function public.application_created();

-- Aktivitas baru (pesan, catatan, dokumen, jadwal) ikut memperbarui update_terakhir
create or replace function public.event_touch_application()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.jenis in ('pesan', 'catatan', 'dokumen', 'jadwal') then
    update public.applications set update_terakhir = greatest(update_terakhir, new.waktu)
    where id = new.application_id;
  end if;
  return new;
end;
$$;

create trigger events_touch_application
  after insert on public.events
  for each row execute function public.event_touch_application();

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.applications, public.events, public.schedules;

-- ===== 0002_push.sql =====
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

-- ===== 0003_tonggak.sql =====
-- Tonggak perjalanan tiap lamaran (tanggal-tanggal penting). tanggal_lamar sudah ada sebelumnya.
alter table public.applications
  add column if not exists tgl_info date,
  add column if not exists tgl_dihubungi date,
  add column if not exists tgl_interview date,
  add column if not exists tgl_penawaran date,
  add column if not exists tgl_mulai_kerja date;

-- ===== 0004_gcal.sql =====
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

-- ===== 0005_kustom.sql =====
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

-- ===== 0006_warna.sql =====
-- Warna status kustom: nilai hue 0-360, kosong berarti ikut warna tahap dasarnya.
alter table public.custom_stages add column if not exists warna int check (warna between 0 and 360);
alter table public.applications add column if not exists tahap_warna int;

-- ===== 0007_demo.sql =====
-- Mode demo: akun yang punya app_metadata.demo = true hanya boleh MEMBACA.
-- Policy RESTRICTIVE dipadukan dengan policy "pemilik" lewat AND, jadi tulis ditolak di level database
-- walau kode aplikasi lolos. Aman dijalankan ulang.
do $$
declare t text;
begin
  foreach t in array array[
    'companies','applications','contacts','events','schedules','templates','documents',
    'application_documents','push_subscriptions','user_settings','sources','custom_stages','google_calendar'
  ] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists "demo_tolak_insert" on public.%I', t);
    execute format('drop policy if exists "demo_tolak_update" on public.%I', t);
    execute format('drop policy if exists "demo_tolak_delete" on public.%I', t);
    execute format($p$create policy "demo_tolak_insert" on public.%I as restrictive for insert to authenticated
      with check (coalesce((auth.jwt() -> 'app_metadata' ->> 'demo'), 'false') <> 'true')$p$, t);
    execute format($p$create policy "demo_tolak_update" on public.%I as restrictive for update to authenticated
      using (coalesce((auth.jwt() -> 'app_metadata' ->> 'demo'), 'false') <> 'true')$p$, t);
    execute format($p$create policy "demo_tolak_delete" on public.%I as restrictive for delete to authenticated
      using (coalesce((auth.jwt() -> 'app_metadata' ->> 'demo'), 'false') <> 'true')$p$, t);
  end loop;
end $$;

-- ===== 0008_satu_email.sql =====
-- Lamarin hanya untuk SATU email pemilik. Aman dijalankan ulang.
--
-- 1. private.allowed_emails boleh berisi paling banyak satu email pemilik (demo = false).
--    Akun demo baca-saja (lihat 0007_demo.sql dan panduan/demo.md) ditandai demo = true dan tidak dihitung.
-- 2. Email akun tidak bisa diganti ke email yang tidak terdaftar.
-- 3. Row Level Security: selain aturan "pemilik", setiap baris hanya bisa dibaca dan ditulis oleh akun
--    yang emailnya terdaftar. Akun lain yang mungkin sudah ada di auth.users tidak bisa melihat apa pun.
--
-- Kalau tabel berisi lebih dari satu email pemilik, berkas ini berhenti dengan pesan. Hapus email lain dulu:
--   delete from private.allowed_emails where lower(email) <> lower('emailmu@gmail.com') and not demo;

alter table private.allowed_emails add column if not exists demo boolean not null default false;

-- Tandai otomatis email akun demo yang sudah ada (app_metadata.demo = true hanya bisa diisi dengan service role).
update private.allowed_emails a
set demo = true
from auth.users u
where lower(u.email) = lower(a.email)
  and coalesce(u.raw_app_meta_data ->> 'demo', 'false') = 'true'
  and not a.demo;

do $$
declare n int;
begin
  select count(*) into n from private.allowed_emails where not demo;
  if n > 1 then
    raise exception 'private.allowed_emails berisi % email pemilik. Lamarin sekarang hanya untuk satu email: sisakan satu, lalu jalankan berkas ini lagi.', n;
  end if;
end $$;

create unique index if not exists allowed_emails_satu_pemilik
  on private.allowed_emails ((true)) where not demo;

revoke all on private.allowed_emails from public, anon, authenticated;

-- Penjaga pendaftaran juga berlaku saat email akun diganti.
drop trigger if exists lamarin_allowed_email_update on auth.users;
create trigger lamarin_allowed_email_update
  before update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function private.enforce_allowed_email();

-- Apakah akun yang sedang login boleh memakai data Lamarin?
create or replace function private.boleh_akses()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.allowed_emails a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and (not a.demo or coalesce(auth.jwt() -> 'app_metadata' ->> 'demo', 'false') = 'true')
  );
$$;

revoke all on function private.boleh_akses() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.boleh_akses() to authenticated;

-- Policy RESTRICTIVE dipadukan dengan policy "pemilik" lewat AND.
do $$
declare t text;
begin
  foreach t in array array[
    'companies','applications','contacts','events','schedules','templates','documents',
    'application_documents','push_subscriptions','user_settings','sources','custom_stages','google_calendar'
  ] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists "satu_email" on public.%I', t);
    execute format($p$create policy "satu_email" on public.%I as restrictive for all to authenticated
      using ((select private.boleh_akses())) with check ((select private.boleh_akses()))$p$, t);
  end loop;
end $$;
