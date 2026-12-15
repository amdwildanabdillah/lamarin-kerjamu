#!/usr/bin/env node
/**
 * Impor sekali dari sheet "Daftar Lamaran Kerja" ke Supabase.
 *
 * Data sheet sudah diekspor ke data/sheet-export.json (termasuk URL dari rumus HYPERLINK).
 * Skrip ini menulis ke Supabase pakai service role key, jadi jalankan HANYA di komputermu.
 *
 *   node scripts/import-sheet.mjs            # cek dulu (dry run), tidak menulis apa pun
 *   node scripts/import-sheet.mjs --tulis    # benar-benar impor
 *
 * Butuh di .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ALLOWED_EMAIL
 * dan kamu sudah login sekali ke app (supaya user-nya ada di Supabase Auth).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(root, ".env.local") });

const WRITE = process.argv.includes("--tulis");
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, ALLOWED_EMAIL } = process.env;
if (!url || !key || !ALLOWED_EMAIL) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY dan ALLOWED_EMAIL di .env.local dulu.");
  process.exit(1);
}
const email = ALLOWED_EMAIL.trim().toLowerCase();
if (!/^[^\s@,;]+@[^\s@,;]+$/.test(email)) {
  console.error("ALLOWED_EMAIL harus berisi tepat satu email.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const STAGES = [
  "Belum dilamar", "Sudah dilamar", "Follow-up", "Dihubungi HR", "Screening HR", "Tes / Psikotes",
  "Interview HR", "Interview User", "Offering", "Diterima", "Ditolak", "Dilewati",
];

function parseGaji(text) {
  if (!text) return { min: null, maks: null };
  const t = text.toLowerCase();
  if (!/rp|jt|juta|idr|rb|ribu/.test(t) || /sgd|usd|\$/.test(t)) return { min: null, maks: null };
  const nums = [...t.matchAll(/(\d+(?:[.,]\d+)*)/g)].map((m) => m[1]);
  if (!nums.length) return { min: null, maks: null };
  const unit = /jt|juta/.test(t) ? 1_000_000 : /rb|ribu/.test(t) ? 1000 : 1;
  const vals = nums.slice(0, 2).map((s) =>
    unit === 1 ? Number(s.replace(/[.,]/g, "")) : Math.round(Number(s.replace(",", ".")) * unit),
  );
  return { min: vals[0] ?? null, maks: vals[1] ?? vals[0] ?? null };
}

function modeFromLokasi(l) {
  const s = (l ?? "").toLowerCase();
  if (s.includes("hybrid")) return "hybrid";
  if (/remote|wfh/.test(s)) return "remote";
  if (s.includes("onsite") || s.includes("on-site")) return "onsite";
  return null;
}

const kosong = (v) => (!v || v.trim() === "-" ? null : v.trim());

async function findUserId() {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const u = data.users.find((x) => (x.email ?? "").toLowerCase() === email);
    if (u) return u.id;
    if (data.users.length < 200) break;
  }
  return null;
}

const { baris } = JSON.parse(readFileSync(join(root, "data/sheet-export.json"), "utf8"));
const userId = await findUserId();
if (!userId) {
  console.error(`User ${email} belum ada. Login sekali ke app dengan akun Google itu, lalu jalankan lagi.`);
  process.exit(1);
}

const { data: existingApps } = await supabase
  .from("applications")
  .select("posisi, url, companies(nama)")
  .eq("user_id", userId);
const seen = new Set((existingApps ?? []).map((a) => `${a.posisi}|${a.companies?.nama ?? ""}|${a.url ?? ""}`.toLowerCase()));

const companyIds = new Map();
async function companyId(nama) {
  if (!nama) return null;
  const k = nama.toLowerCase();
  if (companyIds.has(k)) return companyIds.get(k);
  const { data: found } = await supabase.from("companies").select("id").eq("user_id", userId).ilike("nama", nama).maybeSingle();
  let id = found?.id;
  if (!id && WRITE) {
    const { data, error } = await supabase.from("companies").insert({ user_id: userId, nama }).select("id").single();
    if (error) throw error;
    id = data.id;
  }
  companyIds.set(k, id ?? `baru:${nama}`);
  return id ?? `baru:${nama}`;
}

let inserted = 0;
let skipped = 0;
for (const r of baris) {
  const key = `${r.posisi}|${r.perusahaan}|${r.url ?? ""}`.toLowerCase();
  if (seen.has(key)) {
    skipped++;
    continue;
  }
  seen.add(key);
  const tahap = STAGES.includes(r.status) ? r.status : "Belum dilamar";
  const prioritas = /^[1-4]\s*-/.test(r.prioritas) ? Number(r.prioritas[0]) : null;
  const g = parseGaji(r.gaji);
  const row = {
    user_id: userId,
    company_id: await companyId(kosong(r.perusahaan)),
    jenis: r.jenis,
    posisi: r.posisi,
    platform: kosong(r.platform),
    url: r.url,
    tahap,
    prioritas,
    lokasi: kosong(r.lokasi),
    mode_kerja: modeFromLokasi(r.lokasi),
    gaji_teks: kosong(r.gaji),
    gaji_min: g.min,
    gaji_maks: g.maks,
    syarat: kosong(r.syarat),
    catatan: kosong(r.catatan),
  };

  if (!WRITE) {
    console.log(`[cek] ${r.tab} baris ${r.baris}: ${row.posisi} · ${r.perusahaan} · ${tahap} · prioritas ${prioritas ?? "-"} · gaji ${g.min ?? "-"}–${g.maks ?? "-"}`);
    inserted++;
    continue;
  }

  const { data: app, error } = await supabase.from("applications").insert(row).select("id").single();
  if (error) throw new Error(`${r.tab} baris ${r.baris}: ${error.message}`);
  // Tandai event otomatis "dibuat" sebagai hasil impor, lalu simpan catatan sheet sebagai event.
  await supabase.from("events").update({ sumber: "impor" }).eq("application_id", app.id);
  if (row.catatan) {
    await supabase
      .from("events")
      .insert({ user_id: userId, application_id: app.id, jenis: "catatan", isi: row.catatan, sumber: "impor" });
  }
  inserted++;
}

console.log(
  WRITE
    ? `Selesai: ${inserted} lamaran diimpor, ${skipped} dilewati karena sudah ada.`
    : `Dry run: ${inserted} lamaran akan diimpor, ${skipped} sudah ada. Jalankan lagi dengan --tulis untuk menulis.`,
);
