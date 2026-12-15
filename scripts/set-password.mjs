#!/usr/bin/env node
/**
 * Beri sandi ke akun yang sudah ada (email di ALLOWED_EMAIL), supaya bisa login email + sandi.
 * Sandi dibaca dari variabel NEW_PASSWORD, jadi tidak tersimpan di file atau riwayat kode:
 *
 *   NEW_PASSWORD='sandi-barumu' npm run sandi
 *
 * Butuh di .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ALLOWED_EMAIL. Jalankan HANYA di komputermu.
 */
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: join(dirname(fileURLToPath(import.meta.url)), "..", ".env.local") });

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, ALLOWED_EMAIL, NEW_PASSWORD: password } = process.env;
if (!url || !key || !ALLOWED_EMAIL) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY dan ALLOWED_EMAIL di .env.local dulu.");
  process.exit(1);
}
if (!password || password.length < 8) {
  console.error("Isi NEW_PASSWORD (minimal 8 karakter). Contoh: NEW_PASSWORD='sandi-barumu' npm run sandi");
  process.exit(1);
}

const email = ALLOWED_EMAIL.trim().toLowerCase();
if (!/^[^\s@,;]+@[^\s@,;]+$/.test(email)) {
  console.error("ALLOWED_EMAIL harus berisi tepat satu email.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const { data, error } = await supabase.auth.admin.listUsers({ perPage: 200 });
if (error) {
  console.error("Gagal membaca user:", error.message);
  process.exit(1);
}
const user = data.users.find((u) => (u.email ?? "").toLowerCase() === email);
if (!user) {
  console.error(`Tidak ada user dengan email ${email}. Login sekali dengan Google dulu, atau cek ALLOWED_EMAIL.`);
  process.exit(1);
}
const res = await supabase.auth.admin.updateUserById(user.id, { password, email_confirm: true });
if (res.error) {
  console.error("Gagal mengubah sandi:", res.error.message);
  process.exit(1);
}
console.log(`Sandi untuk ${email} sudah diatur. Sekarang bisa login di /login dengan email itu.`);
