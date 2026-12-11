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
