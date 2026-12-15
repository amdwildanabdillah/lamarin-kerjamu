# Kebijakan keamanan

Lamarin menyimpan data pribadi (lamaran, kontak HR, pesan). Keamanan kami anggap serius.

## Melaporkan celah
**Jangan buka Issue publik untuk celah keamanan.** Gunakan salah satu cara ini:
- Fitur **Report a vulnerability** di tab *Security* repo ini (laporan privat), atau
- kirim pesan privat ke pemilik repo lewat profil GitHub-nya.

Sertakan langkah mengulang dan dampaknya. Kami akan membalas secepatnya dan mengabari saat perbaikannya tersedia.

## Yang perlu kamu jaga sebagai pemasang
- **`SUPABASE_SERVICE_ROLE_KEY`** melewati semua aturan akses. Jangan di-commit, jangan dibagikan, dan hanya diisi di Vercel kalau memakai pengingat harian.
- **`.env` dan `.env.local`** jangan pernah di-commit. Keduanya sudah diabaikan oleh `.gitignore`.
- **Matikan pendaftaran publik** di Supabase (Authentication > *Allow new users to sign up*), dan isi `private.allowed_emails` hanya dengan emailmu. Tabel itu menolak email pemilik kedua, dan `ALLOWED_EMAIL` hanya menerima satu email.
- Kunci yang tidak sengaja terpublikasi harus **diganti (rotate)**, bukan hanya dihapus dari repo.
- Biarkan repo fork-mu **Private** kalau kamu menyimpan data pribadi di dalamnya (mis. berkas impor).
