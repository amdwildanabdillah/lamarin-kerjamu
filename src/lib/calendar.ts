import { ACTIVE_STAGES, FOLLOW_UP_DAYS, SCHEDULE_JENIS, type Stage } from "@/lib/constants";
import type { Application, Schedule } from "@/lib/types";

export type Kind = "info" | "lamar" | "kontak" | "interview" | "tawaran" | "kerja" | "deadline" | "jadwal" | "followup";

/** Gaya tiap jenis agenda. Kelas ditulis lengkap agar Tailwind menemukannya. */
export const KIND: Record<Kind, { label: string; dot: string; chip: string }> = {
  info: { label: "Dapat info", dot: "bg-sky-500", chip: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  lamar: { label: "Melamar", dot: "bg-blue-500", chip: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  kontak: { label: "Dihubungi", dot: "bg-cyan-500", chip: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300" },
  interview: { label: "Interview", dot: "bg-violet-500", chip: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  tawaran: { label: "Penawaran", dot: "bg-amber-500", chip: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  kerja: { label: "Mulai kerja", dot: "bg-emerald-500", chip: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  deadline: { label: "Lowongan tutup", dot: "bg-red-500", chip: "bg-red-500/15 text-red-700 dark:text-red-300" },
  jadwal: { label: "Jadwal", dot: "bg-fuchsia-500", chip: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300" },
  followup: { label: "Follow-up", dot: "bg-orange-500", chip: "bg-orange-500/15 text-orange-700 dark:text-orange-300" },
};

export type CalItem = {
  id: string;
  date: string; // YYYY-MM-DD (WIB)
  time?: string; // HH:mm
  kind: Kind;
  title: string; // posisi
  sub: string; // perusahaan atau keterangan
  appId: string;
};

const wibDate = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const wibTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });

export function addDays(date: string, n: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const todayWib = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

const MILESTONE_KIND: [keyof Application, Kind][] = [
  ["tgl_info", "info"],
  ["tanggal_lamar", "lamar"],
  ["tgl_dihubungi", "kontak"],
  ["tgl_interview", "interview"],
  ["tgl_penawaran", "tawaran"],
  ["tgl_mulai_kerja", "kerja"],
];

/** Gabungkan semua tanggal penting dari semua lamaran menjadi satu daftar agenda. */
export function buildItems(apps: Application[], schedules: Schedule[]): CalItem[] {
  const items: CalItem[] = [];
  const byId = new Map(apps.map((a) => [a.id, a]));
  const sub = (a: Application) => a.companies?.nama ?? "Tanpa perusahaan";

  for (const a of apps) {
    for (const [col, kind] of MILESTONE_KIND) {
      const d = a[col] as string | null | undefined;
      if (d) items.push({ id: `${a.id}-${kind}`, date: d, kind, title: a.posisi, sub: sub(a), appId: a.id });
    }
    if (a.batas_lowongan && a.tahap === "Belum dilamar") {
      items.push({ id: `${a.id}-deadline`, date: a.batas_lowongan, kind: "deadline", title: a.posisi, sub: sub(a), appId: a.id });
    }
    if (ACTIVE_STAGES.includes(a.tahap as Stage) && a.tahap !== "Offering") {
      items.push({
        id: `${a.id}-followup`,
        date: addDays(wibDate(a.update_terakhir), FOLLOW_UP_DAYS),
        kind: "followup",
        title: a.posisi,
        sub: sub(a),
        appId: a.id,
      });
    }
  }
  for (const s of schedules) {
    const a = byId.get(s.application_id);
    if (!a) continue;
    const label = SCHEDULE_JENIS.find((j) => j.value === s.jenis)?.label ?? "Jadwal";
    items.push({ id: s.id, date: wibDate(s.mulai), time: wibTime(s.mulai), kind: "jadwal", title: a.posisi, sub: `${label} · ${sub(a)}`, appId: a.id });
  }
  return items.sort((x, y) => (x.date + (x.time ?? "")).localeCompare(y.date + (y.time ?? "")));
}
