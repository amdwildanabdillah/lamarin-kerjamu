"use client";

import { useState, useTransition } from "react";
import { CalendarPlus, RefreshCw, Unplug } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Group, Row, TileIcon } from "@/components/common";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { disconnectGoogleCalendar, syncGoogleCalendar } from "@/app/(app)/kalender/actions";

const SCOPE = "https://www.googleapis.com/auth/calendar.app.created";

/** Kartu sambungan kalender: Google Calendar (opsional, tidak semua orang punya) dan berkas .ics untuk kalender mana pun. */
export function CalendarSync({ configured, connected, lastSync }: { configured: boolean; connected: boolean; lastSync: string | null }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(false);
  const [askDisconnect, setAskDisconnect] = useState(false);

  const connect = async () => {
    setBusy(true);
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/kalender`,
        scopes: SCOPE,
        queryParams: { access_type: "offline", prompt: "consent select_account" },
      },
    });
  };
  const sync = () =>
    start(async () => {
      const r = await syncGoogleCalendar();
      (r.ok ? toast.success : toast.error)(r.pesan);
    });
  const disconnect = () =>
    start(async () => {
      const r = await disconnectGoogleCalendar();
      toast.success(r.pesan);
    });

  const last = lastSync
    ? `Otomatis tiap ada perubahan · terakhir ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(lastSync))}`
    : "Belum pernah disinkronkan";

  return (
    <Group
      header="Sambungkan kalender lain"
      footer="Opsional. Lamarin membuat kalender sendiri bernama Lamarin dan tidak membaca atau mengubah kalender lainmu."
    >
      <div className="flex min-h-[60px] items-center gap-3 px-4 py-2">
        <TileIcon tone="bg-blue-500">
          <CalendarPlus />
        </TileIcon>
        <div className="min-w-0 flex-1">
          <p className="text-[15px]">Google Calendar</p>
          <p className="truncate text-[12px] text-muted-foreground">
            {!configured ? "Belum dikonfigurasi di server" : connected ? last : "Agenda otomatis muncul di Google Calendar"}
          </p>
        </div>
        {!configured ? null : connected ? (
          <Button size="sm" variant="secondary" onClick={sync} disabled={pending}>
            <RefreshCw className={pending ? "animate-spin" : ""} /> {pending ? "Menyinkronkan…" : "Sinkronkan"}
          </Button>
        ) : (
          <Button size="sm" onClick={connect} disabled={busy}>
            {busy ? "Membuka…" : "Hubungkan"}
          </Button>
        )}
      </div>
      {configured && connected ? (
        <button
          type="button"
          onClick={() => setAskDisconnect(true)}
          disabled={pending}
          className="flex min-h-[48px] w-full items-center gap-3 px-4 text-left text-[14px] text-destructive transition-colors active:bg-foreground/[0.07]"
        >
          <Unplug className="size-[18px]" /> Putuskan sambungan Google Calendar
        </button>
      ) : null}
      <Row
        href="/api/calendar"
        external
        icon={
          <TileIcon tone="bg-zinc-500">
            <CalendarPlus />
          </TileIcon>
        }
        label="Berkas kalender (.ics)"
        sub="Apple, Outlook, atau kalender lain"
      />
      <Confirm
        open={askDisconnect}
        onOpenChange={setAskDisconnect}
        title="Putuskan Google Calendar?"
        body="Agenda berhenti disinkronkan otomatis. Kalender Lamarin di Google tidak ikut terhapus. Kamu bisa menghubungkan lagi kapan saja."
        onConfirm={disconnect}
      />
    </Group>
  );
}
