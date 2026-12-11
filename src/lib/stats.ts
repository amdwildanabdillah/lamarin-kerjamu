import type { Application } from "./types";
import type { Stage } from "./constants";

/** Tahap yang berarti HR sudah merespons. */
export const RESPONDED: Stage[] = ["Dihubungi HR", "Screening HR", "Tes / Psikotes", "Interview HR", "Interview User", "Offering", "Diterima"];

/** Lamaran yang benar-benar sudah dikirim (bukan draf, bukan dilewati). */
export const isSent = (a: Pick<Application, "tahap">) => a.tahap !== "Belum dilamar" && a.tahap !== "Dilewati";

export function responseRate(apps: Application[]) {
  const sent = apps.filter(isSent);
  const responded = apps.filter((a) => RESPONDED.includes(a.tahap));
  return { sent: sent.length, responded: responded.length, pct: sent.length ? Math.round((responded.length / sent.length) * 100) : 0 };
}
