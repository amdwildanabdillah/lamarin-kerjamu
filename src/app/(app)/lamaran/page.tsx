import Link from "next/link";
import { ChevronRight, Download, Search, SearchX } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import { ACTIVE_STAGES, JENIS, STAGES, STAGE_DOT, type Stage } from "@/lib/constants";
import { getCustomStages } from "@/lib/options";
import { AppRow, AppTile } from "@/components/app-card";
import { ViewToggle } from "@/components/view-toggle";
import { getView } from "@/lib/view";
import { Group } from "@/components/common";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SP = { tahap?: string; jenis?: string; q?: string };

function hrefWith(sp: SP, patch: Partial<SP>) {
  const next = { ...sp, ...patch };
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
  const s = params.toString();
  return s ? `/lamaran?${s}` : "/lamaran";
}

export default async function LamaranPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const view = await getView("lamaran", "daftar");
  const { supabase } = await requireUser();
  const all = await listApplications(supabase);
  const custom = await getCustomStages(supabase);

  const q = sp.q?.trim().toLowerCase();
  const byJenis = all.filter((a) => (!sp.jenis || a.jenis === sp.jenis));
  const searched = q
    ? byJenis.filter((a) =>
        [a.posisi, a.companies?.nama, a.platform, a.lokasi, a.catatan].some((v) => v?.toLowerCase().includes(q)),
      )
    : byJenis;

  const stageFilter = sp.tahap;
  const visibleStages: Stage[] =
    stageFilter === "aktif"
      ? ACTIVE_STAGES
      : stageFilter && STAGES.includes(stageFilter as Stage)
        ? [stageFilter as Stage]
        : [...STAGES];

  const columns = visibleStages
    .map((stage) => ({
      stage,
      apps: searched
        .filter((a) => a.tahap === stage)
        .sort((a, b) => (a.prioritas ?? 9) - (b.prioritas ?? 9) || (a.update_terakhir < b.update_terakhir ? 1 : -1)),
    }))
    .filter((c) => c.apps.length);

  // Tampilan ringkas: tiap tahap hanya menampilkan beberapa teratas, sisanya lewat satu kartu "Lihat semua".
  const LIMIT = 3;
  const collapsed = !stageFilter;
  // Jika isinya cuma sedikit lebih banyak dari batas (<= 4), tampilkan semua; tile ke-4 grid 2x2 tetap terisi.
  const cut = (n: number) => collapsed && n > LIMIT + 1;
  const more = (stage: Stage, n: number) => (
    <Link
      href={hrefWith(sp, { tahap: stage })}
      className="group flex min-h-12 items-center justify-between gap-2 px-4 text-[13px] font-medium text-primary transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.08]"
    >
      Lihat semua {n} lamaran
      <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );

  const countFor = (s: string) =>
    s === "aktif"
      ? searched.filter((a) => ACTIVE_STAGES.includes(a.tahap)).length
      : s === ""
        ? searched.length
        : searched.filter((a) => a.tahap === s).length;

  const chips = [
    { key: "", label: "Semua" },
    { key: "aktif", label: "Aktif" },
    ...STAGES.map((s) => ({ key: s, label: s })),
  ].filter((c) => c.key === "" || c.key === "aktif" || countFor(c.key));

  return (
    <>
      <PageHeader
        title="Lamaran"
        subtitle={`${searched.length} lamaran`}
        action={
          <>
            <ViewToggle name="lamaran" value={view} />
            <Button asChild variant="secondary" size="icon" aria-label="Ekspor CSV">
              <a href="/api/export" aria-label="Ekspor CSV">
                <Download />
              </a>
            </Button>
          </>
        }
      />

      <div className="space-y-3 px-4 pb-3 md:px-6">
        <form action="/lamaran" className="flex h-10 items-center gap-2 rounded-full bg-card px-3.5">
          <Search className="size-[18px] text-muted-foreground" />
          {sp.tahap ? <input type="hidden" name="tahap" value={sp.tahap} /> : null}
          {sp.jenis ? <input type="hidden" name="jenis" value={sp.jenis} /> : null}
          <input
            name="q"
            defaultValue={sp.q}
            placeholder="Cari posisi atau perusahaan"
            className="h-full flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            enterKeyHint="search"
          />
        </form>

        {/* Segmented control jenis */}
        <div className="grid grid-cols-4 rounded-full bg-card p-1">
          {[{ value: "", label: "Semua" }, ...JENIS].map((j) => (
            <Link
              key={j.value}
              href={hrefWith(sp, { jenis: j.value || undefined })}
              className={cn(
                "flex h-8 items-center justify-center rounded-full text-[13px] font-medium transition-colors",
                (sp.jenis ?? "") === j.value ? "bg-accent text-foreground" : "text-muted-foreground",
              )}
            >
              {j.label}
            </Link>
          ))}
        </div>

      </div>

      {/* Chip tahap: satu-satunya yang menempel, supaya layar tetap lega untuk daftar */}
      <div className="sticky top-[env(safe-area-inset-top)] z-30 bg-background pb-2.5 pt-1 shadow-[0_10px_12px_-10px_rgb(0_0_0/0.45)]">
        <div className="no-scrollbar -mx-0 flex gap-2 overflow-x-auto px-4 md:px-6">

          {chips.map((c) => {
            const active = (sp.tahap ?? "") === c.key;
            return (
              <Link
                key={c.key || "semua"}
                href={hrefWith(sp, { tahap: c.key || undefined })}
                className={cn(
                  "flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors active:scale-95",
                  active ? "bg-foreground text-background" : "bg-card text-foreground",
                )}
              >
                {STAGE_DOT[c.key as Stage] ? <span className={cn("size-2 rounded-full", STAGE_DOT[c.key as Stage])} /> : null}
                {c.label}
                <span className={cn("tabular", active ? "opacity-60" : "text-muted-foreground")}>{countFor(c.key)}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {columns.length === 0 ? (
        <EmptyState icon={<SearchX />} title="Tidak ada yang cocok" body="Coba ganti filter atau kata kunci." />
      ) : (
        view === "daftar" ? (
          // Daftar padat: satu grup inset per tahap, cepat dipindai
          <div className="space-y-5 px-4 pt-2 md:px-6">
            {columns.map((col) => (
              <section key={col.stage}>
                <h2 className="flex items-center gap-2 px-1 pb-2 text-[15px] font-semibold">
                  <span className={cn("size-2.5 rounded-full", STAGE_DOT[col.stage])} />
                  {col.stage}
                  <span className="tabular rounded-full bg-card px-2 py-0.5 text-[12px] font-medium text-muted-foreground">{col.apps.length}</span>
                </h2>
                <Group>
                  {(cut(col.apps.length) ? col.apps.slice(0, LIMIT) : col.apps).map((a) => (
                    <AppRow key={a.id} app={a} hideStage custom={custom} />
                  ))}
                  {cut(col.apps.length) ? more(col.stage, col.apps.length) : null}
                </Group>
              </section>
            ))}
          </div>
        ) : (
          // Grid kartu. Di layar lebar jadi papan kanban yang bisa digeser.
          <div className="space-y-5 px-4 pt-2 md:px-6 lg:flex lg:gap-3 lg:space-y-0 lg:overflow-x-auto lg:pb-4">
            {columns.map((col) => (
              <section key={col.stage} className="min-w-0 lg:w-[260px] lg:shrink-0">
                <h2 className="flex items-center gap-2 px-1 pb-2 text-[15px] font-semibold">
                  <span className={cn("size-2.5 rounded-full", STAGE_DOT[col.stage])} />
                  {col.stage}
                  <span className="tabular rounded-full bg-card px-2 py-0.5 text-[12px] font-medium text-muted-foreground">{col.apps.length}</span>
                </h2>
                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-1">
                  {(cut(col.apps.length) ? col.apps.slice(0, LIMIT) : col.apps).map((a) => (
                    <AppTile key={a.id} app={a} hideStage custom={custom} />
                  ))}
                  {cut(col.apps.length) ? (
                    <Link
                      href={hrefWith(sp, { tahap: col.stage })}
                      className="surface group flex min-h-[132px] flex-col items-center justify-center gap-1 rounded-[20px] p-3.5 text-center transition-all hover:brightness-110 active:scale-[0.97]"
                    >
                      <span className="tabular text-[22px] font-bold text-primary">+{col.apps.length - LIMIT}</span>
                      <span className="flex items-center text-[13px] font-medium">
                        Lihat semua <ChevronRight className="size-4" />
                      </span>
                    </Link>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        )
      )}
    </>
  );
}
