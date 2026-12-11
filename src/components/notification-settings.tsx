"use client";

import { useEffect, useState, useTransition } from "react";
import { Bell, BellRing, Clock, Hourglass, CalendarClock } from "lucide-react";
import { Group, Row, TileIcon } from "@/components/common";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { simpanPreferensi } from "@/app/(app)/lainnya/actions";

type Prefs = { notif_followup: boolean; notif_deadline: boolean; notif_jadwal: boolean };
type State = "memuat" | "tidak-didukung" | "ditolak" | "mati" | "hidup";

function b64ToUint8(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function NotificationSettings({ prefs, vapidKey }: { prefs: Prefs; vapidKey: string | null }) {
  const [state, setState] = useState<State>("memuat");
  const [msg, setMsg] = useState<string | null>(null);
  const [p, setP] = useState(prefs);
  const [, start] = useTransition();

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setState("tidak-didukung");
      if (Notification.permission === "denied") return setState("ditolak");
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      setState(sub && Notification.permission === "granted" ? "hidup" : "mati");
    })().catch(() => setState("tidak-didukung"));
  }, []);

  const nyalakan = async () => {
    setMsg(null);
    if (!vapidKey) return setMsg("Kunci notifikasi belum diisi di server (lihat README).");
    const izin = await Notification.requestPermission();
    if (izin !== "granted") return setState(izin === "denied" ? "ditolak" : "mati");
    const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js"));
    await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToUint8(vapidKey) }));
    const r = await fetch("/api/push/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub.toJSON()) });
    if (!r.ok) return setMsg("Gagal menyimpan langganan. Sudah menjalankan migrasi 0002?");
    setState("hidup");
  };

  const matikan = async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await fetch("/api/push/subscribe", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
      await sub.unsubscribe();
    }
    setState("mati");
  };

  const tes = async () => {
    setMsg(null);
    const r = await fetch("/api/push/test", { method: "POST" });
    const j = (await r.json().catch(() => ({}))) as { error?: string; sent?: number };
    setMsg(r.ok ? `Terkirim ke ${j.sent ?? 1} perangkat. Kalau belum muncul, cek izin notifikasi Lamarin di pengaturan HP dan mode jangan ganggu.` : (j.error ?? `Gagal mengirim (kode ${r.status}).`));
  };

  const setPref = (k: keyof Prefs, v: boolean) => {
    setP((x) => ({ ...x, [k]: v }));
    start(() => simpanPreferensi(k, v));
  };

  const hint =
    state === "tidak-didukung"
      ? "Browser ini belum mendukung notifikasi. Di iPhone, pasang dulu ke Layar Utama (Bagikan > Tambah ke Layar Utama)."
      : state === "ditolak"
        ? "Notifikasi diblokir. Izinkan lewat pengaturan situs di browser."
        : "Pengingat dikirim sekali sehari, pagi hari.";

  return (
    <>
      <Group header="Notifikasi" footer={msg ?? hint}>
        <Row
          icon={<TileIcon tone="bg-rose-500">{state === "hidup" ? <BellRing /> : <Bell />}</TileIcon>}
          label="Notifikasi di perangkat ini"
          sub={state === "hidup" ? "Aktif" : state === "memuat" ? "Memeriksa…" : "Mati"}
          trailing={
            <Switch
              checked={state === "hidup"}
              disabled={state === "memuat" || state === "tidak-didukung" || state === "ditolak"}
              onCheckedChange={(v) => (v ? nyalakan() : matikan())}
              aria-label="Notifikasi di perangkat ini"
            />
          }
        />
        {state === "hidup" ? (
          <div className="flex min-h-[52px] items-center justify-between px-4">
            <span className="text-[13px] text-muted-foreground">Kirim notifikasi uji</span>
            <Button size="sm" variant="secondary" onClick={tes}>Kirim tes</Button>
          </div>
        ) : null}
      </Group>

      {state === "hidup" ? (
        <Group header="Ingatkan saya">
          {(
            [
              ["notif_followup", "Saatnya follow-up", "Setelah 7 hari tanpa kabar", Clock, "bg-amber-500"],
              ["notif_deadline", "Lowongan segera tutup", "Hari ini atau besok", Hourglass, "bg-red-500"],
              ["notif_jadwal", "Jadwal tes dan interview", "36 jam sebelumnya", CalendarClock, "bg-violet-500"],
            ] as const
          ).map(([k, label, sub, Icon, tone]) => (
            <Row
              key={k}
              icon={<TileIcon tone={tone}><Icon /></TileIcon>}
              label={label}
              sub={sub}
              trailing={<Switch checked={p[k]} onCheckedChange={(v) => setPref(k, v)} aria-label={label} />}
            />
          ))}
        </Group>
      ) : null}
    </>
  );
}
