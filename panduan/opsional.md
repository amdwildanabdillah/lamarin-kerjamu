# Fitur opsional

Semua fitur di bawah ini boleh menyusul. Aplikasi sudah berfungsi tanpa satu pun dari mereka.

Setelah mengubah `.env.local`, restart `npm run dev`. Di Vercel, setelah mengubah variabel, lakukan **Redeploy** (variabel `NEXT_PUBLIC_*` ditanam saat build).

## Isi otomatis dari link atau teks (Gemini)
1. Buka [Google AI Studio](https://aistudio.google.com/) > **Get API key**.
2. Isi `GEMINI_API_KEY` di `.env.local` dan di Vercel.
3. Opsional: `GEMINI_MODEL` (bawaan `gemini-flash-latest`).

Nomor HP dan email dibuang dari teks sebelum dikirim ke Gemini.

## Login dengan Google
1. [Google Cloud Console](https://console.cloud.google.com/): buat project, lalu **Google Auth Platform** > **Clients** > **Create client** > *Web application*.
2. **Authorised redirect URIs**: `https://<ref-project>.supabase.co/auth/v1/callback` (alamat ini ada di Supabase > Authentication > Providers > Google).
3. Salin **Client ID** dan **Client Secret** ke Supabase > Authentication > Providers > **Google**, lalu aktifkan.
4. Di **Audience**, tambahkan emailmu ke *Test users* selama aplikasi masih mode Testing.
5. Di **Authorised JavaScript origins** client itu, tambahkan alamat Vercel-mu.

## Sinkron Google Calendar
Lamarin membuat kalender sendiri bernama **Lamarin** dan tidak membaca atau mengubah kalender lainmu. Setelah tersambung, agenda ikut terbarui otomatis setiap kali kamu mengubah sesuatu.
1. Di Google Cloud, aktifkan **Google Calendar API**.
2. **Data access**: tambahkan scope `https://www.googleapis.com/auth/calendar.app.created`.
3. Isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` dengan client yang sama dengan login Google di atas (di `.env.local` dan di Vercel).
4. Di aplikasi: **Kalender > Sambungkan kalender lain > Google Calendar**.

Selama aplikasi Google Cloud-mu berstatus *Testing*, layar persetujuan menampilkan peringatan "belum diverifikasi". Itu normal untuk pemakaian pribadi: **Lanjutan > Buka**.

## Notifikasi dan pengingat harian
1. Buat kunci: `npm run vapid`, lalu salin hasilnya ke `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, dan `VAPID_SUBJECT` (mis. `mailto:emailmu@contoh.com`).
2. Buat `CRON_SECRET` (teks acak panjang apa saja).
3. Untuk pengingat harian, tambahkan `SUPABASE_SERVICE_ROLE_KEY` **di Vercel saja** (Supabase > Project Settings > API). Jangan pernah menyimpannya di kode atau di repo.
4. Redeploy. Di aplikasi: **Lainnya > Notifikasi**, nyalakan saklarnya, lalu **Kirim tes**.

Catatan:
- Notifikasi hanya jalan lewat **https**, jadi di alamat Vercel (bukan `http://` di jaringan lokal).
- **iPhone:** aplikasi harus dipasang dulu ke Layar Utama dan dibuka dari ikonnya.
- Pengingat harian berjalan sekali sehari sekitar pukul 08.00 WIB lewat cron di [`vercel.json`](../vercel.json). Di paket Hobby Vercel, cron dibatasi sekali sehari.
- Pengingat hanya dikirim kalau ada yang perlu: follow-up (7 hari tanpa kabar), lowongan yang tutup hari ini atau besok, atau jadwal dalam 36 jam.

## Impor dari spreadsheet lama
1. Siapkan datamu mengikuti format `data/sheet-export.example.json`, simpan sebagai `data/sheet-export.json`.
2. Isi `SUPABASE_SERVICE_ROLE_KEY` di `.env.local` (hanya di komputermu).
3. `npm run impor` untuk uji coba, lalu `npm run impor -- --tulis` untuk menulis.

`data/sheet-export.json` tidak ikut ke repo publik.

## Mengganti sandi lewat terminal
```bash
NEW_PASSWORD='sandi-baru' npm run sandi
```
Perlu `SUPABASE_SERVICE_ROLE_KEY` di `.env.local`.
