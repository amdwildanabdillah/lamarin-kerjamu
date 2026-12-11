import type React from "react";

export const STAGES = [
  "Belum dilamar",
  "Sudah dilamar",
  "Follow-up",
  "Dihubungi HR",
  "Screening HR",
  "Tes / Psikotes",
  "Interview HR",
  "Interview User",
  "Offering",
  "Diterima",
  "Ditolak",
  "Dilewati",
] as const;
export type Stage = (typeof STAGES)[number];

/** Tahap yang dihitung sebagai "lamaran aktif" (sudah dikirim, belum selesai). */
export const ACTIVE_STAGES: Stage[] = [
  "Sudah dilamar",
  "Follow-up",
  "Dihubungi HR",
  "Screening HR",
  "Tes / Psikotes",
  "Interview HR",
  "Interview User",
  "Offering",
];
export const CLOSED_STAGES: Stage[] = ["Diterima", "Ditolak", "Dilewati"];

/** Warna pill tahap (tema gelap): latar tipis + teks terang. */
export const STAGE_STYLE: Record<Stage, string> = {
  "Belum dilamar": "bg-zinc-500/20 text-zinc-700 dark:text-zinc-300",
  "Sudah dilamar": "bg-blue-500/20 text-blue-700 dark:text-blue-300",
  "Follow-up": "bg-amber-500/20 text-amber-700 dark:text-amber-300",
  "Dihubungi HR": "bg-cyan-500/20 text-cyan-700 dark:text-cyan-300",
  "Screening HR": "bg-sky-500/20 text-sky-700 dark:text-sky-300",
  "Tes / Psikotes": "bg-indigo-500/25 text-indigo-700 dark:text-indigo-300",
  "Interview HR": "bg-violet-500/25 text-violet-700 dark:text-violet-300",
  "Interview User": "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
  Offering: "bg-lime-500/20 text-lime-700 dark:text-lime-300",
  Diterima: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
  Ditolak: "bg-red-500/20 text-red-700 dark:text-red-300",
  Dilewati: "bg-zinc-500/10 text-zinc-500",
};

/** Titik warna tahap (dipakai di strip beranda). */
export const STAGE_DOT: Record<Stage, string> = {
  "Belum dilamar": "bg-zinc-500",
  "Sudah dilamar": "bg-blue-500",
  "Follow-up": "bg-amber-400",
  "Dihubungi HR": "bg-cyan-400",
  "Screening HR": "bg-sky-400",
  "Tes / Psikotes": "bg-indigo-400",
  "Interview HR": "bg-violet-500",
  "Interview User": "bg-fuchsia-500",
  Offering: "bg-lime-400",
  Diterima: "bg-emerald-400",
  Ditolak: "bg-red-500",
  Dilewati: "bg-zinc-700",
};

/** Saran sumber lowongan. Kolom platform teks bebas, jadi sumber lain tetap bisa diketik. */
export const PLATFORMS = [
  "JobStreet",
  "Glints",
  "LinkedIn",
  "Kalibrr",
  "Indeed",
  "Threads",
  "Instagram",
  "X / Twitter",
  "Facebook",
  "WhatsApp",
  "Telegram",
  "Email",
  "Referral",
  "Situs perusahaan",
  "Upwork",
  "Fastwork",
  "Direct",
  "JobStreet SG",
  "Glints SG",
  "Lainnya",
] as const;

const HUES: Record<string, number> = {
  JobStreet: 322, "JobStreet SG": 322, Glints: 22, "Glints SG": 22, LinkedIn: 211, Kalibrr: 262, Indeed: 226,
  Threads: 0, Instagram: 340, "X / Twitter": 200, Facebook: 217, WhatsApp: 142, Telegram: 199, Email: 45,
  Referral: 160, "Situs perusahaan": 250, Upwork: 125, Fastwork: 280, Direct: 174,
};

/** Rona stabil per sumber; sumber baru dapat rona dari hash namanya. */
export function platformHue(platform?: string | null): number | null {
  if (!platform) return null;
  if (platform in HUES) return HUES[platform];
  let h = 0;
  for (const c of platform) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

/** Pill sumber kalem: latar tipis berrona + teks senada. Threads/tanpa sumber netral. */
export function platformStyle(platform?: string | null): string {
  return platform === "Threads" || !platform ? "plat-neutral" : "plat";
}
export function platformVars(platform?: string | null): React.CSSProperties {
  return { "--h": platformHue(platform) ?? 0 } as React.CSSProperties;
}

export const JENIS = [
  { value: "lamar", label: "Lamar" },
  { value: "remote", label: "Remote" },
  { value: "freelance", label: "Freelance" },
] as const;
export type Jenis = (typeof JENIS)[number]["value"];

export const PRIORITAS = [
  { value: 1, label: "1 · Lamar dulu" },
  { value: 2, label: "2 · Coba saja" },
  { value: 3, label: "3 · Cek dulu" },
  { value: 4, label: "4 · Kurang cocok" },
] as const;

/** Warna pill prioritas: 1 paling menonjol (hijau limau), makin kecil makin redup. */
export function prioritasStyle(p?: number | null): string {
  switch (p) {
    case 1:
      return "bg-lime-400/20 text-lime-700 dark:text-lime-300";
    case 2:
      return "bg-sky-500/20 text-sky-700 dark:text-sky-300";
    case 3:
      return "bg-amber-500/20 text-amber-700 dark:text-amber-300";
    default:
      return "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400";
  }
}

export const MODE_KERJA = [
  { value: "onsite", label: "Onsite" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
] as const;

export const TEMPLATE_JENIS = [
  { value: "surat_lamaran", label: "Surat lamaran" },
  { value: "perkenalan", label: "Pesan perkenalan" },
  { value: "balas_undangan", label: "Balas undangan HR" },
  { value: "jadwal_ulang", label: "Minta jadwal ulang" },
  { value: "follow_up", label: "Follow-up" },
  { value: "terima_kasih", label: "Terima kasih setelah interview" },
  { value: "tanya_status", label: "Tanya status" },
  { value: "penawaran_freelance", label: "Penawaran jasa freelance" },
  { value: "menolak", label: "Menolak atau mundur" },
] as const;

export const SALURAN = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
  { value: "dm", label: "DM" },
] as const;

export const DOC_JENIS = [
  { value: "cv", label: "CV" },
  { value: "portofolio", label: "Portofolio" },
  { value: "sertifikat", label: "Sertifikat" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export const SCHEDULE_JENIS = [
  { value: "tes", label: "Tes" },
  { value: "interview_hr", label: "Interview HR" },
  { value: "interview_user", label: "Interview user" },
  { value: "lainnya", label: "Lainnya" },
] as const;

/** Hari tanpa kabar sebelum lamaran masuk daftar "perlu follow-up". */
export const FOLLOW_UP_DAYS = 7;

export const TEMPLATE_VARIABLES = [
  "perusahaan",
  "posisi",
  "nama_hr",
  "platform",
  "tanggal_lamar",
  "jadwal",
  "link_cv",
  "link_portofolio",
  "nama_saya",
] as const;

/** Tonggak perjalanan lamaran, berurutan. Kolomnya ada di tabel applications. */
export const MILESTONES = [
  { key: "tgl_info", label: "Dapat info lowongan", hint: "Kapan kamu menemukan lowongannya" },
  { key: "tanggal_lamar", label: "Melamar", hint: "Kapan lamaran dikirim" },
  { key: "tgl_dihubungi", label: "Dihubungi", hint: "Balasan atau kontak pertama dari HR" },
  { key: "tgl_interview", label: "Interview", hint: "Interview pertama atau tes" },
  { key: "tgl_penawaran", label: "Penawaran", hint: "Offering atau keputusan diterima" },
  { key: "tgl_mulai_kerja", label: "Mulai kerja", hint: "Hari pertama masuk" },
] as const;
export type MilestoneKey = (typeof MILESTONES)[number]["key"];

/** Tahap yang otomatis mengisi tonggak (kalau masih kosong) saat tahap diganti. */
export const STAGE_MILESTONE: Partial<Record<Stage, MilestoneKey>> = {
  "Sudah dilamar": "tanggal_lamar",
  "Dihubungi HR": "tgl_dihubungi",
  "Screening HR": "tgl_dihubungi",
  "Interview HR": "tgl_interview",
  "Interview User": "tgl_interview",
  Offering: "tgl_penawaran",
  Diterima: "tgl_penawaran",
};
