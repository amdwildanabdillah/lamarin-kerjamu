"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { syncUser, type SyncResult } from "@/lib/gcal-sync";

export type { SyncResult };

/** Dorong semua agenda mendatang ke kalender "Lamarin" di Google Calendar (tombol manual). */
export async function syncGoogleCalendar(): Promise<SyncResult> {
  const { supabase, user } = await requireUser();
  const r = await syncUser(supabase, user.id);
  revalidatePath("/kalender");
  return { ok: r.ok, pesan: r.pesan };
}

export async function disconnectGoogleCalendar(): Promise<SyncResult> {
  const { supabase, user } = await requireUser();
  await supabase.from("google_calendar").delete().eq("user_id", user.id);
  revalidatePath("/kalender");
  return { ok: true, pesan: "Sambungan diputus. Kalender Lamarin di Google tidak ikut terhapus." };
}
