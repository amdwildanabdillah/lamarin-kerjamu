/**
 * Lamarin hanya untuk SATU email per deploy, diambil dari env ALLOWED_EMAIL.
 * Kalau ALLOWED_EMAIL kosong atau berisi lebih dari satu email, tidak ada yang boleh masuk (gagal tertutup).
 * Database punya penjaga sendiri (supabase/migrations/0008_satu_email.sql), jadi ini lapisan kedua.
 */
let sudahDiperingatkan = false;

export function allowedEmail(): string | null {
  const raw = (process.env.ALLOWED_EMAIL ?? "").trim().toLowerCase();
  const valid = /^[^\s@,;]+@[^\s@,;]+$/.test(raw);
  if (!valid && !sudahDiperingatkan) {
    sudahDiperingatkan = true;
    console.error("ALLOWED_EMAIL harus berisi tepat satu email. Sampai diisi benar, semua login ditolak.");
  }
  return valid ? raw : null;
}

export function isAllowedEmail(email: string | null | undefined): boolean {
  const allowed = allowedEmail();
  return allowed !== null && (email ?? "").trim().toLowerCase() === allowed;
}
