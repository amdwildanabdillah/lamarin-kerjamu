import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Supabase mengirim alasan penolakan lewat query, mis. "Signups not allowed" untuk akun Google yang belum terdaftar.
  const alasan = (searchParams.get("error_description") ?? "").toLowerCase();
  if (alasan.includes("signups not allowed") || alasan.includes("database error")) {
    return NextResponse.redirect(`${origin}/login?error=daftar`);
  }
  if (!code) return NextResponse.redirect(`${origin}/login?error=kode`);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${origin}/login?error=login`);

  // Lapisan kedua selain trigger di database: hanya email di ALLOWED_EMAIL yang boleh.
  const allowed = (process.env.ALLOWED_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length && !allowed.includes((data.user.email ?? "").toLowerCase())) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?error=email`);
  }
  // Sambungan Google Calendar: simpan refresh token supaya agenda bisa disinkronkan dari server.
  const refresh = data.session?.provider_refresh_token;
  if (refresh) {
    await supabase.from("google_calendar").upsert({ user_id: data.user.id, refresh_token: refresh, connected_at: new Date().toISOString() }, { onConflict: "user_id" });
  }
  const next = searchParams.get("next");
  return NextResponse.redirect(`${origin}${next && next.startsWith("/") && !next.startsWith("//") ? next : "/"}`);
}
