#!/usr/bin/env node
/**
 * Isi akun DEMO dengan data contoh (perusahaan, lowongan, dan nama fiktif) untuk screenshot dan demo.
 * Tanggalnya relatif terhadap hari ini, jadi tampilannya selalu segar: ada yang perlu follow-up,
 * ada lowongan yang segera tutup, dan ada jadwal yang akan datang.
 *
 *   node scripts/seed-demo.mjs
 *
 * Butuh di .env.local: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.
 * Opsional: DEMO_EMAIL (bawaan demo@lamarin.example) dan DEMO_PASSWORD (bawaan: dibuat acak lalu ditampilkan).
 *
 * Sebelum dijalankan, daftarkan email demo di SQL Editor Supabase (kalau belum). Tandai demo = true,
 * karena tabel itu hanya boleh berisi satu email pemilik; akun demo hanya bisa membaca datanya sendiri:
 *   insert into private.allowed_emails (email, demo) values ('demo@lamarin.example', true);
 *
 * Skrip ini hanya menyentuh data milik akun demo. Data akun lain tidak diubah.
 */
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: join(dirname(fileURLToPath(import.meta.url)), "..", ".env.local") });

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
if (!url || !key) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local dulu.");
  process.exit(1);
}
const EMAIL = (process.env.DEMO_EMAIL || "demo@lamarin.example").toLowerCase();
const PASSWORD = process.env.DEMO_PASSWORD || randomBytes(9).toString("base64url");
const db = createClient(url, key, { auth: { persistSession: false } });

// ---- Tanggal relatif (zona WIB) ----
const DAY = 86400e3;
const wib = (offsetDays = 0) => new Date(Date.now() + 7 * 3600e3 + offsetDays * DAY).toISOString().slice(0, 10);
const at = (offsetDays, hour = 9, minute = 0) => new Date(`${wib(offsetDays)}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+07:00`).toISOString();

// ---- Akun demo ----
async function ensureUser() {
  const meta = { full_name: "Dina Pratama", panggilan: "Dina" };
  const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const found = list?.users?.find((u) => u.email?.toLowerCase() === EMAIL);
  if (found) {
    await db.auth.admin.updateUserById(found.id, { password: PASSWORD, user_metadata: meta, app_metadata: { demo: true }, email_confirm: true });
    return found.id;
  }
  const { data, error } = await db.auth.admin.createUser({ email: EMAIL, password: PASSWORD, email_confirm: true, user_metadata: meta, app_metadata: { demo: true } });
  if (error) {
    console.error(`Gagal membuat akun demo: ${error.message}`);
    console.error(`Kalau pesannya soal email tidak diizinkan, jalankan ini di SQL Editor Supabase lalu ulangi:\n  insert into private.allowed_emails (email, demo) values ('${EMAIL}', true);`);
    process.exit(1);
  }
  return data.user.id;
}

const uid = await ensureUser();
const own = (rows) => rows.map((r) => ({ ...r, user_id: uid }));
const must = (label, { error }) => {
  if (error) {
    console.error(`${label}: ${error.message}`);
    process.exit(1);
  }
};

// ---- Bersihkan data demo lama ----
for (const t of ["events", "schedules", "contacts", "application_documents", "applications", "documents", "templates", "companies", "sources", "custom_stages"]) {
  const { error } = await db.from(t).delete().eq("user_id", uid);
  if (error && !/does not exist|schema cache/i.test(error.message)) must(`hapus ${t}`, { error });
}

// ---- Perusahaan fiktif ----
const COMPANIES = ["Nusantara Digital", "Kopi Senja Studio", "Langit Biru Teknologi", "Batik Kode", "Arunika Labs", "Dapur Rasa Group", "Mitra Aksara", "Garuda Fintech", "Pasar Kita", "Studio Lentera", "Cakra Logistik", "Tirta Media"];
{
  const { data, error } = await db.from("companies").insert(own(COMPANIES.map((nama) => ({ nama })))).select("id,nama");
  must("perusahaan", { error });
  var comp = Object.fromEntries(data.map((c) => [c.nama, c.id]));
}

// ---- Lamaran ----
// [perusahaan, posisi, platform, tahap, prioritas, lokasi, mode, gaji_teks, min, maks, batas, lamar, updateHariLalu, jenis, catatan]
const APPS = [
  ["Langit Biru Teknologi", "Frontend Developer (React)", "LinkedIn", "Interview User", 1, "Jakarta Selatan", "hybrid", "Rp 12-16 jt", 12e6, 16e6, null, -14, 2, "lamar", "Tahap lanjut. Siapkan studi kasus dashboard."],
  ["Nusantara Digital", "Full-stack Engineer", "JobStreet", "Interview HR", 1, "Jakarta", "hybrid", "Rp 14-18 jt", 14e6, 18e6, null, -10, 1, "lamar", null],
  ["Garuda Fintech", "Product Designer", "Kalibrr", "Tes / Psikotes", 2, "Remote", "remote", "Rp 10-14 jt", 10e6, 14e6, null, -9, 3, "remote", "Tes desain 48 jam, kumpulkan hari Jumat."],
  ["Arunika Labs", "Web Developer", "Glints", "Sudah dilamar", 2, "Bandung", "onsite", "Rp 8-11 jt", 8e6, 11e6, null, -9, 9, "lamar", null],
  ["Studio Lentera", "UI Engineer", "Threads", "Sudah dilamar", 2, "Remote", "remote", "Rp 9-12 jt", 9e6, 12e6, null, -8, 8, "remote", null],
  ["Kopi Senja Studio", "Website Freelance: Katalog Menu", "Threads", "Dihubungi HR", 3, "Remote", "remote", "Proyek Rp 4,5 jt", 4.5e6, 4.5e6, null, -5, 1, "freelance", "Klien minta contoh sebelum DP."],
  ["Batik Kode", "Junior Frontend Developer", "Indeed", "Belum dilamar", 1, "Yogyakarta", "hybrid", "Rp 6-8 jt", 6e6, 8e6, 2, null, 1, "lamar", "Tutup dalam 2 hari. Lamar malam ini."],
  ["Cakra Logistik", "Frontend Developer", "Situs perusahaan", "Belum dilamar", 1, "Surabaya", "onsite", "Rp 9-12 jt", 9e6, 12e6, 5, null, 2, "lamar", null],
  ["Tirta Media", "Content Web Developer", "JobStreet", "Belum dilamar", 2, "Jakarta Barat", "hybrid", "Rp 7-9 jt", 7e6, 9e6, 12, null, 3, "lamar", null],
  ["Pasar Kita", "Mobile Web Engineer", "LinkedIn", "Belum dilamar", 3, "Tangerang", "onsite", null, null, null, null, null, 4, "lamar", null],
  ["Mitra Aksara", "Technical Writer", "Referral", "Belum dilamar", 3, "Remote", "remote", "Rp 6-8 jt", 6e6, 8e6, null, null, 5, "remote", "Referensi dari teman kuliah."],
  ["Dapur Rasa Group", "Web Admin dan Developer", "Email", "Ditolak", 3, "Jakarta", "onsite", "Rp 7 jt", 7e6, 7e6, null, -30, 18, "lamar", "Dikabari lewat email: posisi sudah terisi."],
  ["Nusantara Digital", "QA Engineer", "JobStreet", "Dilewati", 4, "Jakarta", "onsite", "Rp 8-10 jt", 8e6, 10e6, null, null, 25, "lamar", "Tidak cocok dengan minatku."],
  ["Garuda Fintech", "Backend Engineer", "LinkedIn", "Diterima", 1, "Remote", "remote", "Rp 18-22 jt", 18e6, 22e6, null, -45, 6, "remote", "Mulai bulan depan."],
];
const stageDate = (tahap, lamar) => {
  const d = {};
  if (lamar !== null) d.tanggal_lamar = wib(lamar);
  if (["Dihubungi HR", "Screening HR", "Tes / Psikotes", "Interview HR", "Interview User", "Offering", "Diterima"].includes(tahap)) d.tgl_dihubungi = wib((lamar ?? -7) + 3);
  if (["Interview HR", "Interview User", "Offering", "Diterima"].includes(tahap)) d.tgl_interview = wib((lamar ?? -7) + 6);
  if (["Offering", "Diterima"].includes(tahap)) d.tgl_penawaran = wib((lamar ?? -7) + 12);
  return d;
};
const appRows = APPS.map(([co, posisi, platform, tahap, prioritas, lokasi, mode, gaji, min, maks, batas, lamar, ago, jenis, catatan]) => ({
  user_id: uid,
  company_id: comp[co],
  jenis,
  posisi,
  platform,
  url: `https://contoh.example/lowongan/${encodeURIComponent(posisi.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}`,
  tahap,
  prioritas,
  lokasi,
  mode_kerja: mode,
  gaji_teks: gaji,
  gaji_min: min,
  gaji_maks: maks,
  catatan,
  batas_lowongan: batas === null ? null : wib(batas),
  update_terakhir: at(-ago, 10),
  ...stageDate(tahap, lamar),
}));
const { data: apps, error: appErr } = await db.from("applications").insert(appRows).select("id,posisi,tahap,tanggal_lamar");
must("lamaran", { error: appErr });
const byPos = Object.fromEntries(apps.map((a) => [a.posisi, a]));

// ---- Riwayat per lamaran ----
const events = [];
for (const a of apps) {
  const start = a.tanggal_lamar ?? wib(-3);
  events.push({ user_id: uid, application_id: a.id, jenis: "dibuat", tahap_baru: "Belum dilamar", waktu: `${start}T08:00:00+07:00`, sumber: "manual" });
  if (a.tahap !== "Belum dilamar") events.push({ user_id: uid, application_id: a.id, jenis: "ganti_tahap", tahap_lama: "Belum dilamar", tahap_baru: a.tahap, waktu: `${start}T09:00:00+07:00`, sumber: "manual" });
}
const msg = (pos, isi, hariLalu) => events.push({ user_id: uid, application_id: byPos[pos].id, jenis: "pesan", isi, waktu: at(-hariLalu, 11), sumber: "manual" });
msg("Frontend Developer (React)", "Halo Kak Rani, terima kasih undangannya. Saya bisa hadir sesuai jadwal. Mohon dikirimkan tautan meeting-nya ya.", 4);
msg("Website Freelance: Katalog Menu", "Halo Kak, saya Dina. Untuk katalog menu, saya siapkan contoh halaman dulu supaya bisa dilihat sebelum DP. Boleh kirim logo dan daftar menunya?", 2);
msg("Web Developer", "Selamat pagi, saya ingin menanyakan kabar lamaran Web Developer yang saya kirim minggu lalu. Terima kasih atas waktunya.", 9);
{
  const { error } = await db.from("events").insert(events);
  must("riwayat", { error });
}

// ---- Jadwal (akan datang) ----
{
  const { error } = await db.from("schedules").insert([
    { user_id: uid, application_id: byPos["Frontend Developer (React)"].id, jenis: "interview_user", mulai: at(2, 14), tempat_atau_link: "https://meet.example/langit-biru", catatan_persiapan: "Presentasikan studi kasus dashboard, 15 menit." },
    { user_id: uid, application_id: byPos["Full-stack Engineer"].id, jenis: "interview_hr", mulai: at(1, 10, 30), tempat_atau_link: "Kantor Nusantara Digital, Jakarta", catatan_persiapan: "Bawa KTP dan cetak CV." },
    { user_id: uid, application_id: byPos["Product Designer"].id, jenis: "tes", mulai: at(4, 17), tempat_atau_link: "Pengumpulan lewat email", catatan_persiapan: "Tes desain 48 jam." },
  ]);
  must("jadwal", { error });
}

// ---- Kontak HR (nomor dan email fiktif) ----
{
  const { error } = await db.from("contacts").insert([
    { user_id: uid, application_id: byPos["Frontend Developer (React)"].id, company_id: comp["Langit Biru Teknologi"], nama: "Rani (HR)", peran: "Recruiter", whatsapp: "081200000001", email: "rani@contoh.example" },
    { user_id: uid, application_id: byPos["Full-stack Engineer"].id, company_id: comp["Nusantara Digital"], nama: "Bima (Talent)", peran: "Talent Acquisition", whatsapp: "081200000002", email: "bima@contoh.example" },
  ]);
  must("kontak", { error });
}

// ---- Dokumen dan template ----
{
  const { data: docs, error } = await db.from("documents").insert(own([
    { judul: "CV Dina (Frontend)", jenis: "cv", versi: "v3", drive_url: "https://drive.example/cv-frontend", catatan: "Untuk posisi frontend dan full-stack." },
    { judul: "Portofolio Web", jenis: "portofolio", versi: "2026", drive_url: "https://drive.example/portofolio" },
  ])).select("id,judul");
  must("dokumen", { error });
  const sent = [["Frontend Developer (React)", 0], ["Frontend Developer (React)", 1], ["Full-stack Engineer", 0], ["Web Developer", 0]];
  const { error: e2 } = await db.from("application_documents").insert(sent.map(([p, i]) => ({ user_id: uid, application_id: byPos[p].id, document_id: docs[i].id })));
  must("dokumen terkirim", { error: e2 });
}
{
  const { error } = await db.from("templates").insert(own([
    { judul: "Surat lamaran singkat", jenis: "surat_lamaran", saluran: "email", isi: "Yth. Tim Rekrutmen {perusahaan},\n\nSaya {nama_saya}, ingin melamar posisi {posisi} yang saya temukan di {platform}.\n\nCV: {link_cv}\nPortofolio: {link_portofolio}\n\nTerima kasih atas waktunya.\n\nSalam,\n{nama_saya}" },
    { judul: "Perkenalan lewat chat", jenis: "perkenalan", saluran: "whatsapp", isi: "Halo {nama_hr}, saya {nama_saya}. Saya tertarik dengan posisi {posisi} di {perusahaan} yang saya lihat di {platform}. CV dan portofolio: {link_cv}" },
    { judul: "Follow-up setelah seminggu", jenis: "follow_up", saluran: "whatsapp", isi: "Halo {nama_hr}, saya {nama_saya}. Saya ingin menanyakan kabar lamaran {posisi} yang saya kirim pada {tanggal_lamar}. Terima kasih." },
    { judul: "Balas undangan interview", jenis: "balas_undangan", saluran: "whatsapp", isi: "Terima kasih atas undangannya, {nama_hr}. Saya bisa hadir pada {jadwal}." },
  ]));
  must("template", { error });
}

// ---- Satu lamaran memakai status buatan sendiri (butuh migrasi 0006) ----
{
  const r = await db.from("applications").update({ tahap_label: "Tes teknis", tahap_warna: 265 }).eq("id", byPos["Product Designer"].id);
  if (r.error && !/tahap_label|tahap_warna|schema cache/i.test(r.error.message)) must("status kustom di lamaran", r);
}

// ---- Sumber dan status buatan sendiri (butuh migrasi 0005 dan 0006) ----
{
  const s = await db.from("sources").insert(own(["JobStreet", "Glints", "LinkedIn", "Kalibrr", "Indeed", "Threads", "Email", "Referral", "Situs perusahaan"].map((nama, i) => ({ nama, urutan: i }))));
  if (s.error && !/does not exist|schema cache/i.test(s.error.message)) must("sumber", s);
  const c = await db.from("custom_stages").insert(own([{ nama: "Tes teknis", basis: "Tes / Psikotes", urutan: 0, warna: 265 }]));
  if (c.error && !/does not exist|schema cache|warna/i.test(c.error.message)) must("status kustom", c);
}

console.log(`Selesai. ${apps.length} lamaran contoh untuk akun demo.`);
console.log(`Email : ${EMAIL}`);
if (!process.env.DEMO_PASSWORD) console.log(`Sandi : ${PASSWORD}  (dibuat acak; simpan, tidak ditampilkan lagi)`);
