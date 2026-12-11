import "server-only";
import { cookies } from "next/headers";

export type View = "daftar" | "grid";

/** Tampilan terakhir yang dipilih untuk suatu halaman (disimpan di cookie per perangkat). */
export async function getView(name: string, fallback: View): Promise<View> {
  const v = (await cookies()).get(`tampil-${name}`)?.value;
  return v === "daftar" || v === "grid" ? v : fallback;
}
