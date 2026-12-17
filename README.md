# Lamarin

![Lisensi MIT](https://img.shields.io/badge/lisensi-MIT-2f9e5b?style=flat-square)
![Data di Supabase milikmu](https://img.shields.io/badge/data-Supabase%20milikmu-3ecf8e?style=flat-square)
![Bisa dipasang di HP (PWA)](https://img.shields.io/badge/aplikasi-PWA-5a0fc8?style=flat-square)
![Gratis di Vercel Hobby](https://img.shields.io/badge/hosting-gratis-black?style=flat-square)

**Lamarin** adalah pelacak lamaran kerja pribadi. Catat lamaran, pantau tahap seleksi, dan cek jadwal wawancara. Kedua versi bisa ditambahkan ke layar utama HP.

Pada versi lengkap, data tersimpan di **project Supabase milikmu sendiri**. Tidak ada langganan, dan kamu bisa membuka tabelnya kapan saja.

Gratis dan terbuka (lisensi MIT).

**[Demo Lite interaktif](https://lamarin.vixelcreative.codes/lite/?demo=1)** · **[Demo versi lengkap](https://demo-lamarin.vixelcreative.codes)** (baca-saja) · **[Pasang sendiri gratis](panduan/pasang-mandiri.md)** · **[Minta bantuan pemasangan](https://lamarin.vixelcreative.codes/#bantuan)** · **[Situs](https://lamarin.vixelcreative.codes)**

### Pilih versi

- **[Lite](https://lamarin.vixelcreative.codes/lite/)** cocok kalau kamu ingin langsung mulai di satu perangkat. Gunakan profil browser pribadi karena siapa pun yang membukanya bisa membaca catatanmu. Cadangkan data sebelum menghapus data situs atau berganti HP.
- **[Versi lengkap](https://lamarin.vixelcreative.codes/panduan/#akun)** cocok kalau kamu bergantian memakai HP dan laptop. Siapkan sekitar satu jam untuk pemasangan mandiri. Kamu mengelola akun dan pembaruan sendiri. Setelah masuk, buka **Lainnya → Cek pemasangan**.

| Kebutuhan | Lite | Versi lengkap |
|---|---|---|
| Mulai pakai | Langsung buka di browser pribadi. Tanpa akun. | Siapkan GitHub, Supabase, dan Vercel. Masuk dengan satu email. |
| Penyimpanan | Di browser dan perangkat yang kamu pakai. | Di Supabase milikmu. Data yang sama bisa dibuka dari HP dan laptop. |
| Tanpa internet | Bisa membaca dan mengedit setelah Lite siap offline. | Bisa membaca halaman yang sudah tersimpan. Perubahan perlu internet. |
| Mencatat lowongan | Isi sendiri posisi, perusahaan, dan catatan. | Isi manual atau gunakan Gemini untuk membaca teks dan tautan lowongan. |
| Status dan statistik | 12 tahap dan ringkasan jumlah lamaran serta tingkat respons. | Tambah status sendiri, lihat riwayat dan bandingkan respons per sumber. |
| Jadwal | Satu jadwal per lamaran, tanpa notifikasi. | Beberapa jadwal per lamaran. Notifikasi dan Google Calendar bisa diaktifkan. |
| Pesan dan CV | Draf pesan follow-up. Tautan CV bisa ditulis di catatan. | Template pesan dan catatan versi CV yang dikirim ke tiap perusahaan. |
| Pindah perangkat | Ekspor JSON lalu pulihkan di Lite tujuan. Keduanya tidak tersinkron otomatis. | Masuk di perangkat lain dengan akun yang sama. |
| Ekspor | CSV untuk spreadsheet dan JSON untuk cadangan Lite. | CSV untuk daftar lamaran. Belum bisa memulihkan JSON Lite langsung. |

**Demo hanya untuk mencoba.** Demo Lite kembali ke data contoh saat halaman dimuat ulang. Demo versi lengkap hanya bisa dibaca. Jangan masukkan data pribadi ke demo.

Untuk hosting Lite mandiri, ekstrak [lamarin-lite.zip](landing/lamarin-lite.zip) di hosting statis HTTPS. Untuk melihat fitur yang sedang dipertimbangkan, buka [riwayat dan rencana](https://lamarin.vixelcreative.codes/pembaruan/). Bagian selanjutnya membahas versi lengkap.

<table>
  <tr>
    <td width="25%" valign="top"><img src="panduan/gambar/beranda.png" alt="Beranda: jumlah lamaran aktif, sebaran per tahap, perlu follow-up, dan jadwal terdekat"></td>
    <td width="25%" valign="top"><img src="panduan/gambar/lamaran.png" alt="Daftar lamaran dikelompokkan per tahap"></td>
    <td width="25%" valign="top"><img src="panduan/gambar/detail.png" alt="Detail lamaran dengan perjalanan dan tombol pesan"></td>
    <td width="25%" valign="top"><img src="panduan/gambar/kalender.png" alt="Kalender semua jadwal dan batas lowongan"></td>
  </tr>
  <tr>
    <td align="center"><sub>Beranda</sub></td>
    <td align="center"><sub>Lamaran</sub></td>
    <td align="center"><sub>Detail dan perjalanan</sub></td>
    <td align="center"><sub>Kalender</sub></td>
  </tr>
</table>

<p align="center"><img src="panduan/gambar/komputer.png" alt="Tampilan di komputer dengan sidebar" width="100%"></p>

Data pada gambar adalah contoh fiktif.

**[Cara pasang](#cara-pasang-sendiri-gratis-sekitar-satu-jam)** · **[Fitur](#fitur-utama)** · **[Kalau macet](#kalau-macet)** · **[Ikut berkontribusi](CONTRIBUTING.md)**

> Tampilan aplikasi berbahasa Indonesia. Semua teks ada di `src/` dan mudah diterjemahkan.

## Cocok untuk siapa?
- Pencari kerja yang melamar ke banyak tempat (JobStreet, Glints, LinkedIn, Threads, email langsung) dan mulai lupa mana yang sudah dihubungi.
- Orang yang ingin tahu **mana yang perlu di-follow-up** dan **lowongan mana yang segera tutup** tanpa membuka sheet berpuluh-puluh baris.
- Siapa pun yang tidak mau datanya tertahan di aplikasi lain.

Batasan yang perlu kamu ketahui sebelum memilih:
- **Satu instalasi untuk satu orang.** Akses dibatasi ke satu email, yaitu emailmu. Kalau temanmu juga mau, dia memasang Lamarin sendiri di akun Supabase dan Vercel-nya, jadi datanya benar-benar miliknya.
- **Offline hanya untuk membaca.** Halaman yang pernah dibuka bisa dilihat tanpa sinyal, tapi mengubah data butuh internet.
- **Isi otomatis memakai Gemini** (opsional, gratis di Google AI Studio). Tanpa kunci Gemini, lamaran tetap bisa ditambah dengan mengisi kolomnya sendiri.
- **Pemasangan mandiri butuh ketelitian mengikuti langkah**, tapi tidak perlu bisa pemrograman.

## Fitur utama
| | |
|---|---|
| **Tempel lalu isi** | Link, teks lowongan, atau postingan Threads dibaca Gemini menjadi posisi, perusahaan, gaji, lokasi, dan syarat. Nomor HP dan email dibuang dulu sebelum teks dikirim ke AI. |
| **Tahap dan status sendiri** | 12 tahap bawaan dari "Belum dilamar" sampai "Diterima". Tambah status dan sumber lowongan buatanmu sendiri, lengkap dengan warna. |
| **Perjalanan tiap lamaran** | Tonggak tanggal terisi otomatis saat tahap berganti, plus riwayat pesan, dokumen, dan catatan. |
| **Kalender dan jadwal** | Satu kalender untuk semua lamaran: tes, interview, follow-up, dan batas lowongan. Bisa diekspor `.ics`, atau disinkronkan otomatis ke Google Calendar. |
| **Pesan siap pakai** | Template dengan variabel (`{perusahaan}`, `{posisi}`, ...) yang bisa disalin atau dibuka langsung di WhatsApp dan email. Aplikasi tidak pernah mengirim pesan sendiri. |
| **Dokumen** | Simpan link Google Drive tiap versi CV dan portofolio, dan lihat dipakai di lamaran mana. |
| **Statistik yang bisa diketuk** | Tingkat respons, sebaran per tahap, per sumber, dan per prioritas. Ketuk untuk melihat rinciannya. |
| **Pengingat** | Notifikasi push harian untuk follow-up, lowongan segera tutup, dan jadwal terdekat (opsional). |
| **Aplikasi di HP** | Bisa dipasang ke layar utama, mode gelap dan terang, pemberitahuan saat ada versi baru. |
| **Privat** | Login Google atau email dan sandi, dibatasi ke satu email. Row Level Security di semua tabel. |

## Cara pasang sendiri (gratis, sekitar satu jam)

Kamu bisa mengikuti panduan gratis atau [minta bantuan Vixel Creative](https://lamarin.vixelcreative.codes/#bantuan) dengan membayar seikhlasnya. Aplikasi dan data tetap di akun milikmu. Untuk fitur tambahan atau tampilan khusus, [diskusikan kebutuhan dan biayanya](https://lamarin.vixelcreative.codes/#custom).

### Sebelum mulai, siapkan ini
- [ ] **Akun Supabase** (gratis), tempat datamu disimpan.
- [ ] **Akun GitHub** (gratis), untuk menyalin repo ini ke akunmu.
- [ ] **Akun Vercel** (gratis, paket Hobby), tempat aplikasinya "ditaruh" supaya bisa dibuka dari HP.
- [ ] **Laptop atau komputer** dengan Node.js 20 ke atas, dan **HP** untuk memasang aplikasinya.
- [ ] Waktu sekitar **satu jam** tanpa terburu-buru.

Panduan lengkap dengan penjelasan setiap langkah ada di **[`panduan/pasang-mandiri.md`](panduan/pasang-mandiri.md)**. Ini versi ringkasnya.

### Langkah ringkas
1. **Buat project Supabase**, lalu di **SQL Editor** tempel dan jalankan seluruh isi [`supabase/setup.sql`](supabase/setup.sql).
2. **Daftarkan emailmu** di SQL Editor (hanya satu email; database menolak email kedua):
   ```sql
   insert into private.allowed_emails (email) values ('emailmu@gmail.com');
   ```
3. **Buat akun login:** Authentication > Users > *Add user* (email dan sandi, centang auto-confirm), lalu matikan *Allow new users to sign up*.
4. **Salin repo ini** (*fork*) ke akun GitHub-mu, lalu salin `.env.example` menjadi `.env.local` dan isi minimal: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `ALLOWED_EMAIL` (satu email saja, sama dengan langkah 2).
5. **Coba di komputermu:**
   ```bash
   npm install
   npm run dev
   ```
   Buka `http://localhost:3000` dan masuk dengan akun dari langkah 3.
6. **Pasang di Vercel:** *Add New > Project*, pilih repo-mu, isi variabel lingkungan yang sama dengan `.env.local`, lalu *Deploy*. Pengecualian: `SUPABASE_SERVICE_ROLE_KEY` hanya diisi di Vercel kalau kamu memakai pengingat harian.
7. **Beri tahu Supabase alamat barunya:** Authentication > URL Configuration, isi Site URL dengan alamat Vercel-mu dan tambahkan `https://alamatmu.vercel.app/**` ke Redirect URLs.
8. **Pasang di HP:** buka alamat Vercel-mu, lalu *Tambahkan ke layar utama* (di iPhone: Safari > Bagikan > Tambahkan ke Layar Utama).

Selesai. Tambah lamaran pertamamu lewat tombol **+**.

### Yang opsional (bisa menyusul)
| Fitur | Yang dibutuhkan |
|---|---|
| Isi otomatis dari link atau teks | `GEMINI_API_KEY` dari [Google AI Studio](https://aistudio.google.com/) |
| Login dengan Google | Aktifkan provider Google di Supabase dan isi Client ID dan Secret dari Google Cloud |
| Sinkron Google Calendar | `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`, plus Calendar API di Google Cloud |
| Notifikasi push dan pengingat harian | `npm run vapid` untuk membuat kunci, `CRON_SECRET`, dan `SUPABASE_SERVICE_ROLE_KEY` di Vercel |
| Impor dari spreadsheet lama | `npm run impor`, lihat `data/sheet-export.example.json` |

Langkah rinci tiap fitur opsional ada di [`panduan/opsional.md`](panduan/opsional.md).

### Istilah yang mungkin asing
<details>
<summary>Klik untuk membuka penjelasan singkat</summary>

- **Supabase**: layanan database gratis. Di sinilah semua lamaranmu disimpan.
- **SQL Editor**: kotak di Supabase untuk menempel dan menjalankan perintah database. Kamu hanya perlu menempel isi berkas yang disediakan.
- **Fork**: menyalin repo ini ke akun GitHub-mu sendiri, supaya kamu bisa memakainya tanpa mengubah yang asli.
- **Vercel**: tempat gratis untuk menaruh aplikasi web supaya bisa dibuka dari mana saja.
- **Variabel lingkungan**: kolom isian di Vercel untuk memberi tahu aplikasi kunci dan alamat yang dibutuhkan.
- **PWA**: aplikasi web yang bisa dipasang di layar utama HP dan terasa seperti aplikasi biasa.

</details>

### Sudah memasang versi lama?
Versi terbaru membatasi satu pemasangan ke **satu email**. Sebelum menekan Sync fork, isi `ALLOWED_EMAIL` di Vercel dengan satu email saja, lalu jalankan migrasi `0008_satu_email.sql`. Langkahnya ada di [`panduan/pasang-mandiri.md`](panduan/pasang-mandiri.md#pembaruan-satu-email-migrasi-0008_satu_emailsql).

## Kalau macet
- **Tidak bisa masuk:** pastikan emailmu ada di `private.allowed_emails` dan di `ALLOWED_EMAIL`. Tulisannya harus sama persis, dan `ALLOWED_EMAIL` hanya boleh berisi satu email. Kalau kosong atau berisi lebih dari satu, semua login ditolak.
- **Login Google kembali ke halaman login atau `localhost`:** alamat aplikasimu belum ada di *Redirect URLs* Supabase (langkah 7).
- **Muncul error saat menyimpan lamaran:** kemungkinan ada migrasi yang belum dijalankan. Jalankan `supabase/setup.sql` **sekali saja** di project yang masih kosong. Kalau muncul error "already exists", berarti sebagian sudah pernah dijalankan: jalankan hanya berkas di `supabase/migrations/` yang belum.
- **Isi otomatis gagal:** cek `GEMINI_API_KEY`.
- **Notifikasi tidak muncul:** harus lewat https. Di iPhone, aplikasi harus dipasang dulu ke layar utama. Lihat [`panduan/opsional.md`](panduan/opsional.md).

Masih buntu? Buka [Issues](../../issues) di repo ini. Sebutkan langkah mana yang macet dan apa yang tampil di layar. Jangan menyertakan kunci, sandi, atau data lamaranmu.

## Untuk pengembang
- Demo interaktif memakai halaman Lite dengan `?demo=1`. Data fiktif hanya ada di memori halaman. Demo Supabase tetap baca-saja.
- Uji Lite memakai `node scripts/uji-lite.mjs`. Gunakan `CHROME_PATH` jika Chrome tidak ada di `/usr/bin/google-chrome`. Setelah mengubah aset, naikkan versi cache di `landing/lite/sw.js` lalu jalankan `bash scripts/paket-lite.sh` (perlu zip).
- Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · shadcn/ui (Radix) · Supabase (Postgres, Auth, Realtime) · Gemini API.
- `npm run dev`, `npm run lint`, `npm run build`.
- Data contoh dan screenshot: `npm run demo:isi` mengisi akun demo dengan data fiktif, lalu `npm run demo:foto` mengambil gambar di `panduan/gambar/` (langkahnya ada di komentar atas `scripts/ambil-screenshot.mjs`).
- Tata letak: `src/app/(app)/` layar setelah login, `src/components/` komponen (dengan `ui/` untuk dasar shadcn), `src/lib/` konstanta, format, dan klien Supabase, `supabase/migrations/` skema dan RLS.
- Pedoman tampilan dan pola interaksi: [`docs/DESIGN.md`](docs/DESIGN.md).

Saran dan perbaikan disambut lewat Issues atau Pull Request. Baca [`CONTRIBUTING.md`](CONTRIBUTING.md) dulu.

## Keamanan
Menemukan celah? Jangan buka issue publik. Lihat [`SECURITY.md`](SECURITY.md).

## Lisensi
MIT. Lihat [`LICENSE`](LICENSE). Hak cipta (c) 2026 amdwildanabdillah.
