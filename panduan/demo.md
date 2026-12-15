# Demo publik

Demo adalah deploy kedua dari repo yang sama, dengan akun baca-saja berisi data fiktif.

1. **Jalankan migrasi demo.** Tempel `supabase/migrations/0007_demo.sql` di Supabase > SQL Editor. Ini membuat aturan yang menolak tulis untuk akun demo, langsung di database.
2. **Isi data contoh.** Di komputer, dengan `.env.local` berisi URL dan service role key:
   `DEMO_PASSWORD=sandi-pilihanmu npm run demo:isi`
   Akun demo ditandai `app_metadata.demo = true`. Email demo harus ada di `private.allowed_emails` dengan tanda demo, supaya tidak dihitung sebagai email pemilik:
   `insert into private.allowed_emails (email, demo) values ('demo@lamarin.example', true);`
3. **Buat project Vercel kedua** dari repo yang sama, lalu isi env: variabel Supabase yang sama, ditambah
   `NEXT_PUBLIC_DEMO=1`, `DEMO_EMAIL=demo@lamarin.example`, `DEMO_PASSWORD` (sama dengan langkah 2), dan `ALLOWED_EMAIL` berisi email demo.
   Jangan isi `GEMINI_API_KEY`, kunci VAPID, atau Google Calendar.
4. Pasang domain, misalnya `demo-lamarin.contoh.com`. Di Supabase > Authentication > URL Configuration tambahkan domain itu ke Redirect URLs.

Halaman login akan menampilkan tombol **Coba demo**. Pengunjung masuk tanpa sandi, melihat banner mode demo, dan setiap upaya mengubah data ditolak.

**Landing page** ada di folder `landing/` (HTML statis, tanpa build). Deploy ke Cloudflare Pages atau Vercel dengan root directory `landing`.
