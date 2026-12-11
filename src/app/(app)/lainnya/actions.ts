"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";

export async function simpanPreferensi(key: "notif_followup" | "notif_deadline" | "notif_jadwal", value: boolean) {
  if (!["notif_followup", "notif_deadline", "notif_jadwal"].includes(key)) return;
  const { supabase, user } = await requireUser();
  await supabase.from("user_settings").upsert({ user_id: user.id, [key]: value, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  revalidatePath("/lainnya");
}

export type FormState = { ok: boolean; pesan: string } | null;

export async function simpanNama(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireUser();
  const nama = String(fd.get("nama") ?? "").trim().slice(0, 80);
  if (!nama) return { ok: false, pesan: "Nama tidak boleh kosong." };
  const panggilan = String(fd.get("panggilan") ?? "").trim().slice(0, 40);
  const { error } = await supabase.auth.updateUser({ data: { full_name: nama, panggilan } });
  if (error) return { ok: false, pesan: error.message };
  revalidatePath("/", "layout");
  return { ok: true, pesan: "Disimpan." };
}

export async function gantiSandi(_: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireUser();
  const baru = String(fd.get("sandi") ?? "");
  if (baru.length < 8) return { ok: false, pesan: "Sandi minimal 8 karakter." };
  if (baru !== String(fd.get("ulang") ?? "")) return { ok: false, pesan: "Pengulangan sandi tidak sama." };
  const { error } = await supabase.auth.updateUser({ password: baru });
  if (error) return { ok: false, pesan: error.message };
  return { ok: true, pesan: "Sandi diganti. Kamu bisa masuk dengan email dan sandi ini." };
}
