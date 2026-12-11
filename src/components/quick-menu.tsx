"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { ArrowRightLeft, Check, Ellipsis, ExternalLink, Pencil, ThumbsDown, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { removeApplication, setStage } from "@/app/actions";
import { STAGES, STAGE_DOT } from "@/lib/constants";
import { Confirm } from "@/components/confirm";
import { Group } from "@/components/common";
import { Sheet } from "@/components/sheet";
import { cn } from "@/lib/utils";

const item =
  "flex h-11 cursor-default select-none items-center gap-3 rounded-xl px-3 text-[15px] outline-none data-[highlighted]:bg-foreground/[0.07] [&>svg]:size-[18px] [&>svg]:text-muted-foreground";

type Custom = { id: string; nama: string; basis: string; warna: number | null };

/** Menu ⋯ di kartu: ganti tahap, tandai tidak tertarik, ubah, hapus. Tanpa masuk ke halaman detail. */
export function QuickMenu({ id, url, tahap, label, custom = [], className }: { id: string; url?: string | null; tahap: string; label?: string | null; custom?: Custom[]; className?: string }) {
  const [askDelete, setAskDelete] = useState(false);
  const [picker, setPicker] = useState(false);
  const [, start] = useTransition();
  const current = label ?? tahap;

  const pick = (nama: string) => {
    setPicker(false);
    if (nama !== current) start(async () => { await setStage(id, nama); toast.success(`Tahap: ${nama}`); });
  };
  const options = [...STAGES.map((s) => ({ nama: s as string, dot: s as string, warna: null as number | null })), ...custom.map((c) => ({ nama: c.nama, dot: c.basis, warna: c.warna }))];

  return (
    <>
      <Menu.Root>
        <Menu.Trigger asChild>
          <button
            type="button"
            aria-label="Aksi cepat"
            className={cn("grid size-9 place-items-center rounded-full text-muted-foreground transition-all hover:bg-foreground/[0.06] active:scale-90 active:bg-foreground/10 [&>svg]:size-[18px]", className)}
          >
            <Ellipsis />
          </button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align="end"
            sideOffset={4}
            className="glass z-[70] min-w-56 rounded-2xl bg-[var(--sheet)] p-1.5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <Menu.Item className={item} onSelect={() => setPicker(true)}>
              <ArrowRightLeft /> Ganti tahap
            </Menu.Item>
            {tahap !== "Dilewati" ? (
              <Menu.Item
                className={item}
                onSelect={() => start(async () => { await setStage(id, "Dilewati"); toast.success("Ditandai tidak tertarik"); })}
              >
                <ThumbsDown /> Tidak tertarik
              </Menu.Item>
            ) : null}
            <Menu.Item asChild className={item}>
              <Link href={`/lamaran/${id}/ubah`}>
                <Pencil /> Ubah
              </Link>
            </Menu.Item>
            {url ? (
              <Menu.Item asChild className={item}>
                <a href={url} target="_blank" rel="noreferrer">
                  <ExternalLink /> Buka lowongan
                </a>
              </Menu.Item>
            ) : null}
            <Menu.Separator className="my-1 h-px bg-border" />
            <Menu.Item className={`${item} text-destructive [&>svg]:text-destructive`} onSelect={() => setAskDelete(true)}>
              <Trash2 /> Hapus
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>

      <Sheet open={picker} onClose={() => setPicker(false)} title="Ganti tahap">
        <Group>
          {options.map((o) => (
            <button key={o.nama} onClick={() => pick(o.nama)} className="flex min-h-[52px] w-full items-center gap-3 px-5 text-left text-[15px] transition-colors active:bg-foreground/5">
              <span className={cn("size-2.5 rounded-full", o.warna == null && STAGE_DOT[o.dot as keyof typeof STAGE_DOT])} style={o.warna == null ? undefined : { background: `hsl(${o.warna} 70% 55%)` }} />
              <span className="flex-1">{o.nama}</span>
              {o.nama === current ? <Check className="size-5 text-primary" /> : null}
            </button>
          ))}
        </Group>
      </Sheet>

      <Confirm
        open={askDelete}
        onOpenChange={setAskDelete}
        title="Hapus lamaran ini?"
        body="Lamaran beserta riwayatnya akan dihapus permanen."
        onConfirm={() => start(async () => { await removeApplication(id); toast.success("Lamaran dihapus"); })}
      />
    </>
  );
}
