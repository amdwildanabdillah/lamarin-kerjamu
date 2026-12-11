import Link from "next/link";
import { AlarmClock, ChevronRight, CalendarClock, ClipboardList, Hourglass, Sparkles, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import { ACTIVE_STAGES, CLOSED_STAGES, FOLLOW_UP_DAYS, SCHEDULE_JENIS, STAGES, STAGE_DOT, type Stage } from "@/lib/constants";
import { daysUntil, fmtDateTime, needsFollowUp } from "@/lib/format";
import { getCustomStages } from "@/lib/options";
import { AppCard } from "@/components/app-card";
import { profileOf } from "@/lib/profile";
import { Avatar, EmptyState, Group, PageHeader, Row, Tile, TileIcon } from "@/components/common";
import { responseRate } from "@/lib/stats";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const { supabase, user } = await requireUser();
  const apps = await listApplications(supabase);
  const custom = await getCustomStages(supabase);
  const nowIso = new Date().toISOString();
  const { data: schedules } = await supabase
    .from("schedules")
    .select("id, jenis, mulai, tempat_atau_link, application_id, applications(posisi, companies(nama))")
    .gte("mulai", nowIso)
    .order("mulai")
    .limit(3);

  const profile = profileOf(user);
  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const active = apps.filter((a) => ACTIVE_STAGES.includes(a.tahap));
  const todo = apps.filter((a) => a.tahap === "Belum dilamar");
  const closed = apps.filter((a) => CLOSED_STAGES.includes(a.tahap));
  const followUp = active.filter((a) => needsFollowUp(a));
  const closingSoon = todo
    .filter((a) => a.batas_lowongan && daysUntil(a.batas_lowongan) >= 0 && daysUntil(a.batas_lowongan) <= 7)
    .sort((a, b) => (a.batas_lowongan! < b.batas_lowongan! ? -1 : 1));
  const topPicks = todo.filter((a) => a.prioritas === 1 && !closingSoon.includes(a)).slice(0, 4);
  const interviewing = active.filter((a) =>
    ["Tes / Psikotes", "Interview HR", "Interview User", "Offering"].includes(a.tahap),
  ).length;

  const resp = responseRate(apps);
  const counts = STAGES.map((s) => ({ stage: s, n: apps.filter((a) => a.tahap === s).length })).filter((c) => c.n);

  if (!apps.length) {
    return (
      <>
        <PageHeader title="Beranda" subtitle={today} />
        <EmptyState
          icon={<Sparkles />}
          title="Belum ada lamaran"
          body="Tempel link atau teks lowongan, nanti aku isi kolomnya. Data dari sheet bisa diimpor sekali lewat skrip di README."
          action={
            <Button asChild size="lg">
              <Link href="/lamaran/baru">Tambah lamaran</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={profile.panggilan ? `Halo, ${profile.panggilan}` : "Beranda"}
        subtitle={today}
        trailing={
          <Link href="/lainnya/profil" aria-label="Profil" className="rounded-full transition-transform active:scale-90">
            <Avatar nama={profile.nama} email={profile.email} src={profile.avatar} className="size-12" />
          </Link>
        }
      />

      <div className="space-y-5 px-4 md:px-6">
        {/* Bento: hero 2x2 di desktop, 2 kolom di HP */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Link
            href="/lamaran?tahap=aktif"
            style={{ "--h": 150 } as React.CSSProperties}
            className="group tint relative col-span-2 overflow-hidden rounded-[22px] p-4 transition-all hover:brightness-110 active:scale-[0.99] lg:row-span-2"
          >
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full bg-primary/25 blur-3xl" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] text-muted-foreground">Lamaran aktif</p>
                <p className="tabular mt-1 text-[44px] font-bold leading-none tracking-tight">{active.length}</p>
              </div>
              {interviewing ? (
                <Badge className="bg-primary/15 text-primary">{interviewing} tes / interview</Badge>
              ) : (
                <ChevronRight className="mt-1 size-5 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
              )}
            </div>

            {/* Sebaran per tahap: ruas bulat dengan jarak, bukan satu garis menempel */}
            <div className="relative mt-5 flex h-2.5 gap-1">
              {counts.map((c) => (
                <span key={c.stage} className={cn("h-full min-w-1.5 rounded-full", STAGE_DOT[c.stage as Stage])} style={{ flexGrow: c.n }} />
              ))}
            </div>
            <div className="relative mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
              {[...counts].sort((x, y) => y.n - x.n).slice(0, 4).map((c) => (
                <span key={c.stage} className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">
                  <span className={cn("size-1.5 shrink-0 rounded-full", STAGE_DOT[c.stage as Stage])} />
                  <span className="truncate">{c.stage}</span>
                  <span className="tabular ml-auto font-medium text-foreground">{c.n}</span>
                </span>
              ))}
            </div>

            <div className="relative mt-4 grid grid-cols-3 divide-x divide-border/70 rounded-2xl bg-foreground/[0.04] py-2.5 text-center">
              {[
                { n: apps.length, l: "Total" },
                { n: todo.length, l: "Belum dilamar" },
                { n: closed.length, l: "Selesai" },
              ].map((x) => (
                <div key={x.l}>
                  <p className="tabular text-[17px] font-semibold leading-none">{x.n}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{x.l}</p>
                </div>
              ))}
            </div>
          </Link>

          <Tile
            href={followUp.length ? "#follow-up" : undefined}
            notice={`Belum ada lamaran yang perlu follow-up. Muncul di sini kalau sebuah lamaran ${FOLLOW_UP_DAYS} hari tanpa kabar.`}
            icon={<AlarmClock />}
            tone="amber"
            label="Perlu follow-up"
            value={<span className={followUp.length ? "text-warning" : ""}>{followUp.length}</span>}
            hint={`${FOLLOW_UP_DAYS} hari tanpa kabar`}
          />
          <Tile
            href={closingSoon.length ? "#segera-tutup" : undefined}
            notice="Tidak ada lowongan yang tutup dalam 7 hari. Isi tanggal batas di lamaran yang belum dilamar supaya muncul di sini."
            icon={<Hourglass />}
            tone="red"
            label="Segera tutup"
            value={<span className={closingSoon.length ? "text-destructive" : ""}>{closingSoon.length}</span>}
            hint="dalam 7 hari"
          />
          <Tile
            href="/statistik"
            icon={<TrendingUp />}
            tone="emerald"
            label="Respons HR"
            value={`${resp.pct}%`}
            hint={`${resp.responded} dari ${resp.sent} dilamar`}
          />
          <Tile
            href="/lamaran?tahap=Belum dilamar"
            icon={<ClipboardList />}
            tone="sky"
            label="Belum dilamar"
            value={todo.length}
            hint={`${todo.filter((a) => a.prioritas === 1).length} prioritas 1`}
          />
        </div>

        {/* Jadwal terdekat */}
        {schedules?.length ? (
          <Group header="Jadwal terdekat">
            {schedules.map((s) => {
              const app = s.applications as unknown as { posisi: string; companies: { nama: string } | null } | null;
              return (
                <Row
                  key={s.id}
                  href={`/lamaran/${s.application_id}`}
                  icon={
                    <TileIcon tone="bg-primary text-primary-foreground">
                      <CalendarClock />
                    </TileIcon>
                  }
                  label={<span className="font-semibold">{fmtDateTime(s.mulai)}</span>}
                  sub={`${SCHEDULE_JENIS.find((j) => j.value === s.jenis)?.label} · ${app?.companies?.nama ?? app?.posisi}`}
                />
              );
            })}
          </Group>
        ) : null}

        {followUp.length ? (
          <section id="follow-up" className="scroll-mt-6">
            <SectionTitle>Perlu follow-up</SectionTitle>
            <CardGrid>
              {followUp.map((a) => (
                <AppCard key={a.id} app={a} custom={custom} />
              ))}
            </CardGrid>
          </section>
        ) : null}

        {closingSoon.length ? (
          <section id="segera-tutup" className="scroll-mt-6">
            <SectionTitle>Segera tutup</SectionTitle>
            <CardGrid>
              {closingSoon.map((a) => (
                <AppCard key={a.id} app={a} custom={custom} />
              ))}
            </CardGrid>
          </section>
        ) : null}

        {topPicks.length ? (
          <section>
            <SectionTitle href="/lamaran?tahap=Belum dilamar">Prioritas lamar dulu</SectionTitle>
            <CardGrid>
              {topPicks.map((a) => (
                <AppCard key={a.id} app={a} custom={custom} />
              ))}
            </CardGrid>
          </section>
        ) : null}
      </div>
    </>
  );
}

function SectionTitle({ children, href }: { children: React.ReactNode; href?: string }) {
  return (
    <div className="flex items-baseline justify-between px-1 pb-2">
      <h2 className="text-[17px] font-semibold">{children}</h2>
      {href ? (
        <Link href={href} className="text-[13px] font-medium text-primary">
          Lihat semua
        </Link>
      ) : null}
    </div>
  );
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}
