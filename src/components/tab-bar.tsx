"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BarChart3, Briefcase, CalendarDays, Ellipsis, FileText, House, MessageSquareText, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: typeof House; also?: string[] };

/** Depan: dipakai tiap hari. Belakang: bahan lamaran dan pengaturan, masuk lewat "Lainnya". */
const MAIN: Item[] = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/lamaran", label: "Lamaran", icon: Briefcase },
  { href: "/kalender", label: "Kalender", icon: CalendarDays },
  { href: "/statistik", label: "Statistik", icon: BarChart3 },
  { href: "/lainnya", label: "Lainnya", icon: Ellipsis, also: ["/template", "/dokumen"] },
];
const BAHAN: Item[] = [
  { href: "/template", label: "Template pesan", icon: MessageSquareText },
  { href: "/dokumen", label: "Dokumen", icon: FileText },
];

function isActive(path: string, { href, also }: Item) {
  if (href === "/") return path === "/";
  return [href, ...(also ?? [])].some((h) => path.startsWith(h));
}

/** Halaman form/penuh: tab bawah disembunyikan supaya tombol Simpan di bawah layar tidak berebut tempat. */
const FORM_ROUTE = /^\/(lamaran\/baru|lamaran\/[^/]+\/ubah|template\/.+|dokumen\/.+)$/;
/** Tombol "+" cuma muncul di tempat menambah lamaran masuk akal. */

export function TabBar() {
  const path = usePathname();
  const router = useRouter();
  const hideMobile = FORM_ROUTE.test(path);

  // Tahan lalu geser di kapsul: indikator kaca mengikuti jari, lepas untuk pindah tab.
  const barRef = useRef<HTMLUListElement>(null);
  const start = useRef<{ x: number; id: number } | null>(null);
  const [press, setPress] = useState(false);
  // Posisi indikator saat digeser: pecahan 0..n-1, mengikuti jari tanpa menempel ke tab.
  const [dragPos, setDragPos] = useState<number | null>(null);
  // Setelah dilepas, indikator tetap di tab tujuan sampai halaman berpindah.
  const [settle, setSettle] = useState<{ idx: number; path: string } | null>(null);
  const activeIdx = MAIN.findIndex((i) => isActive(path, i));
  const settled = settle && settle.path === path ? settle.idx : null;
  const dragging = dragPos !== null;
  const shownIdx = dragging ? Math.round(dragPos) : (settled ?? activeIdx);
  const indicatorPos = dragPos ?? shownIdx;

  const indexAt = (x: number) => {
    const r = barRef.current!.getBoundingClientRect();
    const inner = r.width - 12;
    return Math.min(MAIN.length - 1, Math.max(0, (x - r.left - 6) / (inner / MAIN.length) - 0.5));
  };
  const onDown = (e: React.PointerEvent<HTMLUListElement>) => {
    start.current = { x: e.clientX, id: e.pointerId };
    setSettle(null);
    setPress(true);
  };
  const onMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const s = start.current;
    if (!s) return;
    if (dragPos === null && Math.abs(e.clientX - s.x) < 8) return; // masih tap, biarkan tautan bekerja
    if (dragPos === null) e.currentTarget.setPointerCapture(s.id);
    const p = indexAt(e.clientX);
    if (dragPos === null || Math.round(p) !== Math.round(dragPos)) navigator.vibrate?.(6);
    setDragPos(p);
  };
  const onUp = () => {
    const target = dragPos === null ? null : Math.round(dragPos);
    start.current = null;
    setPress(false);
    setDragPos(null);
    if (target !== null) {
      setSettle({ idx: target, path });
      if (target !== activeIdx) router.push(MAIN[target].href);
    }
  };
  return (
    <>
      {/* HP: kapsul kaca melayang + tombol tambah bulat, seperti Worthful */}
      <nav suppressHydrationWarning className={cn("pointer-events-none fixed inset-x-0 bottom-0 z-40 items-center justify-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden", hideMobile ? "hidden" : "flex")}>
        <ul
          ref={barRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className={cn(
            "glass pointer-events-auto relative flex flex-1 touch-none items-center overflow-hidden rounded-full p-1.5")}
        >
          {/* Indikator kaca yang meluncur antar tab */}
          {indicatorPos >= 0 ? (
            <span
              aria-hidden
              className={cn(
                "absolute bottom-1.5 left-1.5 top-1.5 rounded-full bg-foreground/12 shadow-[inset_0_0_0_0.5px_var(--glass-edge),inset_0_1px_0_var(--glass-top)] transition-[transform,background-color] ease-out",
                dragging ? "bg-foreground/22 duration-0" : "duration-300",
              )}
              style={{ width: `calc((100% - 0.75rem) / ${MAIN.length})`, transform: `translateX(${indicatorPos * 100}%)` }}
            />
          ) : null}
          {MAIN.map((item, i) => {
            const { href, label, icon: Icon } = item;
            const active = i === shownIdx;
            return (
              <li key={href} className="relative flex-1">
                <Link
                  href={href}
                  draggable={false}
                  aria-current={i === activeIdx ? "page" : undefined}
                  className={cn(
                    "flex h-12 flex-col items-center justify-center gap-px rounded-full text-[10px] font-medium transition-colors duration-200",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon key={String(active && !dragging)} className={cn("size-5", active && !dragging && !press && "animate-tab-pop")} strokeWidth={active ? 2.3 : 1.8} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <Button asChild size="icon" className="pointer-events-auto size-[60px] shadow-xl shadow-black/30" aria-label="Tambah lamaran">
          <Link href="/lamaran/baru" aria-label="Tambah lamaran">
            <Plus className="size-6" strokeWidth={2.4} />
          </Link>
        </Button>
      </nav>

      {/* Layar lebar: sidebar ala iPadOS */}
      <nav suppressHydrationWarning className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-1 bg-background px-3 pb-6 pt-safe shadow-[inset_-0.5px_0_0_var(--border)] md:flex">
        <div className="px-3 pb-6 pt-8 text-[28px] font-bold">Lamarin</div>
        {MAIN.filter((i) => i.href !== "/lainnya").map((item) => (
          <SideLink key={item.href} item={item} path={path} />
        ))}
        <p className="px-3 pb-1 pt-5 text-[12px] uppercase tracking-wide text-muted-foreground">Bahan lamaran</p>
        {BAHAN.map((item) => (
          <SideLink key={item.href} item={item} path={path} />
        ))}
        <div className="mt-auto space-y-2">
          <Button asChild size="lg" className="w-full">
            <Link href="/lamaran/baru">
              <Plus /> Tambah lamaran
            </Link>
          </Button>
          <SideLink item={{ href: "/lainnya", label: "Pengaturan", icon: Settings }} path={path} />
        </div>
      </nav>
    </>
  );
}

function SideLink({ item, path }: { item: Item; path: string }) {
  const { href, label, icon: Icon } = item;
  const active = href === "/lainnya" ? path === "/lainnya" : isActive(path, item);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors",
        active ? "bg-foreground/10 font-semibold text-foreground" : "text-foreground/80 hover:bg-foreground/5",
      )}
    >
      <Icon className={cn("size-[22px]", active ? "text-primary" : "text-muted-foreground")} strokeWidth={2} />
      {label}
    </Link>
  );
}
