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
