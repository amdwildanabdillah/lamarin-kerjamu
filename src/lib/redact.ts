/**
 * Buang nomor telepon dan email dari teks sebelum dikirim ke Gemini (sesuai PRD:
 * data paket gratis AI Studio bisa dipakai Google). Nilai yang dibuang dikembalikan
 * supaya bisa dipakai sebagai saran kontak HR di app, tanpa pernah dikirim ke AI.
 */
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// +62 812-3456-7890, 0812 3456 7890, 62812..., (031) 123 4567
const PHONE_RE = /(?:\+62|\b62|\(?\b0)[\s.-]?\d{2,4}\)?(?:[\s.-]?\d{2,5}){2,4}/g;

export function redactContacts(text: string) {
  const emails = Array.from(new Set(text.match(EMAIL_RE) ?? []));
  const phones = Array.from(
    new Set((text.match(PHONE_RE) ?? []).filter((p) => p.replace(/\D/g, "").length >= 9)),
  );
  const clean = text.replace(EMAIL_RE, "[email]").replace(PHONE_RE, (m) =>
    m.replace(/\D/g, "").length >= 9 ? "[telepon]" : m,
  );
  return { clean, emails, phones };
}
