-- Warna status kustom: nilai hue 0-360, kosong berarti ikut warna tahap dasarnya.
alter table public.custom_stages add column if not exists warna int check (warna between 0 and 360);
alter table public.applications add column if not exists tahap_warna int;
