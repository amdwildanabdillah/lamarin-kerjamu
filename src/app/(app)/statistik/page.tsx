import Link from "next/link";
import { BarChart3, ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import { PRIORITAS, STAGES, STAGE_DOT, prioritasStyle } from "@/lib/constants";
import { getSources } from "@/lib/options";
import { EmptyState, Group, PageHeader, PlatformAvatar, Tile } from "@/components/common";
import { RESPONDED, isSent, responseRate } from "@/lib/stats";
import { Mic, Send, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default async function StatistikPage() {
  const { supabase } = await requireUser();
  const apps = await listApplications(supabase);

  if (!apps.length) {
    return (
      <>
        <PageHeader title="Statistik" />
        <EmptyState icon={<BarChart3 />} title="Belum ada data" body="Statistik muncul setelah ada lamaran." />
      </>
    );
  }

  const { sent: sentN, responded: respondedN, pct: rate } = responseRate(apps);
  const interviews = apps.filter((a) => ["Interview HR", "Interview User", "Offering", "Diterima"].includes(a.tahap)).length;
  const accepted = apps.filter((a) => a.tahap === "Diterima").length;

  const stageCounts = STAGES.map((s) => ({ s, n: apps.filter((a) => a.tahap === s).length }));
  const maxStage = Math.max(...stageCounts.map((c) => c.n), 1);

  const base = (await getSources(supabase)).names;
  const extra = [...new Set(apps.map((a) => a.platform).filter((x): x is string => !!x))].filter((x) => !base.includes(x));
  const platforms = [...base, ...extra, null].map((p) => {
    const list = apps.filter((a) => (a.platform ?? null) === p || (p === null && !a.platform));
    const s = list.filter(isSent);
    return { p, total: list.length, sent: s.length, resp: s.filter((a) => RESPONDED.includes(a.tahap)).length };
  }).filter((x) => x.total);

  const prios = [1, 2, 3, 4, null].map((p) => ({ p, n: apps.filter((a) => (a.prioritas ?? null) === p).length })).filter((x) => x.n);

  return (
    <>
      <PageHeader title="Statistik" subtitle={`${apps.length} lamaran tercatat`} />
      <div className="space-y-5 px-4 md:px-6">
        <div className="grid grid-cols-3 gap-3">
          <Tile icon={<Send />} tone="blue" label="Dilamar" value={sentN} hint="tanpa dilewati" />
          <Tile icon={<TrendingUp />} tone="emerald" label="Respons" value={`${rate}%`} hint={`${respondedN} dari ${sentN}`} />
          <Tile icon={<Mic />} tone="violet" label="Interview" value={interviews} hint={accepted ? `${accepted} diterima` : "belum ada offer"} />
        </div>

        <Group header="Lamaran per tahap" flush={false}>
          <ul className="space-y-3">
            {stageCounts.filter((c) => c.n).map(({ s, n }) => (
              <li key={s}>
                <Link href={`/lamaran?tahap=${encodeURIComponent(s)}`} className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-0.5 transition-colors active:bg-foreground/[0.07]">
                <span className="w-28 shrink-0 truncate text-[13px] text-muted-foreground">{s}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <span className={cn("block h-full rounded-full", STAGE_DOT[s])} style={{ width: `${(n / maxStage) * 100}%` }} />
                </span>
                <span className="tabular w-8 text-right text-[13px] font-semibold">{n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Group>

        <div className="grid gap-5 md:grid-cols-2">
          <Group header="Per sumber lowongan">
            {platforms.map(({ p, total, sent: sn, resp }) => (
              <Link
                key={p ?? "none"}
                href={`/statistik/sumber?nama=${encodeURIComponent(p ?? "-")}`}
                className="group flex min-h-[56px] items-center gap-3 px-4 py-2 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.07]"
              >
                <PlatformAvatar platform={p} className="size-9 rounded-[10px] transition-transform group-active:scale-90" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium">{p ?? "Tanpa sumber"}</p>
                  <p className="text-[12px] text-muted-foreground">{sn ? `${Math.round((resp / sn) * 100)}% respons` : "belum dilamar"}</p>
                </div>
                <b className="tabular text-[17px]">{total}</b>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </Group>
          <Group header="Per prioritas">
            {prios.map(({ p, n }) => (
              <Link
                key={p ?? "none"}
                href={`/statistik/prioritas?p=${p ?? "-"}`}
                className="group flex min-h-[52px] items-center justify-between gap-3 px-4 py-2 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.07]"
              >
                <Badge className={prioritasStyle(p)}>{p ? PRIORITAS.find((x) => x.value === p)?.label : "Tanpa prioritas"}</Badge>
                <span className="flex items-center gap-2">
                  <b className="tabular text-[17px]">{n}</b>
                  <ChevronRight className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </Group>
        </div>
      </div>
    </>
  );
}

