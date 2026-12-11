import * as webpush from "web-push";

export type PushPayload = { title: string; body: string; url?: string; tag?: string };
export type Sub = { endpoint: string; p256dh: string; auth: string };

export function pushReady() {
  return !!(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

/** Kirim ke satu perangkat. Mengembalikan false bila langganan sudah mati (404/410) supaya bisa dihapus. */
export async function sendPush(sub: Sub, payload: PushPayload): Promise<boolean> {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:admin@example.com",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload),
      { TTL: 60 * 60 * 12 },
    );
    return true;
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) return false;
    throw e;
  }
}
