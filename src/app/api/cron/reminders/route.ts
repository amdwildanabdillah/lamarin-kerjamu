import { NextResponse } from "next/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { pushReady, sendPush } from "@/lib/push";
import { daysUntil, needsFollowUp } from "@/lib/format";
import { isAllowedEmail } from "@/lib/allowed-email";

// Dipanggil harian oleh Vercel Cron (lihat vercel.json). Dijaga CRON_SECRET.
// Butuh SUPABASE_SERVICE_ROLE_KEY di server, karena berjalan tanpa sesi login.
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!pushReady() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.json({ error: "belum dikonfigurasi" }, { status: 503 });

  const db = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: subs } = await db.from("push_subscriptions").select("user_id,endpoint,p256dh,auth");
  const users = [...new Set((subs ?? []).map((s) => s.user_id))];
  let sent = 0;

  for (const uid of users) {
    // Kunci service role melewati RLS, jadi saring sendiri: hanya pemilik ALLOWED_EMAIL yang dikirimi pengingat.
    const { data: owner } = await db.auth.admin.getUserById(uid);
    if (!isAllowedEmail(owner?.user?.email)) continue;
    const { data: pref } = await db.from("user_settings").select("*").eq("user_id", uid).maybeSingle();
    const on = { followup: pref?.notif_followup ?? true, deadline: pref?.notif_deadline ?? true, jadwal: pref?.notif_jadwal ?? true };
    const { data: apps } = await db.from("applications").select("id,posisi,tahap,update_terakhir,batas_lowongan").eq("user_id", uid);
    const items: { title: string; body: string; url: string; tag: string }[] = [];

    if (on.followup) {
      const f = (apps ?? []).filter((a) => needsFollowUp(a));
      if (f.length) items.push({ title: "Saatnya follow-up", body: f.length === 1 ? f[0].posisi : `${f.length} lamaran menunggu follow-up`, url: "/", tag: "followup" });
    }
    if (on.deadline) {
      const d = (apps ?? []).filter((a) => a.tahap === "Belum dilamar" && a.batas_lowongan && daysUntil(a.batas_lowongan) >= 0 && daysUntil(a.batas_lowongan) <= 1);
      if (d.length) items.push({ title: "Lowongan segera tutup", body: d.length === 1 ? d[0].posisi : `${d.length} lowongan tutup hari ini atau besok`, url: "/lamaran?tahap=Belum%20dilamar", tag: "deadline" });
    }
    if (on.jadwal) {
      const now = new Date();
      const { data: sch } = await db.from("schedules").select("jenis,mulai").eq("user_id", uid).gte("mulai", now.toISOString()).lte("mulai", new Date(now.getTime() + 36 * 3600e3).toISOString());
      if (sch?.length) items.push({ title: "Jadwal terdekat", body: sch.length === 1 ? `Ada ${sch[0].jenis.replace("_", " ")} dalam 36 jam ke depan` : `${sch.length} jadwal dalam 36 jam ke depan`, url: "/", tag: "jadwal" });
    }

    for (const s of (subs ?? []).filter((x) => x.user_id === uid)) {
      for (const it of items) {
        if (await sendPush(s, it)) sent++;
        else { await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint); break; }
      }
    }
  }
  return NextResponse.json({ ok: true, sent });
}
