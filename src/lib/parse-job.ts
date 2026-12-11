import "server-only";
import { redactContacts } from "./redact";
import { isPublicHttpUrl } from "./net";
import { modeFromLokasi, parseGaji } from "./format";
import type { ParsedJob } from "./types";

const MAX_CHARS = 12_000;

export function platformFromUrl(url: string): string | undefined {
  try {
    const host = new URL(url).hostname;
    if (host.includes("jobstreet")) return host.startsWith("sg.") ? "JobStreet SG" : "JobStreet";
    if (host.includes("glints")) return url.includes("/sg/") ? "Glints SG" : "Glints";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("threads.")) return "Threads";
    return "Direct";
  } catch {
    return undefined;
  }
}

function htmlToText(html: string): string {
  // Ambil JSON-LD JobPosting dulu kalau ada, isinya paling rapi.
  const ld: string[] = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (/JobPosting/.test(m[1])) ld.push(m[1]);
  }
  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|div|li|h\d|br|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
  return [title, ...ld, body].join("\n\n");
}

/** Coba ambil isi halaman lowongan. Situs yang memblokir mengembalikan null. */
export async function fetchJobPage(url: string): Promise<string | null> {
  if (!isPublicHttpUrl(url)) return null;
  const u = new URL(url);
  try {
    const res = await fetch(u, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
        "Accept-Language": "id-ID,id;q=0.9,en;q=0.8",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("html") && !type.includes("text")) return null;
    const text = htmlToText(await res.text());
    return text.length > 200 ? text.slice(0, MAX_CHARS * 2) : null;
  } catch {
    return null;
  }
}

const SCHEMA = {
  type: "OBJECT",
  properties: {
    posisi: { type: "STRING", description: "Nama posisi atau kebutuhan proyek" },
    perusahaan: { type: "STRING", description: "Nama perusahaan, klien, atau akun yang membuka lowongan" },
    platform: {
      type: "STRING",
      enum: ["JobStreet", "Glints", "LinkedIn", "Threads", "Direct", "JobStreet SG", "Glints SG", "Lainnya"],
    },
    jenis: {
      type: "STRING",
      enum: ["lamar", "remote", "freelance"],
      description: "lamar = kerja onsite/hybrid; remote = kerja penuh jarak jauh; freelance = proyek lepas",
    },
    lokasi: { type: "STRING", description: "Kota/area dan mode, mis. 'Surabaya, onsite'" },
    mode_kerja: { type: "STRING", enum: ["onsite", "remote", "hybrid"] },
    gaji_teks: { type: "STRING", description: "Gaji seperti tertulis, mis. 'Rp 5.5 - 6.5 jt'. Kosongkan kalau tidak ada." },
    gaji_min: { type: "INTEGER", description: "Gaji minimum per bulan dalam Rupiah penuh" },
    gaji_maks: { type: "INTEGER", description: "Gaji maksimum per bulan dalam Rupiah penuh" },
    syarat: {
      type: "STRING",
      description: "Ringkasan syarat utama dalam satu baris, dipisah titik koma, maks 160 karakter",
    },
    batas_lowongan: { type: "STRING", description: "Tanggal tutup lowongan format YYYY-MM-DD kalau tertulis" },
  },
} as const;

export async function parseJobText(input: string, url?: string): Promise<ParsedJob> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY belum diisi di environment.");
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";

  const { clean, emails, phones } = redactContacts(input);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  const prompt = [
    "Kamu mengurai lowongan kerja atau proyek freelance untuk tracker lamaran pribadi di Indonesia.",
    `Hari ini ${today} (Asia/Jakarta). Isi hanya field yang benar-benar ada di teks; jangan menebak.`,
    "Kalau teksnya posting Threads/Instagram tentang proyek, jenis = freelance dan perusahaan = nama akunnya.",
    "Tanggal relatif seperti 'tutup 5 hari lagi' boleh diubah ke tanggal absolut.",
    url ? `URL lowongan: ${url}` : "",
    "--- TEKS ---",
    clean.slice(0, MAX_CHARS),
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    },
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Gemini menolak permintaan (${res.status}). ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  let parsed: ParsedJob = {};
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = {};
  }

  // Lengkapi dari aturan lokal.
  if (url) {
    parsed.url = url;
    parsed.platform = platformFromUrl(url) ?? parsed.platform;
  }
  if (!parsed.mode_kerja) parsed.mode_kerja = modeFromLokasi(parsed.lokasi) ?? undefined;
  if (parsed.gaji_teks && !parsed.gaji_min) {
    const g = parseGaji(parsed.gaji_teks);
    if (g.min) parsed.gaji_min = g.min;
    if (g.maks) parsed.gaji_maks = g.maks;
  }
  if (parsed.batas_lowongan && !/^\d{4}-\d{2}-\d{2}$/.test(parsed.batas_lowongan)) delete parsed.batas_lowongan;
  if (phones[0]) parsed.kontak_whatsapp = phones[0];
  if (emails[0]) parsed.kontak_email = emails[0];
  return parsed;
}
