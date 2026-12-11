import { Layers, Mic, Send, TrendingUp } from "lucide-react";
import type { Application } from "@/lib/types";
import { STAGES, STAGE_DOT } from "@/lib/constants";
import { responseRate } from "@/lib/stats";
import { AppRow } from "@/components/app-card";
import { EmptyState, Group, Tile } from "@/components/common";
import { cn } from "@/lib/utils";

/** Isi halaman rincian (per sumber, per prioritas): tiga angka, sebaran tahap, dan semua lamaran di irisan itu. */
export function StatSlice({ apps, empty }: { apps: Application[]; empty: string }) {
  if (!apps.length) return <EmptyState icon={<Layers />} title="Belum ada lowongan" body={empty} />;
  const resp = responseRate(apps);
  const interviews = apps.filter((a) => ["Interview HR", "Interview User", "Offering", "Diterima"].includes(a.tahap)).length;
  const stageCounts = STAGES.map((s) => ({ s, n: apps.filter((a) => a.tahap === s).length })).filter((c) => c.n);
  const max = Math.max(...stageCounts.map((c) => c.n), 1);
  const sorted = [...apps].sort((a, b) => (a.prioritas ?? 9) - (b.prioritas ?? 9) || (a.update_terakhir < b.update_terakhir ? 1 : -1));
  return (
    <div className="space-y-5 px-4 pb-6 md:px-6">
      <div className="grid grid-cols-3 gap-3">
        <Tile icon={<Send />} tone="blue" label="Dilamar" value={resp.sent} hint={`dari ${apps.length}`} />
        <Tile icon={<TrendingUp />} tone="emerald" label="Respons" value={`${resp.pct}%`} hint={`${resp.responded} dari ${resp.sent}`} />
        <Tile icon={<Mic />} tone="violet" label="Interview" value={interviews} hint="tahap lanjut" />
      </div>

      <Group header="Sebaran tahap" flush={false}>
        <ul className="space-y-3">
          {stageCounts.map(({ s, n }) => (
            <li key={s} className="flex items-center gap-3">
              <span className="w-28 shrink-0 truncate text-[13px] text-muted-foreground">{s}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                <span className={cn("block h-full rounded-full", STAGE_DOT[s])} style={{ width: `${(n / max) * 100}%` }} />
              </span>
              <span className="tabular w-8 text-right text-[13px] font-semibold">{n}</span>
            </li>
          ))}
        </ul>
      </Group>

      <Group header="Semua lowongan">
        {sorted.map((a) => (
          <AppRow key={a.id} app={a} />
        ))}
      </Group>
    </div>
  );
}
