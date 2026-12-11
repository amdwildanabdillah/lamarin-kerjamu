import Link from "next/link";
import { ChevronLeft, ChevronRight, Flag, Globe, Info, Mail, Send, Users } from "lucide-react";
import type { ReactNode } from "react";
import { STAGE_STYLE, platformStyle, platformVars, prioritasStyle, PRIORITAS, type Stage } from "@/lib/constants";
import { BRAND_ICONS } from "@/lib/brand-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NoticeButton } from "@/components/notice-button";
import { cn } from "@/lib/utils";

/**
 * Kepala halaman. Dengan tombol kembali: bilah atas (kembali kiri, aksi kanan) lalu judul di bawahnya, seperti iOS.
 * Tanpa tombol kembali: judul dan aksi satu baris, sejajar tengah, supaya tidak ada baris kosong di atas.
 */
export function PageHeader({
  title,
  subtitle,
  action,
  back,
  trailing,
}: {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  back?: { href: string; label: string };
  /** Elemen di kanan baris judul (mis. foto profil). */
  trailing?: ReactNode;
}) {
  const right = (
    <>
      {back ? null : action}
      {trailing}
    </>
  );
  return (
    <header className="px-4 pt-safe md:px-6">
      {back ? (
        <div className="flex h-14 items-center justify-between pt-1">
          <Button asChild variant="secondary" size="icon" aria-label={back.label}>
            <Link href={back.href} aria-label={back.label}>
              <ChevronLeft className="size-5" />
            </Link>
          </Button>
          <div className="flex items-center gap-2">{action}</div>
        </div>
      ) : (
        <div className="h-5" />
      )}
      <div className="flex items-center justify-between gap-3 pb-4 pt-1">
        <div className="min-w-0">
          <h1 className="text-[28px] font-bold leading-tight">{title}</h1>
          {subtitle ? <p className="mt-0.5 text-[13px] text-muted-foreground">{subtitle}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">{right}</div>
      </div>
    </header>
  );
}

/** Tombol ikon bulat bermaterial kaca, untuk aksi di kepala halaman. */
export function IconButton({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <Button asChild variant="secondary" size="icon" aria-label={label}>
      <Link href={href} aria-label={label} className="group">
        <span className="grid place-items-center transition-transform duration-200 group-active:scale-90 group-hover:rotate-6 [&>svg]:size-5">{children}</span>
      </Link>
    </Button>
  );
}

export function StagePill({ tahap, label, warna, className, children }: { tahap: Stage | string; label?: string | null; warna?: number | null; className?: string; children?: ReactNode }) {
  return (
    <Badge
      className={cn(warna == null ? (STAGE_STYLE[tahap as Stage] ?? STAGE_STYLE["Belum dilamar"]) : "plat", className)}
      style={warna == null ? undefined : ({ "--h": warna } as React.CSSProperties)}
    >
      {label ?? tahap}
      {children}
    </Badge>
  );
}

export function PlatformPill({ platform }: { platform: string | null }) {
  if (!platform) return null;
  return <Badge className={platformStyle(platform)} style={platformVars(platform)}>{platform}</Badge>;
}

/** short: hanya bendera + angka (untuk kartu padat); judul lengkap muncul sebagai tooltip. */
export function PriorityPill({ prioritas, short }: { prioritas: number | null; short?: boolean }) {
  if (!prioritas) return null;
  const label = PRIORITAS.find((p) => p.value === prioritas)?.label ?? `Prioritas ${prioritas}`;
  return (
    <Badge className={prioritasStyle(prioritas)} title={label}>
      <Flag />
      {short ? prioritas : label}
    </Badge>
  );
}

/** Logo untuk sumber tanpa ikon merek: ikon umum yang bermakna. */
const GENERIC: Record<string, ReactNode> = {
  Email: <Mail />,
  Referral: <Users />,
  Direct: <Send />,
  "Situs perusahaan": <Globe />,
};
const LOGO_PNG: Record<string, string> = {
  Glints: "/platforms/glints.png",
  "Glints SG": "/platforms/glints.png",
  JobStreet: "/platforms/jobstreet.png",
  "JobStreet SG": "/platforms/jobstreet.png",
  Kalibrr: "/platforms/kalibrr.png",
};

/**
 * Avatar sumber lowongan memakai logo asli bila ada (kotak putih ala ikon app), bukan huruf awal.
 * Untuk menambah logo: taruh PNG di public/platforms/ lalu daftarkan di LOGO_PNG.
 */
export function PlatformAvatar({ platform, className }: { platform: string | null; className?: string }) {
  const base = "grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl";
  const title = platform ?? "Tanpa sumber";
  const brand = platform ? BRAND_ICONS[platform] : undefined;
  if (platform && LOGO_PNG[platform]) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={LOGO_PNG[platform]} alt={title} title={title} className={cn(base, "bg-white object-cover ring-1 ring-black/5", className)} />;
  }
  if (brand) {
    return (
      <span title={title} className={cn(base, "bg-white ring-1 ring-black/5", className)}>
        <svg viewBox="0 0 24 24" className="size-[58%]" fill={brand.hex} role="img" aria-label={title}>
          <path d={brand.path} />
        </svg>
      </span>
    );
  }
  if (platform === "LinkedIn") {
    return (
      <span title={title} className={cn(base, "bg-[#0A66C2] font-bold tracking-tight text-white", className)} aria-label={title}>
        in
      </span>
    );
  }
  if (platform && GENERIC[platform]) {
    return (
      <span title={title} className={cn(base, "bg-secondary text-muted-foreground [&>svg]:size-[52%]", className)} aria-label={title}>
        {GENERIC[platform]}
      </span>
    );
  }
  return (
    <span title={title} style={platformVars(platform)} className={cn(base, "text-[15px] font-semibold", platformStyle(platform), className)}>
      {(platform ?? "?")[0].toUpperCase()}
    </span>
  );
}

/** Grup inset ala Settings iOS: judul kecil, kartu membulat, pemisah tipis yang menjorok. */
export function Group({
  header,
  footer,
  children,
  className,
  flush = true,
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  /** true: anak-anak jadi baris daftar. false: isi bebas dengan padding sendiri. */
  flush?: boolean;
}) {
  return (
    <section className={className}>
      {header ? <h2 className="px-4 pb-1.5 text-[12px] uppercase tracking-wider text-muted-foreground">{header}</h2> : null}
      <div
        className={cn(
          "surface overflow-hidden rounded-[20px]",
          flush
            ? "[&>*+*]:relative [&>*+*]:before:absolute [&>*+*]:before:inset-x-4 [&>*+*]:before:top-0 [&>*+*]:before:h-px [&>*+*]:before:bg-border"
            : "p-4",
        )}
      >
        {children}
      </div>
      {footer ? <p className="px-4 pt-1.5 text-[12px] leading-relaxed text-muted-foreground">{footer}</p> : null}
    </section>
  );
}

export function Row({
  href,
  icon,
  label,
  value,
  sub,
  external,
  trailing,
}: {
  href?: string;
  trailing?: ReactNode;
  icon?: ReactNode;
  label: ReactNode;
  value?: ReactNode;
  sub?: ReactNode;
  external?: boolean;
}) {
  const inner = (
    <div className="group flex min-h-[52px] items-center gap-3 px-4 py-2">
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px]">{label}</div>
        {sub ? <div className="truncate text-[13px] text-muted-foreground">{sub}</div> : null}
      </div>
      {value ? <div className="shrink-0 text-[13px] text-muted-foreground">{value}</div> : null}
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
      {href ? (
        <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
      ) : null}
    </div>
  );
  const cls = "block transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.07]";
  if (!href) return inner;
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/**
 * Ikon kategori ala Pengaturan iOS: kotak berwarna solid dengan glyph putih.
 * `tone` = kelas warna latar solid, mis. "bg-amber-500".
 */
export function TileIcon({ tone, className, children }: { tone?: string; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-[9px] text-white transition-transform duration-200 group-hover:scale-105 group-active:scale-90 [&>svg]:size-[17px]",
        tone,
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Warna aksen ubin: cahaya halus di pojok dan ikon besar samar, sama rona. Kelas ditulis lengkap agar Tailwind menemukannya. */
const ACCENT = {
  amber: { glow: "bg-amber-500/20", icon: "text-amber-500/25", dot: "bg-amber-500" },
  red: { glow: "bg-red-500/20", icon: "text-red-500/25", dot: "bg-red-500" },
  emerald: { glow: "bg-emerald-500/20", icon: "text-emerald-500/25", dot: "bg-emerald-500" },
  sky: { glow: "bg-sky-500/20", icon: "text-sky-500/25", dot: "bg-sky-500" },
  blue: { glow: "bg-blue-500/20", icon: "text-blue-500/25", dot: "bg-blue-500" },
  violet: { glow: "bg-violet-500/20", icon: "text-violet-500/25", dot: "bg-violet-500" },
} as const;
export type Accent = keyof typeof ACCENT;

/**
 * Kartu bento kecil yang bisa diketuk: satu angka, satu label, satu petunjuk.
 * Ikon bukan kotak berwarna, tapi aksen latar: ikon besar samar di pojok kanan atas dengan cahaya warna.
 */
export function Tile({
  href,
  icon,
  tone,
  label,
  value,
  hint,
  notice,
  className,
}: {
  href?: string;
  /** Dipakai saat tidak ada tujuan (mis. nilainya 0): ketukan menampilkan penjelasan ini. */
  notice?: string;
  icon: ReactNode;
  tone: Accent;
  label: string;
  value: ReactNode;
  hint?: string;
  className?: string;
}) {
  const t = ACCENT[tone];
  const body = (
    <>
      <span aria-hidden className={cn("pointer-events-none absolute -right-6 -top-8 size-24 rounded-full blur-2xl", t.glow)} />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -right-1 -top-1 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 [&>svg]:size-16 [&>svg]:stroke-[1.5]",
          t.icon,
        )}
      >
        {icon}
      </span>
      <div className="relative flex min-h-[3.25rem] items-end">
        <p className="tabular text-[28px] font-bold leading-none">{value}</p>
      </div>
      <div className="relative mt-2 flex items-center gap-1.5">
        <span className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />
        <p className="truncate text-[13px] font-medium leading-tight">{label}</p>
        {href ? <ChevronRight className="ml-auto size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" /> : notice ? <Info className="ml-auto size-4 shrink-0 text-muted-foreground/40" /> : null}
      </div>
      {hint ? <p className="relative mt-0.5 truncate text-[12px] leading-tight text-muted-foreground">{hint}</p> : null}
    </>
  );
  const cls = cn("group surface relative block overflow-hidden rounded-[20px] p-3.5", className);
  if (!href && notice)
    return (
      <NoticeButton message={notice} className={cn(cls, "transition-all active:scale-[0.97]")}>
        {body}
      </NoticeButton>
    );
  return href ? (
    <Link href={href} className={cn(cls, "transition-all hover:brightness-110 active:scale-[0.97]")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-16 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-card text-muted-foreground [&>svg]:size-7">{icon}</div>
      <p className="text-[17px] font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/**
 * Field form. Default: baris ala Settings (label kiri, nilai rata kanan).
 * `block`: label di atas dan isian penuh, untuk teks panjang.
 */
export function Field({
  label,
  children,
  block,
  className,
}: {
  label: string;
  children: ReactNode;
  block?: boolean;
  className?: string;
}) {
  return block ? (
    <label className={cn("block px-4 pb-1.5 pt-2.5", className)}>
      <span className="text-[12px] text-muted-foreground">{label}</span>
      {children}
    </label>
  ) : (
    <label className={cn("flex min-h-12 items-center gap-3 px-4", className)}>
      <span className="w-28 shrink-0 text-[15px]">{label}</span>
      <div className="min-w-0 flex-1 [&_input]:h-12 [&_input]:text-right [&_select]:h-12">{children}</div>
    </label>
  );
}

/** Kartu formulir (grup inset) berisi Field. */
export function FormCard({ title, footer, children }: { title?: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <Group header={title} footer={footer}>
      {children}
    </Group>
  );
}

/** Foto profil bulat. Tanpa foto (login email), tampil huruf awal di atas gradasi hijau. */
export function Avatar({ nama, email, src, className }: { nama?: string | null; email?: string; src?: string | null; className?: string }) {
  const initial = (nama ?? email ?? "?").trim()[0]?.toUpperCase() ?? "?";
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" referrerPolicy="no-referrer" className={cn("size-10 shrink-0 rounded-full object-cover ring-1 ring-white/10", className)} />;
  }
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 font-semibold text-white", className)}>
      {initial}
    </span>
  );
}
