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
