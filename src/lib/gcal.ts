import { createHash } from "node:crypto";
import { KIND, addDays, todayWib, type CalItem } from "@/lib/calendar";

const API = "https://www.googleapis.com/calendar/v3";

export const GCAL_SCOPE = "https://www.googleapis.com/auth/calendar.app.created";
export const gcalConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export class GcalAuthError extends Error {}

/** Tukar refresh token jadi access token. Gagal berarti sambungan sudah dicabut atau kedaluwarsa. */
export async function accessToken(refresh: string): Promise<string> {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  const j = (await r.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!r.ok || !j.access_token) throw new GcalAuthError(j.error ?? "token");
  return j.access_token;
}

async function call(token: string, path: string, init?: RequestInit) {
  const r = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  return r;
}

/** Buat kalender khusus "Lamarin" supaya mudah disembunyikan atau dihapus, dan tidak mengotori kalender utama. */
export async function ensureCalendar(token: string, existing: string | null): Promise<string> {
  if (existing) {
    const r = await call(token, `/calendars/${encodeURIComponent(existing)}`);
    if (r.ok) return existing;
  }
  const r = await call(token, "/calendars", { method: "POST", body: JSON.stringify({ summary: "Lamarin", description: "Agenda lamaran kerja dari Lamarin", timeZone: "Asia/Jakarta" }) });
  const j = (await r.json()) as { id?: string };
  if (!r.ok || !j.id) throw new Error("Gagal membuat kalender Lamarin di Google Calendar.");
  return j.id;
}

const eventId = (id: string) => createHash("sha1").update(id).digest("hex"); // hex valid sebagai id event Google

function body(i: CalItem) {
  const base = {
    summary: `${KIND[i.kind].label}: ${i.title}`,
    description: i.sub,
    extendedProperties: { private: { lamarin: "1" } },
  };
  if (i.time) {
    const start = new Date(`${i.date}T${i.time}:00+07:00`);
    const end = new Date(start.getTime() + 3600_000);
    return { ...base, start: { dateTime: start.toISOString(), timeZone: "Asia/Jakarta" }, end: { dateTime: end.toISOString(), timeZone: "Asia/Jakarta" } };
  }
  return { ...base, start: { date: i.date }, end: { date: addDays(i.date, 1) } };
}

/** Samakan kalender Google dengan agenda mendatang di Lamarin: tambah, perbarui, dan hapus yang sudah tidak ada. */
export async function syncItems(token: string, calId: string, items: CalItem[]) {
  const cal = encodeURIComponent(calId);
  const today = todayWib();
  const wanted = new Map(items.filter((i) => i.date >= today).map((i) => [eventId(i.id), i]));

  const queue = [...wanted.entries()];
  let done = 0;
  const worker = async () => {
    for (let e = queue.shift(); e; e = queue.shift()) {
      const [id, item] = e;
      const r = await call(token, `/calendars/${cal}/events`, { method: "POST", body: JSON.stringify({ id, ...body(item) }) });
      if (r.status === 409) await call(token, `/calendars/${cal}/events/${id}`, { method: "PUT", body: JSON.stringify(body(item)) });
      done++;
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));

  // Hapus agenda Lamarin yang sudah tidak berlaku (mis. follow-up yang sudah ditangani).
  const list = await call(token, `/calendars/${cal}/events?privateExtendedProperty=lamarin%3D1&timeMin=${encodeURIComponent(`${today}T00:00:00+07:00`)}&maxResults=2500&singleEvents=true`);
  const lj = (await list.json().catch(() => ({}))) as { items?: { id: string }[] };
  let removed = 0;
  for (const ev of lj.items ?? []) {
    if (!wanted.has(ev.id)) {
      await call(token, `/calendars/${cal}/events/${ev.id}`, { method: "DELETE" });
      removed++;
    }
  }
  return { synced: done, removed };
}
