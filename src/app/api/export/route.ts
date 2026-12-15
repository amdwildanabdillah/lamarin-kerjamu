import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/lib/allowed-email";

const COLUMNS = [
  "perusahaan", "posisi", "jenis", "platform", "tahap", "prioritas", "lokasi", "mode_kerja",
  "gaji_teks", "gaji_min", "gaji_maks", "syarat", "catatan", "url", "batas_lowongan",
  "tanggal_lamar", "update_terakhir",
] as const;

function cell(v: unknown) {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Cadangan: ekspor semua lamaran ke CSV. */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAllowedEmail(user.email)) return NextResponse.json({ error: "Belum login" }, { status: 401 });

  const { data, error } = await supabase
    .from("applications")
    .select("*, companies(nama)")
    .order("created_at");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = (data ?? []).map((a) => {
    const r = { ...a, perusahaan: (a.companies as { nama: string } | null)?.nama } as Record<string, unknown>;
    return COLUMNS.map((c) => cell(r[c])).join(",");
  });
  const csv = "﻿" + [COLUMNS.join(","), ...rows].join("\n");
  const date = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lamarin-${date}.csv"`,
    },
  });
}
