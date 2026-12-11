import type { User } from "@supabase/supabase-js";

export type Profile = { nama: string | null; panggilan: string | null; email: string; avatar: string | null; metode: "Google" | "Email" };

/** Ringkasan profil dari akun Supabase. Foto hanya ada kalau masuk lewat Google. */
export function profileOf(user: User): Profile {
  const m = user.user_metadata ?? {};
  const google = user.app_metadata?.provider === "google" || (user.identities ?? []).some((i) => i.provider === "google");
  return {
    nama: (m.full_name as string | undefined) ?? (m.name as string | undefined) ?? null,
    email: user.email ?? "",
    panggilan: ((m.panggilan as string | undefined)?.trim() || (((m.full_name as string | undefined) ?? (m.name as string | undefined))?.split(" ")[0])) ?? null,
    avatar: ((m.avatar_url as string | undefined) ?? (m.picture as string | undefined)) || null,
    metode: google ? "Google" : "Email",
  };
}
