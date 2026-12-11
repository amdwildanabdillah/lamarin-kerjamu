-- Tonggak perjalanan tiap lamaran (tanggal-tanggal penting). tanggal_lamar sudah ada sebelumnya.
alter table public.applications
  add column if not exists tgl_info date,
  add column if not exists tgl_dihubungi date,
  add column if not exists tgl_interview date,
  add column if not exists tgl_penawaran date,
  add column if not exists tgl_mulai_kerja date;
