# Berkontribusi ke Lamarin

Terima kasih sudah mau ikut. Lamarin dibuat untuk membantu pencari kerja, dan masukan dari pemakai sungguhan sangat berharga.

## Cara membantu
- **Melaporkan bug.** Buka [Issue](../../issues/new/choose) dengan templat Bug. Sertakan langkah mengulangnya, apa yang terjadi, dan apa yang kamu harapkan.
- **Mengusulkan fitur.** Buka Issue dengan templat Fitur. Ceritakan masalah yang ingin kamu selesaikan, bukan hanya solusinya.
- **Memperbaiki atau menambah.** Kirim Pull Request. Untuk perubahan besar, buka Issue dulu supaya kita sepakat arahnya sebelum kamu menghabiskan waktu.
- **Terjemahan dan dokumentasi.** Perbaikan teks dan panduan selalu disambut.

> Jangan menyertakan kunci, sandi, alamat project Supabase-mu, atau data lamaran pribadi di Issue maupun Pull Request.

## Menjalankan di komputermu
Ikuti [`panduan/pasang-mandiri.md`](panduan/pasang-mandiri.md) sampai langkah 7. Gunakan **project Supabase terpisah** untuk pengembangan, jangan yang berisi data lamaranmu yang asli.

```bash
npm install
npm run dev
```

## Sebelum mengirim Pull Request
```bash
npx tsc --noEmit
npm run lint
npm run build
```
Ketiganya harus lolos.

## Pedoman kode
- **Next.js di proyek ini versi baru dan berbeda dari yang banyak dikenal.** Baca panduan di `node_modules/next/dist/docs/` sebelum menulis kode yang menyentuh routing, server actions, atau middleware (`src/proxy.ts`).
- **Tampilan:** ikuti [`docs/DESIGN.md`](docs/DESIGN.md) (skala huruf, jarak, radius, dan pola interaksi: kapan memakai lembar bawah, menu ⋯, konfirmasi, atau toast).
- **Teks antarmuka** berbahasa Indonesia, santai dan jelas. Hindari istilah teknis di layar yang dilihat pengguna.
- **Database:** perubahan skema ditulis sebagai berkas baru di `supabase/migrations/` (nomor berikutnya), dengan RLS yang membatasi baris ke pemiliknya. Jangan mengubah migrasi lama. Setelah menambah migrasi, jalankan `scripts/gabung-sql.sh` agar `supabase/setup.sql` ikut terbarui.
- **Keamanan:** tidak ada kunci di kode. `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di sisi server atau skrip lokal, tidak pernah di komponen klien.
- Satu Pull Request untuk satu hal, dengan deskripsi singkat tentang apa dan kenapa.

## Kode etik
Dengan ikut di sini kamu setuju pada [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
