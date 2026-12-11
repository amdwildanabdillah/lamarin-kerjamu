import "server-only";
import { after } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import { buildItems } from "@/lib/calendar";
import { GcalAuthError, accessToken, ensureCalendar, gcalConfigured, syncItems } from "@/lib/gcal";
import type { Schedule } from "@/lib/types";

type Db = Awaited<ReturnType<typeof requireUser>>["supabase"];

export type SyncResult = { ok: boolean; pesan: string };

/** Samakan kalender Google dengan agenda di Lamarin untuk satu pengguna. */
export async function syncUser(supabase: Db, userId: string): Promise<SyncResult & { dihapusIzin?: boolean }> {
  if (!gcalConfigured()) return { ok: false, pesan: "Google Calendar belum dikonfigurasi di server (lihat README)." };
  const { data: row } = await supabase.from("google_calendar").select("refresh_token, calendar_id").eq("user_id", userId).maybeSingle();
  if (!row) return { ok: false, pesan: "Belum terhubung ke Google Calendar." };
  try {
    const token = await accessToken(row.refresh_token);
    const calId = await ensureCalendar(token, row.calendar_id);
    const [apps, { data: sch }] = await Promise.all([listApplications(supabase), supabase.from("schedules").select("*")]);
    const r = await syncItems(token, calId, buildItems(apps, (sch ?? []) as Schedule[]));
    await supabase.from("google_calendar").update({ calendar_id: calId, last_sync: new Date().toISOString() }).eq("user_id", userId);
    return { ok: true, pesan: `${r.synced} agenda disinkronkan${r.removed ? `, ${r.removed} dihapus` : ""}.` };
  } catch (e) {
    if (e instanceof GcalAuthError) {
      await supabase.from("google_calendar").delete().eq("user_id", userId);
      return { ok: false, pesan: "Izin Google Calendar sudah kedaluwarsa. Hubungkan ulang.", dihapusIzin: true };
    }
    return { ok: false, pesan: e instanceof Error ? e.message : "Gagal menyinkronkan." };
  }
}

const running = new Set<string>();
const dirty = new Set<string>();

/**
 * Sinkron otomatis setelah ada perubahan: dijalankan setelah respons terkirim, jadi tidak memperlambat aksi.
 * Kalau belum terhubung ke Google, tidak melakukan apa-apa. Perubahan beruntun digabung jadi satu putaran lagi.
 */
export function scheduleAutoSync() {
  if (!gcalConfigured()) return;
  after(async () => {
    try {
      const { supabase, user } = await requireUser();
      if (running.has(user.id)) {
        dirty.add(user.id);
        return;
      }
      running.add(user.id);
      try {
        do {
          dirty.delete(user.id);
          const { count } = await supabase.from("google_calendar").select("*", { count: "exact", head: true }).eq("user_id", user.id);
          if (!count) break;
          await syncUser(supabase, user.id);
        } while (dirty.has(user.id));
      } finally {
        running.delete(user.id);
      }
    } catch {
      /* sinkron otomatis tidak boleh mengganggu aksi utama */
    }
  });
}
