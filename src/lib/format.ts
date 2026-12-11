import type { Application } from "./types";
import { ACTIVE_STAGES, FOLLOW_UP_DAYS, type Stage } from "./constants";

const DAY = 86_400_000;

export function rupiahShort(n: number): string {
  if (n >= 1_000_000) {
    const jt = n / 1_000_000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")} jt`;
  }
  if (n >= 1000) return `${Math.round(n / 1000)} rb`;
  return String(n);
}

/** Gaji untuk kartu: "Rp 5,5–6,5 jt", atau teks asli kalau tidak ada angka. */
export function gajiLabel(a: Pick<Application, "gaji_min" | "gaji_maks" | "gaji_teks">): string | null {
  if (a.gaji_min && a.gaji_maks && a.gaji_min !== a.gaji_maks)
    return `Rp ${rupiahShort(a.gaji_min).replace(" jt", "")}–${rupiahShort(a.gaji_maks)}`;
  if (a.gaji_min) return `Rp ${rupiahShort(a.gaji_min)}`;
  if (a.gaji_teks && !/tidak ditulis|belum diketahui|^-$/i.test(a.gaji_teks)) return a.gaji_teks;
  return null;
}

export function daysSince(iso: string, now = Date.now()): number {
  return Math.floor((now - new Date(iso).getTime()) / DAY);
}

/** Selisih hari kalender (zona Jakarta) dari hari ini ke tanggal YYYY-MM-DD. */
export function daysUntil(date: string, now = new Date()): number {
  const today = new Date(now.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }));
  const target = new Date(date);
  return Math.round((target.getTime() - today.getTime()) / DAY);
}

export function needsFollowUp(a: Pick<Application, "tahap" | "update_terakhir">, now = Date.now()) {
  return (
    ACTIVE_STAGES.includes(a.tahap as Stage) &&
    a.tahap !== "Offering" &&
    daysSince(a.update_terakhir, now) >= FOLLOW_UP_DAYS
  );
}

export function deadlineLabel(date: string | null): { text: string; urgent: boolean } | null {
  if (!date) return null;
  const d = daysUntil(date);
  if (d < 0) return { text: "Lowongan sudah tutup", urgent: false };
  if (d === 0) return { text: "Tutup hari ini", urgent: true };
  if (d === 1) return { text: "Tutup besok", urgent: true };
  return { text: `Tutup ${d} hari lagi`, urgent: d <= 3 };
}

const dateFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const dateTimeFmt = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export const fmtDate = (iso: string | null | undefined) => (iso ? dateFmt.format(new Date(iso)) : "");
export const fmtDateTime = (iso: string | null | undefined) =>
  iso ? dateTimeFmt.format(new Date(iso)).replace(/\./g, ":") : "";

export function relativeDay(iso: string, now = Date.now()): string {
  const d = daysSince(iso, now);
  if (d <= 0) return "hari ini";
  if (d === 1) return "kemarin";
  if (d < 7) return `${d} hari lalu`;
  return fmtDate(iso);
}

/** Nomor HP Indonesia ke format wa.me (62…). */
export function waNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let n = raw.replace(/[^\d+]/g, "");
  if (n.startsWith("+")) n = n.slice(1);
  if (n.startsWith("0")) n = "62" + n.slice(1);
  if (n.startsWith("8")) n = "62" + n;
  return n.length >= 9 ? n : null;
}

export function waLink(phone: string | null | undefined, text?: string): string {
  const n = waNumber(phone);
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return n ? `https://wa.me/${n}${q}` : `https://wa.me/${q}`;
}

export function mailLink(email: string | null | undefined, subject: string, body: string): string {
  return `mailto:${email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Isi variabel {nama} di template. Variabel yang kosong dibiarkan terlihat supaya ketahuan. */
export function fillTemplate(text: string, vars: Record<string, string | null | undefined>): string {
  return text.replace(/\{([a-z_]+)\}/g, (m, key: string) => {
    const v = vars[key];
    return v ? v : m;
  });
}

/** Parse teks gaji Indonesia: "Rp 5.5 - 6.5 jt", "Rp 4,5 – 5 juta", "8-10jt", "SGD 4,000". */
export function parseGaji(text: string | null | undefined): { min: number | null; maks: number | null } {
  if (!text) return { min: null, maks: null };
  const t = text.toLowerCase();
  if (!/rp|jt|juta|idr|rb|ribu|\d{3}\.\d{3}/.test(t) || /sgd|usd|\$/.test(t)) return { min: null, maks: null };
  const nums = [...t.matchAll(/(\d+(?:[.,]\d+)*)/g)].map((m) => m[1]);
  if (!nums.length) return { min: null, maks: null };
  const unit = /jt|juta/.test(t) ? 1_000_000 : /rb|ribu|k\b/.test(t) ? 1000 : 1;
  const toNum = (s: string) => {
    if (unit === 1) return Number(s.replace(/[.,]/g, ""));
    return Math.round(Number(s.replace(",", ".")) * unit);
  };
  const vals = nums.slice(0, 2).map(toNum).filter((n) => Number.isFinite(n) && n > 0);
  if (!vals.length) return { min: null, maks: null };
  return { min: vals[0], maks: vals[1] ?? vals[0] };
}

export function modeFromLokasi(lokasi: string | null | undefined): "onsite" | "remote" | "hybrid" | null {
  if (!lokasi) return null;
  const l = lokasi.toLowerCase();
  if (l.includes("hybrid")) return "hybrid";
  if (/remote|wfh/.test(l)) return "remote";
  if (l.includes("onsite") || l.includes("on-site")) return "onsite";
  return null;
}

/** Waktu ISO beberapa jam yang lalu (untuk menyaring jadwal yang sudah lewat). */
export function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 3600_000).toISOString();
}
