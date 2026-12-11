"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Copy, ExternalLink, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteApplication } from "@/app/actions";
import { copyText } from "@/lib/copy";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";

const item =
  "flex h-11 cursor-default select-none items-center gap-3 rounded-xl px-3 text-[15px] outline-none data-[highlighted]:bg-foreground/[0.07] [&>svg]:size-[18px] [&>svg]:text-muted-foreground";

/** Menu ⋯ untuk aksi jarang: ubah, salin atau buka link, hapus. Aksi harian ada di ubin, bukan di sini. */
export function DetailMenu({ id, url }: { id: string; url: string | null }) {
  const [askDelete, setAskDelete] = useState(false);
  const [, start] = useTransition();
  return (
    <>
      <Menu.Root>
        <Menu.Trigger asChild>
          <Button variant="secondary" size="icon" aria-label="Aksi lainnya">
            <Ellipsis />
          </Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align="end"
            sideOffset={8}
            className="glass z-[70] min-w-52 rounded-2xl bg-[var(--sheet)] p-1.5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <Menu.Item asChild className={item}>
              <Link href={`/lamaran/${id}/ubah`}>
                <Pencil /> Ubah lamaran
              </Link>
            </Menu.Item>
            {url ? (
              <>
                <Menu.Item asChild className={item}>
                  <a href={url} target="_blank" rel="noreferrer">
                    <ExternalLink /> Buka lowongan
                  </a>
                </Menu.Item>
                <Menu.Item
                  className={item}
                  onSelect={() => copyText(url).then((ok) => (ok ? toast.success("Link disalin") : toast.error("Tidak bisa menyalin")))}
                >
                  <Copy /> Salin link
                </Menu.Item>
              </>
            ) : null}
            <Menu.Separator className="my-1 h-px bg-border" />
            <Menu.Item className={`${item} text-destructive [&>svg]:text-destructive`} onSelect={() => setAskDelete(true)}>
              <Trash2 /> Hapus
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      <Confirm
        open={askDelete}
        onOpenChange={setAskDelete}
        title="Hapus lamaran ini?"
        body="Seluruh riwayat dan tonggaknya ikut terhapus. Tidak bisa dibatalkan."
        onConfirm={() => start(() => deleteApplication(id))}
      />
    </>
  );
}
