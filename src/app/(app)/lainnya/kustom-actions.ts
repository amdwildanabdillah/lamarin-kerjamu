"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { STAGES, type Stage } from "@/lib/constants";

export type Res = { ok: boolean; pesan: string };
const clean = (s: string) => s.trim().replace(/\s+/g, " ").slice(0, 40);
const done = (pesan: string): Res => {
  revalidatePath("/", "layout");
  return { ok: true, pesan };
};
const dup = (e: { code?: string; message: string }): Res => ({ ok: false, pesan: e.code === "23505" ? "Nama itu sudah ada." : e.message });

// ---- Sumber lowongan ----
export async function addSource(nama: string): Promise<Res> {
  const { supabase } = await requireUser();
  const n = clean(nama);
  if (!n) return { ok: false, pesan: "Nama tidak boleh kosong." };
  const { count } = await supabase.from("sources").select("*", { count: "exact", head: true });
  const { error } = await supabase.from("sources").insert({ nama: n, urutan: count ?? 0 });
  return error ? dup(error) : done(`${n} ditambahkan.`);
}

/** Ganti nama sumber dan ikut memperbarui semua lamaran yang memakainya. */
export async function renameSource(id: string, nama: string): Promise<Res> {
  const { supabase } = await requireUser();
  const n = clean(nama);
  if (!n) return { ok: false, pesan: "Nama tidak boleh kosong." };
  const { data: old } = await supabase.from("sources").select("nama").eq("id", id).maybeSingle();
  const { error } = await supabase.from("sources").update({ nama: n }).eq("id", id);
  if (error) return dup(error);
  if (old && old.nama !== n) await supabase.from("applications").update({ platform: n }).eq("platform", old.nama);
  return done("Nama diubah.");
}

/** Hapus dari daftar saja. Lamaran yang sudah memakai sumber itu tidak berubah. */
export async function deleteSource(id: string): Promise<Res> {
  const { supabase } = await requireUser();
  await supabase.from("sources").delete().eq("id", id);
  return done("Dihapus dari daftar.");
}

// ---- Status kustom ----
const hue = (w: number | null) => (w === null || w === undefined || Number.isNaN(w) ? null : Math.max(0, Math.min(360, Math.round(w))));

export async function addCustomStage(nama: string, basis: string, warna: number | null = null): Promise<Res> {
  const { supabase } = await requireUser();
  const n = clean(nama);
  if (!n) return { ok: false, pesan: "Nama tidak boleh kosong." };
  if (!STAGES.includes(basis as Stage)) return { ok: false, pesan: "Pilih jenis status." };
  if (STAGES.includes(n as Stage)) return { ok: false, pesan: "Nama itu sudah dipakai status bawaan." };
  const { count } = await supabase.from("custom_stages").select("*", { count: "exact", head: true });
  const { error } = await supabase.from("custom_stages").insert({ nama: n, basis, warna: hue(warna), urutan: count ?? 0 });
  return error ? dup(error) : done(`${n} ditambahkan.`);
}

export async function updateCustomStage(id: string, nama: string, basis: string, warna: number | null = null): Promise<Res> {
  const { supabase } = await requireUser();
  const n = clean(nama);
  if (!n) return { ok: false, pesan: "Nama tidak boleh kosong." };
  if (!STAGES.includes(basis as Stage) || STAGES.includes(n as Stage)) return { ok: false, pesan: "Nama atau jenis tidak valid." };
  const { data: old } = await supabase.from("custom_stages").select("nama").eq("id", id).maybeSingle();
  const { error } = await supabase.from("custom_stages").update({ nama: n, basis, warna: hue(warna) }).eq("id", id);
  if (error) return dup(error);
  if (old) await supabase.from("applications").update({ tahap_label: n, tahap: basis, tahap_warna: hue(warna) }).eq("tahap_label", old.nama);
  return done("Disimpan.");
}

/** Lamaran yang memakai status ini kembali memakai tahap induknya. */
export async function deleteCustomStage(id: string): Promise<Res> {
  const { supabase } = await requireUser();
  const { data: old } = await supabase.from("custom_stages").select("nama").eq("id", id).maybeSingle();
  if (old) await supabase.from("applications").update({ tahap_label: null, tahap_warna: null }).eq("tahap_label", old.nama);
  await supabase.from("custom_stages").delete().eq("id", id);
  return done("Dihapus.");
}
