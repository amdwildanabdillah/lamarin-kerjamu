# Panduan desain Lamarin

Acuan: Apple Human Interface Guidelines (iOS 26 / macOS) dan app Worthful. Prinsip utamanya: **padat tapi lega, satu tujuan per kartu, warna hanya bila bermakna.**

## 1. Skala tipografi (px, font sistem / SF Pro)

| Peran | Ukuran / berat | Dipakai untuk |
|---|---|---|
| Judul halaman | 28 / 700 | Satu per halaman |
| Judul bagian | 17 / 600 | "Perlu follow-up", "Timeline" |
| Isi, baris daftar | 15 / 400–500 | Judul lamaran, nama baris |
| Sekunder | 13 / 400 | Perusahaan, sub-baris, label |
| Keterangan, pill | 12 / 500 | Pill status, footnote |
| Angka utama | 32 / 700 tabular | Hanya **satu** per layar (hero) |
| Angka kecil | 22 / 700 tabular | Angka di kartu bento |
| Isian form | **16** | Minimal 16 agar iOS tidak zoom saat fokus |

Aturan: tidak ada berat 800+. Angka selalu `tabular-nums`. Huruf kapital hanya untuk judul grup kecil (12px, tracking lebar).

## 2. Ruang dan bentuk

- Grid 4px. Jarak antar kartu 12, padding kartu 16, margin halaman 16 (HP) / 24 (desktop).
- Radius bersarang: kartu 20, elemen di dalamnya 12, pill dan tombol kapsul penuh, sheet 28.
- Tinggi baris daftar 52, area sentuh minimal 44 untuk kontrol utama (kontrol sekunder boleh 36 dengan area sentuh diperluas).
- Kartu tanpa border dan tanpa bayangan; pemisah memakai garis tipis menjorok. Material kaca (blur) **hanya** untuk kontrol yang melayang di atas konten (tab bar, tombol header).

## 3. Warna

- Hitam `#000` / kartu `#1c1c1e` / isi `#2c2c2e` (gelap); `#f2f2f7` / putih (terang). Satu aksen hijau (`--primary`) untuk aksi utama dan tanda "aktif".
- Warna semantik hanya untuk makna: kuning = perlu tindakan, merah = mendesak, hijau = berjalan baik.
- Pill status/prioritas/sumber memakai latar tipis + teks warna sama (kontras ≥ 4.5:1 di kedua tema). Jangan menumpuk lebih dari dua pill per kartu.
- Ikon kategori: kotak berwarna solid dengan glyph putih (seperti Pengaturan iOS), bukan lingkaran pucat.

## 4. Komposisi bento

- Mobile 2 kolom, desktop 4 kolom. Satu kartu hero (span 2), sisanya kartu kecil dengan satu angka + satu label + satu ikon.
- Kartu kecil bisa diketuk dan membawa ke daftar yang relevan. Jangan menaruh dua angka besar dalam satu layar tanpa hierarki.
- Daftar panjang memakai baris padat (bukan kartu raksasa).

## 5. Interaksi

- Setiap elemen yang bisa diketuk punya tiga keadaan: hover (hanya perangkat dengan kursor), tekan (`scale .97`), fokus-keyboard (ring).
- Ikon bereaksi: tombol menekan ikon mengecil, tab aktif "memantul" sekali, chevron bergeser saat hover.
- Gestur: sheet ditutup dengan menyeret ke bawah; tab bar bisa ditahan dan digeser. Semua aksi punya jalan alternatif tanpa gestur.
- Tombol utama form menempel di bawah layar; aksi merusak (hapus) selalu jauh dari tombol simpan dan meminta konfirmasi.
- Gerakan 150–350 ms dengan kurva pegas; hormati `prefers-reduced-motion`.

## 6. Navigasi

- Depan (tab bawah): Beranda, Lamaran, Statistik, Lainnya. Belakang (lewat Lainnya): template pesan, dokumen, tampilan, akun.
- Tombol "+" hanya muncul di Beranda dan daftar Lamaran. Halaman form menyembunyikan tab bawah.
- Desktop: sidebar kiri; konten maks 1100px.

## 7. Aksesibilitas

Kontras teks ≥ 4.5:1, label pada setiap tombol ikon, status tidak hanya dengan warna (selalu ada teks), fokus terlihat, tema gelap/terang/sistem.

## Pola interaksi: apa dipakai kapan

| Kebutuhan | Pola | Contoh di Lamarin |
|---|---|---|
| Aksi yang dilakukan tiap hari, satu ketukan | **Quick access** (tombol langsung di layar) | FAB tambah lamaran, ubin Lamar/Kontak/Jadwal, pill tahap, Salin pesan |
| Pilih satu dari beberapa, atau isi 1 sampai 4 kolom | **Bottom sheet** (bisa diseret untuk menutup) | Ganti tahap, tonggak tanggal, jadwal, kontak, composer pesan |
| Aksi jarang untuk satu item | **Menu ⋯** (popover) | Ubah, buka atau salin link, hapus di header detail |
| Isi banyak kolom, butuh fokus penuh | **Halaman form** dengan bar Simpan menempel | Tambah atau ubah lamaran, template, dokumen |
| Aksi merusak atau tidak bisa dibatalkan | **Dialog konfirmasi** kecil di tengah | Hapus lamaran, dokumen, template |
| Umpan balik setelah aksi | **Toast** singkat di atas, hilang sendiri | Tahap diganti, catatan, jadwal, salin |
| Banyak item sejenis | **Daftar padat** atau **grid** (pilihan tampilan disimpan) | Lamaran, Dokumen. Tiap tahap ringkas 3 teratas + "Lihat semua" |

Aturan: jangan pakai modal untuk hal yang cukup satu ketukan, dan jangan pakai halaman penuh untuk satu kolom.
Tombol tambah hanya satu per layar (FAB di HP, tombol sidebar di desktop); jangan menduplikasi di header.
Warna: hijau hanya untuk aksi utama dan tab aktif. Status dan sumber pakai warna tipis; sisanya netral.
