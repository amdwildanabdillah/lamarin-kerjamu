import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/lib/allowed-email";
import { listApplications } from "@/lib/data";
import { buildItems, KIND, todayWib, addDays } from "@/lib/calendar";
import type { Schedule } from "@/lib/types";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const ymd = (d: string) => d.replace(/-/g, "");

/** Ekspor agenda mendatang ke berkas .ics. Bisa diimpor ke Google Calendar, Apple Calendar, atau Outlook. */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isAllowedEmail(user.email)) return NextResponse.json({ error: "Belum login" }, { status: 401 });

  const [apps, { data: sch }] = await Promise.all([listApplications(supabase), supabase.from("schedules").select("*")]);
  const today = todayWib();
  const items = buildItems(apps, (sch ?? []) as Schedule[]).filter((i) => i.date >= today);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");

  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lamarin//ID", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Lamarin"];
  for (const i of items) {
    lines.push("BEGIN:VEVENT", `UID:${i.id}@lamarin`, `DTSTAMP:${stamp}`);
    if (i.time) {
      const hhmm = i.time.replace(":", "");
      const endH = String((Number(i.time.slice(0, 2)) + 1) % 24).padStart(2, "0");
      lines.push(`DTSTART;TZID=Asia/Jakarta:${ymd(i.date)}T${hhmm}00`, `DTEND;TZID=Asia/Jakarta:${ymd(i.date)}T${endH}${i.time.slice(3)}00`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${ymd(i.date)}`, `DTEND;VALUE=DATE:${ymd(addDays(i.date, 1))}`);
    }
    lines.push(`SUMMARY:${esc(`${KIND[i.kind].label}: ${i.title}`)}`, `DESCRIPTION:${esc(i.sub)}`, "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return new NextResponse(lines.join("\r\n"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="lamarin.ics"' },
  });
}
