import Link from "next/link";
import { Clock, Hourglass } from "lucide-react";
import type { Application } from "@/lib/types";
import { ACTIVE_STAGES, type Stage } from "@/lib/constants";
import { daysSince, deadlineLabel, gajiLabel, needsFollowUp } from "@/lib/format";
import { PlatformAvatar, PriorityPill, StagePill } from "./common";
import { platformHue } from "@/lib/constants";
import { QuickMenu } from "./quick-menu";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type Custom = { id: string; nama: string; basis: string; warna: number | null };

/** Aksen kartu mengikuti sumber lowongan. Tanpa sumber, kartu tetap netral. */
function accent(platform: string | null): { cls: string; style?: CSSProperties } {
  if (!platform) return { cls: "surface" };
  const h = platform === "Threads" ? 285 : platformHue(platform) ?? 0;
  return { cls: "tint", style: { "--h": h } as CSSProperties };
}

/** Kartu lamaran padat: avatar sumber, posisi, perusahaan · lokasi, gaji, status. */
export function AppCard({ app, custom }: { app: Application; compact?: boolean; custom?: Custom[] }) {
  const ac = accent(app.platform);
  const gaji = gajiLabel(app);
  const deadline = app.tahap === "Belum dilamar" ? deadlineLabel(app.batas_lowongan) : null;
  const waiting = ACTIVE_STAGES.includes(app.tahap as Stage) ? daysSince(app.update_terakhir) : null;
  const followUp = needsFollowUp(app);
  const meta = [app.companies?.nama ?? "Tanpa perusahaan", app.lokasi].filter(Boolean).join(" · ");

  return (
    <div className={cn(ac.cls, "relative min-w-0 rounded-[20px] transition-all hover:brightness-110 active:scale-[0.98]")} style={ac.style}>
    <QuickMenu id={app.id} url={app.url} tahap={app.tahap} label={app.tahap_label} custom={custom} className="absolute right-1.5 top-1.5 z-10" />
    <Link href={`/lamaran/${app.id}`} className="group flex min-w-0 gap-3 p-3.5 pr-10">
      <PlatformAvatar platform={app.platform} className="transition-transform group-hover:scale-105 group-active:scale-90" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold leading-snug">{app.posisi}</p>
        <p className="truncate text-[13px] text-muted-foreground">{meta}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <StagePill tahap={app.tahap} label={app.tahap_label} warna={app.tahap_warna} />
          <PriorityPill prioritas={app.prioritas} short />
          {gaji ? <span className="tabular ml-0.5 text-[13px] font-semibold">{gaji}</span> : null}
        </div>
        {deadline ? (
          <p className={cn("mt-2 flex items-center gap-1 text-[12px]", deadline.urgent ? "text-destructive" : "text-muted-foreground")}>
            <Hourglass className="size-3.5" /> {deadline.text}
          </p>
        ) : null}
        {waiting !== null ? (
          <p className={cn("mt-2 flex items-center gap-1 text-[12px]", followUp ? "text-warning" : "text-muted-foreground")}>
            <Clock className="size-3.5" />
            {followUp ? `Follow-up · ${waiting} hari tanpa kabar` : waiting === 0 ? "Update hari ini" : `${waiting} hari`}
          </p>
        ) : null}
      </div>
    </Link>
    </div>
  );
}

/** Baris padat untuk tampilan daftar: avatar sumber, posisi, perusahaan, status. Satu baris = satu lamaran. */
export function AppRow({ app, hideStage, custom }: { app: Application; hideStage?: boolean; custom?: Custom[] }) {
  const deadline = app.tahap === "Belum dilamar" ? deadlineLabel(app.batas_lowongan) : null;
  const followUp = needsFollowUp(app);
  const meta = [app.companies?.nama ?? "Tanpa perusahaan", gajiLabel(app)].filter(Boolean).join(" · ");
  return (
    <div className="flex items-center pr-2 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.07]">
    <Link href={`/lamaran/${app.id}`} className="group flex min-h-[60px] min-w-0 flex-1 items-center gap-3 py-2 pl-4 pr-1">
      <PlatformAvatar platform={app.platform} className="size-9 rounded-[10px] text-[13px] transition-transform group-active:scale-90" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[15px] font-medium leading-snug">
          <span className="truncate">{app.posisi}</span>
          {followUp ? <Clock className="size-3.5 shrink-0 text-warning" aria-label="Perlu follow-up" /> : null}
          {deadline?.urgent ? <Hourglass className="size-3.5 shrink-0 text-destructive" aria-label="Segera tutup" /> : null}
        </p>
        <p className="truncate text-[13px] text-muted-foreground">{meta}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {hideStage ? null : <StagePill tahap={app.tahap} label={app.tahap_label} warna={app.tahap_warna} />}
        <PriorityPill prioritas={app.prioritas} short />
      </div>
    </Link>
    <QuickMenu id={app.id} url={app.url} tahap={app.tahap} label={app.tahap_label} custom={custom} />
    </div>
  );
}

/** Ubin vertikal untuk grid dua kolom: sumber + prioritas di atas, posisi, perusahaan, lalu status dan gaji di bawah. */
export function AppTile({ app, hideStage, custom }: { app: Application; hideStage?: boolean; custom?: Custom[] }) {
  const ac = accent(app.platform);
  const gaji = gajiLabel(app);
  const deadline = app.tahap === "Belum dilamar" ? deadlineLabel(app.batas_lowongan) : null;
  const followUp = needsFollowUp(app);
  return (
    <div className={cn(ac.cls, "relative min-w-0 rounded-[20px] transition-all hover:brightness-110 active:scale-[0.97]")} style={ac.style}>
    <QuickMenu id={app.id} url={app.url} tahap={app.tahap} label={app.tahap_label} custom={custom} className="absolute right-1 top-1 z-10 size-8" />
    <Link href={`/lamaran/${app.id}`} className="group flex min-w-0 flex-col p-3.5">
      <div className="flex items-center justify-between pr-7">
        <PlatformAvatar platform={app.platform} className="size-8 rounded-[9px] text-[13px] transition-transform group-active:scale-90" />
        <PriorityPill prioritas={app.prioritas} short />
      </div>
      <p className="mt-3 line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug">{app.posisi}</p>
      <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{app.companies?.nama ?? "Tanpa perusahaan"}</p>
      {hideStage ? null : (
        <div className="mt-3">
          <StagePill tahap={app.tahap} label={app.tahap_label} warna={app.tahap_warna} />
        </div>
      )}
      <p className={cn("tabular mt-2.5 flex items-center gap-1 truncate text-[12px]", deadline?.urgent ? "text-destructive" : followUp ? "text-warning" : "text-muted-foreground")}>
        {deadline ? <Hourglass className="size-3.5 shrink-0" /> : followUp ? <Clock className="size-3.5 shrink-0" /> : null}
        <span className="truncate">{deadline?.text ?? (followUp ? "Perlu follow-up" : gaji ?? app.lokasi ?? "–")}</span>
      </p>
    </Link>
    </div>
  );
}
