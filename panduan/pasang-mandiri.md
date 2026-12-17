# Pasang Lamarin sendiri

Panduan ini mengantarmu dari nol sampai aplikasi bisa dibuka di HP. Perkiraan waktu: satu jam. Semuanya gratis.

Kamu akan membuat tiga hal: **database** (Supabase), **kode di akunmu** (GitHub), dan **tempat aplikasi berjalan** (Vercel).

## 1. Buat project Supabase
1. Daftar atau masuk di [supabase.com](https://supabase.com), lalu **New project**.
2. Beri nama (mis. `lamarin`), buat sandi database (simpan), dan pilih region terdekat (Singapore untuk Indonesia).
3. Tunggu sampai project siap (sekitar 1 sampai 2 menit).

## 2. Buat tabel-tabelnya
1. Di Supabase buka **SQL Editor** > **New query**.
2. Buka berkas [`supabase/setup.sql`](../supabase/setup.sql) di repo ini, salin **seluruh isinya**, tempel, lalu **Run**.
3. Harus muncul "Success". Jalankan berkas ini **sekali saja**.

## 3. Daftarkan emailmu
Hanya email yang terdaftar yang boleh masuk. Di SQL Editor (query baru):

```sql
insert into private.allowed_emails (email) values ('emailmu@gmail.com');
```

Ganti dengan emailmu. Lamarin untuk satu orang, jadi hanya satu email yang bisa didaftarkan. Kalau temanmu juga mau, dia memasang Lamarin sendiri.

## 4. Buat akun login
1. **Authentication > Users > Add user > Create new user.**
2. Isi email yang sama dan sebuah sandi, centang **Auto Confirm User**.
3. **Authentication > Sign In / Providers** (atau *Settings*), matikan **Allow new users to sign up**, supaya orang lain tidak bisa mendaftar.

## 5. Ambil kunci Supabase
**Project Settings > API**, catat dua nilai:
- **Project URL** (`https://xxxx.supabase.co`)
- **anon / publishable key**

Kunci `service_role` / `secret` jangan dipakai dulu dan jangan disebar. Itu hanya untuk fitur opsional.

## 6. Salin kode ke akunmu
1. Di halaman repo ini klik **Fork**.
2. Di komputermu:
   ```bash
   git clone https://github.com/NAMAMU/lamarin.git
   cd lamarin
   cp .env.example .env.local
   ```
3. Buka `.env.local` dan isi tiga baris ini dulu:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ALLOWED_EMAIL=emailmu@gmail.com
   ```
   Tanpa tanda kutip dan tanpa spasi di sekitar `=`.

## 7. Coba di komputer
```bash
npm install
npm run dev
```
Buka `http://localhost:3000` dan masuk dengan email dan sandi dari langkah 4. Kalau berhasil, kamu melihat Beranda yang masih kosong.

## 8. Pasang di Vercel
1. Daftar atau masuk di [vercel.com](https://vercel.com) dengan akun GitHub.
2. **Add New > Project**, pilih repo `lamarin` hasil fork-mu, **Import**.
3. Di **Environment Variables**, isi variabel yang sama dengan `.env.local` (kecuali `SUPABASE_SERVICE_ROLE_KEY`, yang hanya perlu di Vercel kalau memakai pengingat harian). Tip: Vercel punya tombol **Import .env** yang menerima isi berkas, jadi tidak perlu mengetik satu-satu.
4. Klik **Deploy**. Setelah selesai kamu mendapat alamat `https://namamu.vercel.app`.

## 9. Beri tahu Supabase alamat barunya
Tanpa ini, login dari alamat Vercel akan gagal.
1. Supabase > **Authentication > URL Configuration**.
2. **Site URL**: alamat Vercel-mu.
3. **Redirect URLs**: tambahkan `https://namamu.vercel.app/**`. Alamat `http://localhost:3000/**` boleh tetap ada untuk pengembangan.

## 10. Pasang di HP
- **Android (Chrome):** buka alamat Vercel-mu, menu ⋮ > **Instal aplikasi**.
- **iPhone (Safari):** Bagikan > **Tambahkan ke Layar Utama**.

Ikon Lamarin muncul di layar utama dan terbuka seperti aplikasi biasa. Saat nanti ada versi baru, muncul tombol **Perbarui** di atas layar, tanpa perlu menghapus dan memasang ulang.

## Berikutnya
Fitur opsional (isi otomatis, login Google, Google Calendar, notifikasi) ada di [`opsional.md`](opsional.md).

## Memperbarui ke versi baru
Ambil perubahan terbaru dari repo asli ke fork-mu (tombol **Sync fork** di GitHub). Vercel otomatis memasang ulang. Kalau ada berkas baru di `supabase/migrations/`, jalankan isinya di SQL Editor berurutan.

### Pembaruan "satu email" (migrasi `0008_satu_email.sql`)
Mulai versi ini, satu pemasangan Lamarin hanya untuk **satu email**. Kalau `ALLOWED_EMAIL` kosong atau berisi lebih dari satu email, **semua login ditolak**. Lakukan ini **sebelum** menekan Sync fork:

1. **Kalau ada orang lain yang ikut memakai Lamarin-mu**, minta dia mengunduh daftar lamarannya dulu (**Lainnya > Ekspor CSV**). Setelah pembaruan, akunnya tidak bisa masuk lagi. Dia bisa memasang Lamarin sendiri.
2. Di **Vercel > Settings > Environment Variables**, pastikan `ALLOWED_EMAIL` berisi **satu email saja** (emailmu), tanpa koma.
3. Di Supabase **SQL Editor**, jalankan isi [`supabase/migrations/0008_satu_email.sql`](../supabase/migrations/0008_satu_email.sql).
   Kalau muncul pesan bahwa `private.allowed_emails` berisi lebih dari satu email pemilik, sisakan emailmu saja, lalu jalankan berkas itu lagi:
   ```sql
   delete from private.allowed_emails where lower(email) <> lower('emailmu@gmail.com') and not demo;
   ```
4. **Sync fork**, lalu tunggu Vercel selesai memasang ulang.
5. Masuk seperti biasa. Kalau ditolak, cek lagi bahwa email di `ALLOWED_EMAIL` dan di `private.allowed_emails` sama persis.

Kalau kamu juga menjalankan deploy demo, `ALLOWED_EMAIL` di project demo diisi email demo (lihat [`demo.md`](demo.md)).
