import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, ListTree } from "lucide-react";
import { CalendarMenu } from "@/components/calendar-menu";
import { CalendarSync } from "@/components/calendar-sync";
import { gcalConfigured } from "@/lib/gcal";
import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import type { Schedule } from "@/lib/types";
import { KIND, addDays, buildItems, todayWib, type CalItem } from "@/lib/calendar";
import { EmptyState, Group, PageHeader } from "@/components/common";
import { cn } from "@/lib/utils";

type SP = { bulan?: string; tgl?: string; lihat?: string };

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const dayLong = (d: string) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
const dayShort = (d: string) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

function monthNav(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

function ItemRow({ i, showDate }: { i: CalItem; showDate?: boolean }) {
  const k = KIND[i.kind];
  return (
    <Link
      href={`/lamaran/${i.appId}`}
      className="group flex min-h-[56px] items-center gap-3 px-4 py-2 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.07]"
    >
      <span className={cn("size-2.5 shrink-0 rounded-full", k.dot)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-medium">{i.title}</p>
        <p className="truncate text-[12px] text-muted-foreground">
          {showDate ? `${dayShort(i.date)} · ` : ""}
          {i.time ? `${i.time} · ` : ""}
          {i.sub}
        </p>
      </div>
      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", k.chip)}>{k.label}</span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export default async function KalenderPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { supabase } = await requireUser();
  const [apps, { data: sch }, { data: gc }] = await Promise.all([
    listApplications(supabase),
    supabase.from("schedules").select("*"),
    supabase.from("google_calendar").select("last_sync").maybeSingle(),
  ]);
  const sync = <CalendarSync configured={gcalConfigured()} connected={!!gc} lastSync={gc?.last_sync ?? null} />;
  const items = buildItems(apps, (sch ?? []) as Schedule[]);

  const today = todayWib();
  const selected = sp.tgl && /^\d{4}-\d{2}-\d{2}$/.test(sp.tgl) ? sp.tgl : today;
  const ym = sp.bulan && /^\d{4}-\d{2}$/.test(sp.bulan) ? sp.bulan : selected.slice(0, 7);
  const timeline = sp.lihat === "linimasa";

  const tabs = (
    <div className="grid grid-cols-2 rounded-full bg-card p-1">
      {[
        { key: "", label: "Kalender", icon: CalendarDays },
        { key: "linimasa", label: "Linimasa", icon: ListTree },
      ].map(({ key, label, icon: Icon }) => (
        <Link
          key={key}
          href={key ? `/kalender?lihat=${key}` : "/kalender"}
          className={cn(
            "flex h-8 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium transition-colors [&>svg]:size-4",
            (timeline ? "linimasa" : "") === key ? "bg-accent text-foreground" : "text-muted-foreground",
          )}
        >
          <Icon /> {label}
        </Link>
      ))}
    </div>
  );

  const header = (
    <PageHeader
      title="Kalender"
      subtitle="Semua tanggal penting dari semua lamaran"
      action={<CalendarMenu />}
    />
  );

  if (!items.length) {
    return (
      <>
        {header}
        <EmptyState icon={<CalendarDays />} title="Belum ada agenda" body="Isi tanggal di bagian Perjalanan pada sebuah lamaran, atau tambahkan jadwal interview. Semuanya muncul di sini." />
        <div className="px-4 pb-6 md:px-6">{sync}</div>
      </>
    );
  }

  // ---- Linimasa: semua agenda berurutan, yang akan datang dulu ----
  if (timeline) {
    const upcoming = items.filter((i) => i.date >= today);
    const past = items.filter((i) => i.date < today).reverse();
    const byDate = (list: CalItem[]) => {
      const m = new Map<string, CalItem[]>();
      for (const i of list) m.set(i.date, [...(m.get(i.date) ?? []), i]);
      return [...m.entries()];
    };
    const block = (title: string, list: CalItem[]) =>
      list.length ? (
        <section key={title} className="space-y-3">
          <h2 className="px-1 text-[15px] font-semibold">{title}</h2>
          {byDate(list).map(([d, rows]) => (
            <Group key={d} header={d === today ? `Hari ini · ${dayShort(d)}` : dayShort(d)}>
              {rows.map((i) => (
                <ItemRow key={i.id} i={i} />
              ))}
            </Group>
          ))}
        </section>
      ) : null;
    return (
      <>
        {header}
        <div className="space-y-5 px-4 pb-6 md:px-6">
          {tabs}
          {block("Akan datang", upcoming)}
          {block("Sebelumnya", past)}
          {sync}
        </div>
      </>
    );
  }

  // ---- Kalender bulanan ----
  const [y, m] = ym.split("-").map(Number);
  const first = `${ym}-01`;
  const startDow = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Senin = 0
  const gridStart = addDays(first, -startDow);
  const cells = Array.from({ length: 42 }, (_, n) => addDays(gridStart, n));
  const rows = cells.length / 7 - (cells.slice(35).every((d) => d.slice(0, 7) !== ym) ? 1 : 0);
  const shown = cells.slice(0, rows * 7);
  const byDay = new Map<string, CalItem[]>();
  for (const i of items) byDay.set(i.date, [...(byDay.get(i.date) ?? []), i]);
  const dayItems = byDay.get(selected) ?? [];
  const next = items.filter((i) => i.date > selected).slice(0, 5);

  return (
    <>
      {header}
      <div className="space-y-5 px-4 pb-6 md:px-6">
        {tabs}

        <section className="surface rounded-[20px] p-3.5">
          <div className="flex items-center justify-between pb-2">
            <Link href={`/kalender?bulan=${monthNav(ym, -1)}`} aria-label="Bulan sebelumnya" className="grid size-9 place-items-center rounded-full transition-colors active:bg-foreground/10">
              <ChevronLeft className="size-5" />
            </Link>
            <div className="text-center">
              <h2 className="text-[15px] font-semibold">
                {MONTHS[m - 1]} {y}
              </h2>
              {ym !== today.slice(0, 7) ? (
                <Link href="/kalender" className="text-[12px] text-primary">
                  Ke hari ini
                </Link>
              ) : null}
            </div>
            <Link href={`/kalender?bulan=${monthNav(ym, 1)}`} aria-label="Bulan berikutnya" className="grid size-9 place-items-center rounded-full transition-colors active:bg-foreground/10">
              <ChevronRight className="size-5" />
            </Link>
          </div>
          <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground">
            {DAYS.map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5">
            {shown.map((d) => {
              const inMonth = d.slice(0, 7) === ym;
              const list = byDay.get(d) ?? [];
              const kinds = [...new Set(list.map((i) => i.kind))].slice(0, 3);
              const isSel = d === selected;
              const isToday = d === today;
              return (
                <Link
                  key={d}
                  href={`/kalender?bulan=${ym}&tgl=${d}`}
                  aria-label={`${dayLong(d)}${list.length ? `, ${list.length} agenda` : ""}`}
                  aria-current={isToday ? "date" : undefined}
                  className={cn(
                    "flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[14px] transition-all active:scale-90",
                    !inMonth && "text-muted-foreground/40",
                    isSel ? "bg-primary font-semibold text-primary-foreground" : isToday ? "font-semibold text-primary ring-1 ring-inset ring-primary/50" : "hover:bg-foreground/[0.06]",
                  )}
                >
                  <span className="tabular leading-none">{Number(d.slice(8))}</span>
                  <span className="flex h-1.5 items-center gap-0.5">
                    {kinds.map((k) => (
                      <span key={k} className={cn("size-1.5 rounded-full", isSel ? "bg-primary-foreground/80" : KIND[k].dot)} />
                    ))}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <Group header={selected === today ? `Hari ini · ${dayLong(selected)}` : dayLong(selected)}>
          {dayItems.length ? (
            dayItems.map((i) => <ItemRow key={i.id} i={i} />)
          ) : (
            <p className="px-4 py-4 text-[13px] text-muted-foreground">Tidak ada agenda di hari ini.</p>
          )}
        </Group>

        {next.length ? (
          <Group header="Berikutnya">
            {next.map((i) => (
              <ItemRow key={i.id} i={i} showDate />
            ))}
          </Group>
        ) : null}

        {sync}

        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 pt-1 text-[11px] text-muted-foreground">
          {(Object.keys(KIND) as (keyof typeof KIND)[]).map((k) => (
            <span key={k} className="flex items-center gap-1">
              <span className={cn("size-1.5 rounded-full", KIND[k].dot)} />
              {KIND[k].label}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
