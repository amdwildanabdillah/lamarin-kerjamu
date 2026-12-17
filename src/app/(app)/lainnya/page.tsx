import { Activity, CircleHelp, Download, FileText, Info, LogOut, MessageSquareText, ScrollText, ShieldCheck, ListChecks, Globe } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { isDemoUser } from "@/lib/demo";
import { signOut } from "@/app/login/actions";
import { FOLLOW_UP_DAYS } from "@/lib/constants";
import { profileOf } from "@/lib/profile";
import { Avatar, Group, PageHeader, Row, TileIcon } from "@/components/common";
import { ThemeSwitch } from "@/components/theme-switch";
import { NotificationSettings } from "@/components/notification-settings";
import { Button } from "@/components/ui/button";

export default async function LainnyaPage() {
  const { supabase, user } = await requireUser();
  const [{ count: nTemplate }, { count: nDokumen }] = await Promise.all([
    supabase.from("templates").select("*", { count: "exact", head: true }),
    supabase.from("documents").select("*", { count: "exact", head: true }),
  ]);
  const { data: pref } = await supabase.from("user_settings").select("notif_followup,notif_deadline,notif_jadwal").maybeSingle();
  const prefs = { notif_followup: pref?.notif_followup ?? true, notif_deadline: pref?.notif_deadline ?? true, notif_jadwal: pref?.notif_jadwal ?? true };
  const p = profileOf(user);

  return (
    <>
      <PageHeader title="Lainnya" subtitle="Bahan lamaran, tampilan, dan akun" />
      <div className="space-y-5 px-4 pb-4 md:px-6">
        <Group>
          <Row
            href="/lainnya/profil"
            icon={<Avatar nama={p.nama} email={p.email} src={p.avatar} className="size-11" />}
            label={<span className="font-semibold">{p.nama ?? "Akunmu"}</span>}
            sub={`${p.email} · ${p.metode}`}
          />
        </Group>

        <Group header="Bahan lamaran" footer="Dipakai saat menekan Lamar atau Pesan di halaman lamaran.">
          <Row
            href="/template"
            icon={
              <TileIcon tone="bg-emerald-500">
                <MessageSquareText />
              </TileIcon>
            }
            label="Template pesan"
            sub="Surat lamaran, follow-up, balas HR"
            value={nTemplate ?? 0}
          />
          <Row
            href="/dokumen"
            icon={
              <TileIcon tone="bg-indigo-500">
                <FileText />
              </TileIcon>
            }
            label="Dokumen"
            sub="CV dan portofolio di Google Drive"
            value={nDokumen ?? 0}
          />
        </Group>

        <Group header="Sesuaikan" footer="Daftar ini muncul di form dan statistik. Isi sendiri sesuai caramu melamar.">
          <Row
            href="/lainnya/sumber"
            icon={
              <TileIcon tone="bg-sky-500">
                <Globe />
              </TileIcon>
            }
            label="Sumber lowongan"
            sub="JobStreet, LinkedIn, atau tambah sendiri"
          />
          <Row
            href="/lainnya/status"
            icon={
              <TileIcon tone="bg-violet-500">
                <ListChecks />
              </TileIcon>
            }
            label="Status lamaran"
            sub="Tambah tahap sendiri di luar bawaan"
          />
        </Group>

        <NotificationSettings prefs={prefs} vapidKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null} />

        <Group header="Tampilan" flush={false}>
          <ThemeSwitch />
        </Group>

        <Group header="Data" footer={`Lamaran dianggap perlu follow-up setelah ${FOLLOW_UP_DAYS} hari tanpa kabar.`}>
          <Row
            href="/api/export"
            external
            icon={
              <TileIcon tone="bg-sky-500">
                <Download />
              </TileIcon>
            }
            label="Ekspor CSV"
            sub="Cadangan semua lamaran"
          />
        </Group>

        <Group header="Bantuan dan info">
          {!isDemoUser(user) && (
            <Row href="/lainnya/instalasi" icon={<TileIcon tone="bg-emerald-600"><Activity /></TileIcon>} label="Cek pemasangan" sub="Akses tabel dan pengaturan fitur" />
          )}
          <Row href="/lainnya/bantuan" icon={<TileIcon tone="bg-orange-500"><CircleHelp /></TileIcon>} label="Bantuan" sub="Cara pakai, pasang ke layar utama" />
          <Row href="/lainnya/privasi" icon={<TileIcon tone="bg-teal-500"><ShieldCheck /></TileIcon>} label="Kebijakan privasi" sub="Data apa yang disimpan" />
          <Row href="/lainnya/syarat" icon={<TileIcon tone="bg-violet-500"><ScrollText /></TileIcon>} label="Syarat penggunaan" />
          <Row href="/lainnya/tentang" icon={<TileIcon tone="bg-zinc-500"><Info /></TileIcon>} label="Tentang Lamarin" value="v0.1.0" />
        </Group>

        <form action={signOut}>
          <Button variant="destructive" size="lg" className="w-full">
            <LogOut /> Keluar
          </Button>
        </form>
      </div>
    </>
  );
}
