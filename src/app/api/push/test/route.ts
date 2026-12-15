import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/lib/allowed-email";
import { pushReady, sendPush } from "@/lib/push";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAllowedEmail(user.email)) return NextResponse.json({ error: "Sesi habis. Masuk lagi." }, { status: 401 });
  if (!pushReady()) return NextResponse.json({ error: "Kunci VAPID belum diisi di server (NEXT_PUBLIC_VAPID_PUBLIC_KEY dan VAPID_PRIVATE_KEY)." }, { status: 503 });
  const { data: subs } = await supabase.from("push_subscriptions").select("endpoint,p256dh,auth");
  if (!subs?.length) return NextResponse.json({ error: "Belum ada perangkat yang berlangganan. Matikan lalu nyalakan lagi saklar notifikasi." }, { status: 400 });

  let sent = 0;
  let expired = 0;
  const errors: string[] = [];
  for (const s of subs) {
    try {
      if (await sendPush(s, { title: "Lamarin", body: "Notifikasi berfungsi. Pengingat akan muncul seperti ini.", url: "/", tag: "tes" })) sent++;
      else {
        expired++;
        await supabase.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
      }
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      const body = (e as { body?: string }).body;
      errors.push(`${code ?? "?"}${body ? ` ${String(body).slice(0, 80)}` : ""}`);
    }
  }
  if (sent) return NextResponse.json({ ok: true, sent, expired, failed: errors.length });
  if (errors.length) {
    return NextResponse.json(
      { error: `Layanan push menolak (${errors[0]}). Biasanya kunci VAPID di server tidak sama dengan yang dipakai saat menyalakan notifikasi. Matikan lalu nyalakan lagi saklarnya.` },
      { status: 502 },
    );
  }
  return NextResponse.json({ error: "Langganan lama sudah tidak berlaku dan dihapus. Matikan lalu nyalakan lagi saklar notifikasi, lalu coba tes lagi." }, { status: 410 });
}
