import type { SupabaseClient } from "@supabase/supabase-js";
import { PLATFORMS } from "@/lib/constants";
import type { CustomStage, Source } from "@/lib/types";

/** Sumber lowongan milik pengguna. Kalau belum membuat sendiri, dipakai daftar umum sebagai saran. */
export async function getSources(supabase: SupabaseClient): Promise<{ list: Source[]; names: string[]; isDefault: boolean }> {
  const { data } = await supabase.from("sources").select("id, nama").order("urutan").order("nama");
  const list = (data ?? []) as Source[];
  return list.length ? { list, names: list.map((s) => s.nama), isDefault: false } : { list: [], names: [...PLATFORMS], isDefault: true };
}

export async function getCustomStages(supabase: SupabaseClient): Promise<CustomStage[]> {
  const { data } = await supabase.from("custom_stages").select("id, nama, basis, warna").order("urutan").order("nama");
  return (data ?? []) as CustomStage[];
}
